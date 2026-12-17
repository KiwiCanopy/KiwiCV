import { FORM_TEXT } from '@/components/preview/themes/oneColumn/japanese/helpers/shared/constants';
import {
  ageOn,
  bridges,
  endState,
  follows,
  formatFormDate,
  isFuture,
  laterEnd,
  parseFormDate,
  placeBareStart,
  sortOldestFirst,
  toFormDate,
} from '@/components/preview/themes/oneColumn/japanese/helpers/shared/dates';
import {
  formatFullAddress,
  getBoundFormatters,
  getVisibleData,
} from '@/components/preview/themes/shared';
import { normalizeCountryCode } from '@/components/preview/themes/shared/address';
import type { ResumeData } from '@/types/resume';

export interface FormRow {
  year: string;
  month: string;
  text: string;
  align?: 'center' | 'right';
}

export interface RirekishoModel {
  asOf: string;
  name: string;
  nameKana: string;
  birth: string;
  gender: string;
  hasPhoto: boolean;
  address: string;
  addressKana: string;
  phone: string;
  email: string;
  contactAddress: string;
  contactPhone: string;
  history: FormRow[];
  licencesHeading: string;
  licences: FormRow[];
  motivation: string;
  requests: string;
}

const text = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

const row = (date: string | undefined, content: string): FormRow => {
  const parsed = parseFormDate(date);
  return { year: parsed?.year ?? '', month: parsed?.month ?? '', text: content };
};

const note = (content: string, align?: FormRow['align']): FormRow => ({
  year: '',
  month: '',
  text: content,
  align,
});

