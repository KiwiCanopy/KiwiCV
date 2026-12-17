import { FORM_TEXT } from '@/components/preview/themes/oneColumn/japanese/helpers/shared/constants';
import type {
  KeirekiEntry,
  KeirekiModel,
} from '@/components/preview/themes/oneColumn/japanese/helpers/shared/keireki';
import { typstLines } from '@/components/preview/themes/oneColumn/japanese/helpers/typst/common';
import { escapeTypst, sanitizeUrl } from '@/components/preview/themes/shared/typstUtils';

const heading = (title: string, fontScale: number): string =>
  `#block(width: 100%, sticky: true, above: 5mm, below: 2.5mm, stroke: (bottom: form-line), inset: (bottom: 1.2mm))[#text(size: ${12 * fontScale}pt)[${escapeTypst(title)}]]`;

const list = (items: string[]): string =>
  items.length ? `#list(${items.map((item) => `[${typstLines(item)}]`).join(', ')})` : '';

const titleRow = ({ title, period, url }: KeirekiEntry): string => {
  const label = url ? `#link("${sanitizeUrl(url)}")[${escapeTypst(title)}]` : escapeTypst(title);
  return `#grid(columns: (1fr, auto), column-gutter: 4mm, [${label}], [${escapeTypst(period)}])`;
};

const details = ({ body, highlights }: KeirekiEntry): string =>
  [body && `#par[${typstLines(body)}]`, list(highlights)].filter(Boolean).join('\n#v(0.65em)\n');

/** Breakable: an employer with many projects can outgrow a page, and unbreakable text is lost. */
const boxedEntry = (entry: KeirekiEntry): string => {
  const content = details(entry);
  const title = [
    `table.cell(fill: form-fill)[${titleRow(entry)}]`,
    entry.subtitle && `[${escapeTypst(entry.subtitle)}]`,
  ].filter(Boolean);
  // As a header the title never ends a page without its content.
  const cells = content
    ? [`table.header(repeat: false, ${title.join(', ')})`, `[${content}]`]
    : title;
  return `#block(width: 100%, above: 0pt, below: 3.5mm)[#table(columns: (1fr,), stroke: form-rule, inset: (x: 3mm, y: 2mm), ${cells.join(', ')})]`;
};

const plainEntry = (entry: KeirekiEntry): string => {
  const title = [titleRow(entry), entry.subtitle && `#form-small[${escapeTypst(entry.subtitle)}]`]
    .filter(Boolean)
    .join('\n#v(0.8mm)\n');
  const content = details(entry);
  return content
    ? `#block(width: 100%, sticky: true, breakable: false, above: 0pt, below: 0.8mm)[${title}]
#block(width: 100%, above: 0pt, below: 3mm)[${content}]`
    : `#block(width: 100%, breakable: false, above: 0pt, below: 3mm)[${title}]`;
};

export function serializeKeireki(model: KeirekiModel, fontScale: number): string {
  const blocks = [
    `#align(center, text(size: ${17 * fontScale}pt, tracking: 0.3em)[${FORM_TEXT.keireki}])
#v(3mm)
#align(right)[${[
      escapeTypst(model.asOf),
      model.name && `${FORM_TEXT.name}\u3000${escapeTypst(model.name)}`,
      ...model.links.map(({ label, url }) =>
        url ? `#link("${sanitizeUrl(url)}")[${escapeTypst(label)}]` : escapeTypst(label),
      ),
    ]
      .filter(Boolean)
      .join(' \\\n')}]`,
  ];
  if (model.summary) {
    blocks.push(heading(FORM_TEXT.summary, fontScale), `#par[${typstLines(model.summary)}]`);
  }
  for (const section of model.sections) {
    if (section.pageBreak) blocks.push('#pagebreak(weak: true)');
    blocks.push(heading(section.heading, fontScale));
    blocks.push(...section.entries.map(section.isBoxed ? boxedEntry : plainEntry));
    if (section.lines.length) blocks.push(list(section.lines));
  }
  if (model.selfPromotion) {
    blocks.push(
      heading(FORM_TEXT.selfPromotion, fontScale),
      `#par[${typstLines(model.selfPromotion)}]`,
    );
  }
  blocks.push(`#v(3mm)\n#align(right)[${FORM_TEXT.end}]`);
  return blocks.join('\n');
}
