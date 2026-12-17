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

/** Whether `start` is no later than the month after `end`: no gap between two entries. */
export const follows = (end: string, start: string): boolean => {
  if (isOngoingEndDate(end)) return true;
  const from = parseFormDate(end);
  const to = parseFormDate(start);
  return !!from?.month && !!to?.month && monthIndex(to) - monthIndex(from) <= 1;
};

/** The later of two end dates; an ongoing one is the latest there is. */
export const laterEnd = (a: string, b: string): string => {
  if (isOngoingEndDate(a) || isOngoingEndDate(b)) return isOngoingEndDate(a) ? a : b;
  const [first, second] = [parseFormDate(a), parseFormDate(b)];
  return first && second && monthIndex(first) > monthIndex(second) ? a : b;
};

export type EndState = 'ongoing' | 'future' | 'past';

/** Where an end date lies against the current month; the same month counts as past. */
export const endState = (end: string, today: Date): EndState => {
  if (isOngoingEndDate(end)) return 'ongoing';
  return isFuture(end, today) ? 'future' : 'past';
};