/** A postgraduate course is completed (修了), not graduated from (卒業). */
const POSTGRADUATE_DEGREE = /修士|博士|\b(?:master(?:'?s)?|doctor(?:ate)?|ph\.?\s?d)\b/i;
/** Case-sensitive, so a lowercase word never reads as a degree. */
const MASTER_ABBREVIATION = /\b(?:M\.?\s?(?:A|S|[BFP]\.?A|P\.?[HP]|Sc|Eng|Ed|Phil|Res)|LL\.?M)\b/;
const POSTGRADUATE_SCHOOL = '大学院';

const employerOf = (item: ResumeData['work'][number]): string =>
  text(item.name) || text(item.position);

const educationRows = (items: ResumeData['education'], today: Date): FormRow[] =>
  sortOldestFirst(items, (item) => item.startDate || item.endDate).flatMap((item) => {
    const school = [text(item.institution), text(item.area)].filter(Boolean).join('\u3000');
    const degree = text(item.studyType);
    if (!school && !degree) return [];
    const label = school || degree;
    const isPostgraduate =
      POSTGRADUATE_DEGREE.test(degree) ||
      MASTER_ABBREVIATION.test(degree) ||
      school.includes(POSTGRADUATE_SCHOOL);
    const withDegree = school && degree ? `${school}（${degree}）` : '';
    // Undated says nothing about whether it ended, so the form claims neither.
    if (!item.startDate && !item.endDate) return [note(withDegree || label)];
    if (isFuture(item.startDate, today)) {
      return [row(item.startDate, `${label}\u3000${FORM_TEXT.enrolling}`)];
    }
    // A full-width bracket carries its own trailing space.
    const closing = withDegree || `${label}\u3000`;
    const rows = item.startDate ? [row(item.startDate, `${label}\u3000${FORM_TEXT.enrolled}`)] : [];
    // Only another school proves it ended; a job may be a student's, and the form would claim a degree.
    const others = items.filter(
      (other) =>
        other !== item && (text(other.institution) || text(other.area) || text(other.studyType)),
    );
    switch (endState(item, others, today)) {
      case 'ongoing':
        return [...rows, note(`${closing}${FORM_TEXT.studying}`)];
      case 'future':
        return [
          ...rows,
          row(
            item.endDate,
            `${closing}${isPostgraduate ? FORM_TEXT.completing : FORM_TEXT.graduating}`,
          ),
        ];
      default:
        return [
          ...rows,
          row(
            item.endDate,
            `${closing}${isPostgraduate ? FORM_TEXT.completed : FORM_TEXT.graduated}`,
          ),
        ];
    }
  });

interface Employment {
  company: string;
  startDate: string;
  endDate: string;
}

/**
 * One span per unbroken employment. A promotion is often entered as a second
 * job at the same company, and two spans would state a resignation.
 */
const employments = (items: ResumeData['work'], today: Date): Employment[] => {
  const spans: Employment[] = [];
  for (const item of sortOldestFirst(items, (entry) => entry.startDate || entry.endDate)) {
    const company = employerOf(item);
    if (!company) continue;
    const { startDate, endDate } = item;
    const previous = spans.filter((span) => span.company === company).at(-1);
    const isUnbroken =
      !!previous?.startDate &&
      !!startDate &&
      follows(previous.endDate, startDate) &&
      !items.some(
        (other) =>
          !!employerOf(other) &&
          employerOf(other) !== company &&
          bridges(other, previous.endDate, item, today),
      );
    if (isUnbroken) {
      previous.endDate = laterEnd(previous.endDate, endDate);
    } else {
      spans.push({ company, startDate, endDate });
    }
  }
  return spans;
};

/**
 * Two rows per employer, as the form expects, in date order even where jobs
 * overlap, with what lies ahead after 現在に至る. The reason for leaving is never supplied: 一身上の都合 is a
 * statement only the user can make.
 */
const workRows = (items: ResumeData['work'], today: Date): FormRow[] => {
  let isEmployed = false;
  const spans = employments(items, today);
  const placed = spans.map((span) => {
    const others = spans.filter((other) => other !== span);
    const ends = others.map(({ endDate }) => endDate);
    return {
      ...span,
      startsAt: placeBareStart(span.startDate, span.endDate, ends, today),
      state: endState(span, others, today),
    };
  });
  // Of two that start together, the one that ended first comes first.
  const ordered = sortOldestFirst(
    sortOldestFirst(placed, ({ endDate }) => endDate),
    ({ startsAt, endDate }) => startsAt || endDate,
  );
  const rows = ordered.flatMap(({ company, startDate, startsAt, endDate, state }) => {
    const entry = (date: string, event: string, isAhead = false) => ({
      date,
      isAhead,
      row: row(date, `${company}\u3000${event}`),
    });
    if (!startDate && !endDate) return [{ date: '', isAhead: false, row: note(company) }];
    if (isFuture(startDate, today)) return [entry(startDate, FORM_TEXT.joining, true)];
    if (state === 'ongoing') isEmployed = true;
    return [
      ...(startDate ? [{ ...entry(startDate, FORM_TEXT.joined), date: startsAt }] : []),
      ...(state === 'ongoing'
        ? []
        : [
            {
              ...entry(
                endDate,
                state === 'future' ? FORM_TEXT.leaving : FORM_TEXT.left,
                state === 'future',
              ),
              // A bare end year sorts as January, ahead of a joining row later that year.
              date: startDate ? laterEnd(startsAt, endDate) : endDate,
            },
          ]),
    ];
  });
  const sorted = sortOldestFirst(rows, ({ date }) => date);
  return [
    ...sorted.filter(({ isAhead }) => !isAhead).map((item) => item.row),
    ...(isEmployed ? [note(FORM_TEXT.toPresent)] : []),
    ...sorted.filter(({ isAhead }) => isAhead).map((item) => item.row),
  ];
};

const licenceRows = (items: ResumeData['certificates']): FormRow[] =>
  sortOldestFirst(items, (item) => item.date).flatMap((item) => {
    const name = text(item.name);
    if (!name) return [];
    const issuer = text(item.issuer);
    const verb = /(取得|合格|修了|認定)$/.test(name)
      ? ''
      : `${issuer ? '' : '\u3000'}${FORM_TEXT.obtained}`;
    return [row(item.date, `${name}${issuer ? `（${issuer}）` : ''}${verb}`)];
  });

const JAPANESE_SCRIPT = /[\u3040-\u30ff\u3400-\u9fff]/;

const withPostalMark = (postalCode: unknown): string => {
  const code = text(postalCode).replace(/^〒\s*/, '');
  return code && `〒${code}`;
};

/**
 * A Japanese address runs prefecture first, unspaced, with the postcode ahead
 * of it. A custom address format wins; an address abroad or in Latin script
 * keeps its own order.
 */
export const japaneseAddress = (data: ResumeData): string => {
  const { cvLocale } = getBoundFormatters(data);
  const location = data.basics.location;
  const country = normalizeCountryCode(location?.countryCode) || cvLocale.code;
  const region = text(location?.region);
  const city = text(location?.city);
  const address = text(location?.address);
  if (
    cvLocale.addressSchema.mode === 'custom' ||
    !['JP', 'ja'].includes(country) ||
    !JAPANESE_SCRIPT.test(`${region}${city}${address}`)
  ) {
    return formatFullAddress(location, cvLocale);
  }
  // Tokyo is both: 東京都 as the prefecture and 東京, or 東京都千代田区, as the city.
  const isCityInRegion = city === region || (region === '東京都' && city === '東京');
  const isRegionInCity = !isCityInRegion && city.startsWith(region);
  const place = `${isRegionInCity ? '' : region}${isCityInRegion ? '' : city}${address}`;
  return [withPostalMark(location?.postalCode), place].filter(Boolean).join('\u3000');
};

/** `auto` is today; the Design tab's date setting can replace it or switch it off. */
export const formAsOf = (data: ResumeData, today: Date): string => {
  const params = data.meta?.theme?.params;
  const raw = params?.footerDate;
  const stored = text(raw);
  // As in `getTypstFooterParts`: an unset date is today, a blank one prints nothing.
  const isOff = stored.toLowerCase() === 'none' || (!!raw && !stored);
  if (params?.showFooter === false || isOff) return '';
  if (stored && stored !== 'auto') return stored;
  return `${formatFormDate(toFormDate(today))}${FORM_TEXT.asOf}`;
};

/** Everything the rirekisho prints, so the preview and the PDF cannot disagree. */
export function buildRirekisho(data: ResumeData, today = new Date()): RirekishoModel {
  const { basics, japaneseForm: form, meta } = data;
  const v = getVisibleData(data);
  const headings = meta?.theme?.params?.sectionLabels;

  const education = educationRows(v.education, today);
  const work = workRows(v.work, today);
  const history = [
    ...(education.length ? [note(headings?.education || FORM_TEXT.education, 'center')] : []),
    ...education,
    ...(education.length && work.length ? [note('')] : []),
    ...(work.length ? [note(headings?.work || FORM_TEXT.work, 'center')] : []),
    ...work,
  ];

  const birthDate = parseFormDate(form?.birthDate);
  const age = birthDate && ageOn(birthDate, today);

  return {
    asOf: formAsOf(data, today),
    name: text(basics.name),
    nameKana: text(form?.nameKana),
    birth: birthDate
      ? `${formatFormDate(birthDate)}生${age === null ? '' : `（満${age}歳）`}`
      : text(form?.birthDate),
    gender: text(form?.gender),
    hasPhoto: v.imageVisible && !!basics.image,
    address: japaneseAddress(data),
    addressKana: text(form?.addressKana),
    phone: text(basics.phone),
    email: text(basics.email),
    contactAddress: [withPostalMark(form?.contactPostalCode), text(form?.contactAddress)]
      .filter(Boolean)
      .join('\u3000'),
    contactPhone: text(form?.contactPhone),
    history: history.length ? [...history, note(FORM_TEXT.end, 'right')] : [],
    licencesHeading: headings?.certificates || FORM_TEXT.licences,
    licences: licenceRows(v.certificates),
    motivation: text(form?.motivation),
    requests: text(form?.requests),
  };
}
