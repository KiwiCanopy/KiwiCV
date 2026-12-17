import { FORM_TEXT } from '@/components/preview/themes/oneColumn/japanese/helpers/shared/constants';
import { formAsOf } from '@/components/preview/themes/oneColumn/japanese/helpers/shared/rirekisho';
import {
  getBoundFormatters,
  getLanguageLabel,
  getLevelInfo,
  getOneColumnSections,
  getSectionLabels,
  getSkillLevelLabel,
  getVisibleData,
  hasPageBreak,
  resolveLayoutSection,
} from '@/components/preview/themes/shared';
import type { ResumeData } from '@/types/resume';
import type { SectionKey } from '@/utils/layout/constants';

export interface KeirekiEntry {
  title: string;
  period: string;
  subtitle: string;
  body: string;
  highlights: string[];
  url: string;
}

export interface KeirekiSection {
  id: string;
  heading: string;
  /** Employers sit in a ruled box; every other entry is plain. */
  isBoxed: boolean;
  pageBreak: boolean;
  entries: KeirekiEntry[];
  /** One-line items: skills, languages, interests, licences. */
  lines: string[];
}

export interface KeirekiModel {
  asOf: string;
  name: string;
  /** The portfolio and profile links, which a reviewer of this document follows. */
  links: { label: string; url: string }[];
  summary: string;
  sections: KeirekiSection[];
  selfPromotion: string;
}

const text = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');
const join = (parts: unknown[], separator = '\u3000'): string =>
  parts.map(text).filter(Boolean).join(separator);
const bullets = (items: unknown): string[] =>
  Array.isArray(items) ? items.map(text).filter(Boolean) : [];
const bracketed = (label: string): string => (label ? `（${label}）` : '');

type Visible = ReturnType<typeof getVisibleData>;
type Content = Pick<KeirekiSection, 'entries' | 'lines'>;

const toContent = (
  key: SectionKey,
  v: Visible,
  { cvLocale, formatCVDate, formatCVDateRange }: ReturnType<typeof getBoundFormatters>,
): Content => {
  const entry = (fields: Partial<KeirekiEntry>): KeirekiEntry => ({
    title: '',
    period: '',
    subtitle: '',
    body: '',
    highlights: [],
    url: '',
    ...fields,
  });
  const entries = (list: KeirekiEntry[]): Content => ({ entries: list, lines: [] });
  const lines = (list: string[]): Content => ({ entries: [], lines: list.filter(Boolean) });

  switch (key) {
    case 'work':
      return entries(
        v.work.map((item) =>
          entry({
            title: text(item.name) || text(item.position),
            period: formatCVDateRange(item.startDate, item.endDate),
            subtitle: join([text(item.name) ? item.position : '', item.location]),
            body: text(item.summary),
            highlights: bullets(item.highlights),
            url: text(item.url),
          }),
        ),
      );
    case 'volunteer':
      return entries(
        v.volunteer.map((item) =>
          entry({
            title: text(item.organization) || text(item.position),
            period: formatCVDateRange(item.startDate, item.endDate),
            subtitle: join([text(item.organization) ? item.position : '', item.location]),
            body: text(item.summary),
            highlights: bullets(item.highlights),
            url: text(item.url),
          }),
        ),
      );
    case 'education':
      return entries(
        v.education.map((item) =>
          entry({
            title: text(item.institution) || text(item.area),
            period: formatCVDateRange(item.startDate, item.endDate),
            subtitle: join([
              text(item.institution) ? item.area : '',
              item.studyType,
              item.score,
              item.location,
            ]),
            highlights: bullets(item.courses),
            url: text(item.url),
          }),
        ),
      );
    case 'projects':
    case 'privateProjects':
      return entries(
        v[key].map((item) =>
          entry({
            title: text(item.name),
            period: formatCVDateRange(item.startDate, item.endDate),
            subtitle: join([item.entity, item.type, item.location]),
            body: text(item.description),
            highlights: bullets(item.highlights),
            url: text(item.url),
          }),
        ),
      );
    case 'awards':
      return entries(
        v.awards.map((item) =>
          entry({
            title: text(item.title),
            period: formatCVDate(item.date),
            subtitle: join([item.awarder, item.location]),
            body: text(item.summary),
            url: text(item.url),
          }),
        ),
      );
    case 'publications':
      return entries(
        v.publications.map((item) =>
          entry({
            title: text(item.name),
            period: formatCVDate(item.releaseDate),
            subtitle: text(item.publisher),
            body: text(item.summary),
            url: text(item.url),
          }),
        ),
      );
    case 'certificates':
      return entries(
        v.certificates.map((item) =>
          entry({
            title: text(item.name),
            period: formatCVDate(item.date),
            subtitle: text(item.issuer),
            url: text(item.url),
          }),
        ),
      );
    case 'references':
      return entries(
        v.references.map((item) => entry({ title: text(item.name), body: text(item.reference) })),
      );
    case 'skills':
      // A level is a word here; a Japanese application carries no bars or dots.
      return lines(
        v.skills.map((item) => {
          const level = getSkillLevelLabel(getLevelInfo(item.level, 'skill').value, cvLocale.code);
          const keywords = bullets(item.keywords).join('、');
          return join([`${text(item.name)}${bracketed(level)}`, keywords], '：');
        }),
      );
    case 'languages':
      return lines(
        v.languages.map((item) =>
          join(
            [item.language, getLanguageLabel(item.level, item.certificate, cvLocale.code)],
            '：',
          ),
        ),
      );
    case 'interests':
      return lines(
        v.interests.map((item) => join([item.name, bullets(item.keywords).join('、')], '：')),
      );
  }
};

/** Everything the shokumu keirekisho prints, so the preview and the PDF cannot disagree. */
export function buildKeireki(data: ResumeData, today = new Date()): KeirekiModel {
  const { meta, basics, japaneseForm: form } = data;
  const formatters = getBoundFormatters(data);
  const overrides = meta?.theme?.params?.sectionLabels;
  const labels = {
    ...getSectionLabels(formatters.cvLocale.sections, overrides),
    work: overrides?.work || FORM_TEXT.career,
  };
  const v = getVisibleData(data);

  const sections = getOneColumnSections(meta, data).flatMap((id): KeirekiSection[] => {
    const section = resolveLayoutSection(id, data, { v, labels });
    if (!section) return [];
    const content = toContent(section.key, section.v, formatters);
    if (!content.entries.length && !content.lines.length) return [];
    return [
      {
        id,
        heading: section.labels[section.key],
        isBoxed: section.key === 'work',
        pageBreak: hasPageBreak(meta, 'oneColumn', id),
        ...content,
      },
    ];
  });

  return {
    asOf: formAsOf(data, today),
    name: text(basics.name),
    links: [
      { label: text(basics.url), url: text(basics.url) },
      ...v.profiles.map((profile) => ({
        label: join([profile.network, profile.username || profile.url], '：'),
        url: text(profile.url),
      })),
    ].filter(({ label }) => label),
    summary: text(basics.summary),
    sections,
    selfPromotion: text(form?.selfPromotion),
  };
}
