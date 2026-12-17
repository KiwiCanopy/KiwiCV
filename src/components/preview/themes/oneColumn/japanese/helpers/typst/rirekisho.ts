import {
  FORM_MM,
  FORM_TEXT,
} from '@/components/preview/themes/oneColumn/japanese/helpers/shared/constants';
import type {
  FormRow,
  RirekishoModel,
} from '@/components/preview/themes/oneColumn/japanese/helpers/shared/rirekisho';
import { typstLines } from '@/components/preview/themes/oneColumn/japanese/helpers/typst/common';
import { escapeTypst, getProfileImagePath } from '@/components/preview/themes/shared/typstUtils';

const GAP = '\n#v(4mm)\n';

const table = (heading: string, rows: FormRow[]): string => {
  if (rows.length === 0) return '';
  const cells = rows
    .map(({ year, month, text, align }) => {
      // An empty cell would collapse to its padding.
      const body = escapeTypst(text) || '\u3000';
      return `[${year}], [${month}], ${align ? `align(${align})[${body}]` : `[${body}]`}`;
    })
    .join(',\n  ');
  return `#form-table([${escapeTypst(heading)}], (\n  ${cells},\n))`;
};

const kanaLine = (kana: string): string =>
  kana
    ? `#form-box(stroke: (top: form-line, left: form-line, right: form-line, bottom: form-dots), inset: (x: 2.5mm, y: 1.4mm))[#form-small[${FORM_TEXT.kana}\u3000${escapeTypst(kana)}]]`
    : '';

const addressBlock = (label: string, kana: string, address: string, phone: string): string => {
  if (!address && !phone) return '';
  const cells = [
    `[${kana ? `#form-small[${FORM_TEXT.kana}\u3000${escapeTypst(kana)}] \\\n` : ''}#form-small[${label}] \\\n${escapeTypst(address)}]`,
    phone && `[#form-small[${FORM_TEXT.phone}] \\\n${escapeTypst(phone)}]`,
  ].filter(Boolean);
  return `#block(width: 100%, spacing: 0pt, breakable: false)[#table(
  columns: (1fr,${phone ? ` ${FORM_MM.side}mm,` : ''}),
  stroke: form-line,
  inset: (x: 2.5mm, y: 2mm),
  ${cells.join(',\n  ')},
)]`;
};

const freeBox = (heading: string, body: string): string =>
  body
    ? `#table(
  columns: (1fr,),
  stroke: form-line,
  inset: (x: 3mm, y: 2mm),
  table.header([#form-small[${heading}]]),
  [#par(leading: 0.75em)[${typstLines(body)}]],
)`
    : '';

export function serializeRirekisho(
  model: RirekishoModel,
  image: string | undefined,
  fontScale: number,
): string {
  const birth = [
    model.birth && `${FORM_TEXT.birth}\u3000${escapeTypst(model.birth)}`,
    model.gender && `${FORM_TEXT.gender}\u3000${escapeTypst(model.gender)}`,
  ].filter(Boolean);

  const identity = `#grid(columns: (1fr, auto), align: (left + bottom, right + bottom),
    text(size: ${19 * fontScale}pt, tracking: 0.35em)[${FORM_TEXT.rirekisho}],
    text(size: ${9.5 * fontScale}pt)[${escapeTypst(model.asOf)}],
  )
  #v(2mm)
  ${kanaLine(model.nameKana)}
  #form-box(${model.nameKana ? 'stroke: (left: form-line, right: form-line, bottom: form-line), ' : ''}inset: (x: 2.5mm, y: 2mm))[#form-small[${FORM_TEXT.name}] #v(1mm) #align(center, text(size: ${20 * fontScale}pt, tracking: 0.12em)[${escapeTypst(model.name)}]) #v(2mm)]
  ${birth.length ? `#form-box(stroke: (left: form-line, right: form-line, bottom: form-line), inset: (x: 2.5mm, y: 2.6mm))[${birth.join(' #h(1fr) ')}]` : ''}`;

  const header =
    model.hasPhoto && image
      ? `#grid(columns: (1fr, ${FORM_MM.side}mm),
  [${identity}],
  align(right + bottom, box(width: ${FORM_MM.photoWidth}mm, height: ${FORM_MM.photoHeight}mm, clip: true, image("${getProfileImagePath(image)}", width: 100%, height: 100%, fit: "cover"))),
)`
      : identity;

  const person = [
    addressBlock(FORM_TEXT.address, model.addressKana, model.address, model.phone),
    addressBlock(FORM_TEXT.contact, '', model.contactAddress, model.contactPhone),
    model.email && `#form-box()[#form-small[${FORM_TEXT.email}]\u3000${escapeTypst(model.email)}]`,
  ].filter(Boolean);

  return [
    `${header}${person.length ? `\n#v(2mm)\n${person.join('\n')}` : ''}`,
    table(FORM_TEXT.history, model.history),
    table(model.licencesHeading, model.licences),
    freeBox(FORM_TEXT.motivation, model.motivation),
    freeBox(FORM_TEXT.requests, model.requests),
  ]
    .filter(Boolean)
    .join(GAP);
}
