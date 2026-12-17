import {
  FORM_MM,
  FORM_TEXT,
  PALETTES,
} from '@/components/preview/themes/oneColumn/japanese/helpers/shared/constants';
import { escapeTypst } from '@/components/preview/themes/shared/typstUtils';

/** Multi-line user text: each line break the user typed stays one. */
export const typstLines = (value: string): string =>
  value
    .split(/\r?\n/)
    .map((line) => escapeTypst(line))
    .join(' \\\n');

export const FORM_PAGE_MARGIN = `(x: ${FORM_MM.marginX}mm, y: ${FORM_MM.marginY}mm)`;

/** The weight is always regular: the app ships one weight of the Japanese face. */
export const getFormMacros = (fontScale: number): string => `
#let form-ink = rgb("${PALETTES.default.border}")
#let form-fill = rgb("${PALETTES.default.bgLight}")
#let form-line = 0.7pt + form-ink
#let form-rule = 0.4pt + form-ink
#let form-dots = (paint: form-ink, thickness: 0.4pt, dash: "dotted")
#let form-small(body) = text(size: ${8 * fontScale}pt, body)
#let form-box(..args, body) = block(width: 100%, stroke: form-line, spacing: 0pt, inset: (x: 2.5mm, y: 2mm), ..args, body)
#let form-table(heading, rows) = table(
  columns: (${FORM_MM.year}mm, ${FORM_MM.month}mm, 1fr),
  align: (center + horizon, center + horizon, left + horizon),
  inset: (x: 3mm, y: 2.6mm),
  stroke: (x, y) => (
    top: if y == 0 { form-line } else { form-rule },
    bottom: form-line,
    left: if x == 0 { form-line } else if x == 1 { form-dots } else { form-rule },
    right: if x == 2 { form-line } else { none },
  ),
  table.header([${FORM_TEXT.year}], [${FORM_TEXT.month}], align(center, heading)),
  ..rows
)
`;
