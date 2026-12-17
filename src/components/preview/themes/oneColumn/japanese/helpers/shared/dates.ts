import { isOngoingEndDate } from '@/utils/ongoingDate';

export interface FormDate {
  year: string;
  month: string;
  day: string;
}

/** Splits a stored `YYYY[-MM[-DD]]`; anything else yields `null`. */
export const parseFormDate = (value: string | undefined): FormDate | null => {
  const match = /^(\d{4})(?:-(\d{1,2}))?(?:-(\d{1,2}))?$/.exec((value ?? '').trim());
  if (!match) return null;
  const plain = (part?: string) => (part ? String(Number(part)) : '');
  return { year: match[1], month: plain(match[2]), day: plain(match[3]) };
};

/** `2026年12月17日`, dropping the parts a partial date lacks. */
export const formatFormDate = ({ year, month, day }: FormDate): string =>
  `${year}年${month ? `${month}月` : ''}${month && day ? `${day}日` : ''}`;

export const toFormDate = (date: Date): FormDate => ({
  year: String(date.getFullYear()),
  month: String(date.getMonth() + 1),
  day: String(date.getDate()),
});

/** Age in completed years (満年齢), or `null` unless the birth date is complete and past. */
export const ageOn = (birth: FormDate, today: Date): number | null => {
  if (!birth.month || !birth.day) return null;
  const month = Number(birth.month);
  const day = Number(birth.day);
  const beforeBirthday =
    today.getMonth() + 1 < month || (today.getMonth() + 1 === month && today.getDate() < day);
  const age = today.getFullYear() - Number(birth.year) - (beforeBirthday ? 1 : 0);
  return age >= 0 ? age : null;
};

const monthIndex = (date: FormDate): number => Number(date.year) * 12 + Number(date.month || 1);

const sortValue = (date: FormDate | null): number =>
  date ? monthIndex(date) : Number.POSITIVE_INFINITY;

/** Oldest first; undated entries keep their order at the end. */
export const sortOldestFirst = <T>(items: readonly T[], dateOf: (item: T) => string): T[] =>
  items
    .map((item, index) => ({ item, index, value: sortValue(parseFormDate(dateOf(item))) }))
    .sort((a, b) => (a.value === b.value ? a.index - b.index : a.value < b.value ? -1 : 1))
    .map(({ item }) => item);

/** Whether a date lies after the current month; an unreadable one never does. */
export const isFuture = (value: string, today: Date): boolean => {
  const date = parseFormDate(value);
  return !!date && monthIndex(date) > monthIndex(toFormDate(today));
};

interface Span {
  startDate: string;
  endDate: string;
}

/** The latest month a date can mean: a bare year runs to December. */
const lastMonthIndex = (date: FormDate): number =>
  Number(date.year) * 12 + Number(date.month || 12);

/** Whether `start` can be no later than the month after `end`, as far as the known months allow. */
export const follows = (end: string, start: string): boolean => {
  if (isOngoingEndDate(end)) return true;
  const from = parseFormDate(end);
  const to = parseFormDate(start);
  return !!from && !!to && monthIndex(to) - lastMonthIndex(from) <= 1;
};

/**
 * Whether `span` can lie between `end` and the start of `next` in a later year,
 * reaching the year of that start. One still running, or running past the end of
 * `next`, cannot; within one year a second role is likelier than a return.
 */
export const bridges = (span: Span, end: string, next: Span, today: Date): boolean => {
  const [from, to] = [parseFormDate(end), parseFormDate(next.startDate)];
  const until = parseFormDate(next.endDate);
  const [first, last] = [parseFormDate(span.startDate), parseFormDate(span.endDate)];
  if (!from || !to || !first || !last || (from.month && to.month)) return false;
  if (from.year === to.year) return false;
  if (isFuture(span.endDate, today) && !isFuture(next.startDate, today)) return false;
  if (until && monthIndex(last) > lastMonthIndex(until)) return false;
  return (
    last.year === to.year &&
    lastMonthIndex(first) >= monthIndex(from) &&
    monthIndex(last) <= lastMonthIndex(to)
  );
};

/** The later of two end dates; an ongoing one is the latest there is. */
export const laterEnd = (a: string, b: string): string => {
  if (isOngoingEndDate(a) || isOngoingEndDate(b)) return isOngoingEndDate(a) ? a : b;
  const [first, second] = [parseFormDate(a), parseFormDate(b)];
  return first && second && monthIndex(first) > monthIndex(second) ? a : b;
};

/**
 * Where a bare start year sorts: with the last of `ends` known to fall in that
 * year by now, since a new job rarely starts before the old one is left. Never
 * past the entry's own end.
 */
export const placeBareStart = (
  start: string,
  end: string,
  ends: readonly string[],
  today: Date,
): string => {
  const from = parseFormDate(start);
  if (!from || from.month) return start;
  const until = parseFormDate(end);
  return ends.reduce((latest, candidate) => {
    const date = parseFormDate(candidate);
    if (!date?.month || date.year !== from.year || isFuture(candidate, today)) return latest;
    if (until?.month && monthIndex(until) < monthIndex(date)) return latest;
    return laterEnd(latest, candidate);
  }, start);
};

export type EndState = 'ongoing' | 'future' | 'past';

/**
 * Where an end date lies against the current month. The same month counts as
 * past. The current year without a month may still lie ahead, unless one of
 * `others` is sure to have begun in it after this entry did and is still running.
 */
export const endState = (
  { startDate, endDate }: Span,
  others: readonly Span[],
  today: Date,
): EndState => {
  if (isOngoingEndDate(endDate)) return 'ongoing';
  if (isFuture(endDate, today)) return 'future';
  const date = parseFormDate(endDate);
  if (!date || date.month || Number(date.year) !== today.getFullYear()) return 'past';
  const from = parseFormDate(startDate);
  const hasSuccessor = others.some((other) => {
    const next = parseFormDate(other.startDate);
    return (
      !!from &&
      !!next &&
      next.year === date.year &&
      !isFuture(other.startDate, today) &&
      monthIndex(next) > lastMonthIndex(from) &&
      (isOngoingEndDate(other.endDate) || isFuture(other.endDate, today))
    );
  });
  return hasSuccessor ? 'past' : 'future';
};
