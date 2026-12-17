import { PALETTES } from '@/components/preview/themes/oneColumn/japanese/helpers/shared/constants';
import { buildKeireki } from '@/components/preview/themes/oneColumn/japanese/helpers/shared/keireki';
import {
  buildRirekisho,
  japaneseAddress,
} from '@/components/preview/themes/oneColumn/japanese/helpers/shared/rirekisho';
import {
  FORM_PAGE_MARGIN,
  getFormMacros,
} from '@/components/preview/themes/oneColumn/japanese/helpers/typst/common';
import { serializeKeireki } from '@/components/preview/themes/oneColumn/japanese/helpers/typst/keireki';
import { serializeRirekisho } from '@/components/preview/themes/oneColumn/japanese/helpers/typst/rirekisho';
import {
  getBoundFormatters,
  getVisibleData,
  resolvePalette,
} from '@/components/preview/themes/shared';
import { buildCoverLetterTypst } from '@/components/preview/themes/shared/coverLetterTypst';
import type { SerializeContext } from '@/components/preview/themes/shared/signature';
import { getTypstFooterParts } from '@/components/preview/themes/shared/typstFooter';
import {
  escapeTypst,
  getCommonTypstMacros,
  getContactItems,
  getTypstDocumentMetadata,
  getTypstFontList,
} from '@/components/preview/themes/shared/typstUtils';
import type { ResumeData } from '@/types/resume';

type FormDocument = 'rirekisho' | 'keireki';

/** No signature footer: neither document is signed, and both carry their own date. */
function serializeForms(
  data: ResumeData,
  ctx: SerializeContext,
  documents: readonly FormDocument[],
): string {
  const { meta, basics } = data;
  const { cvLocale, cvTitle } = getBoundFormatters(data);
  const p = resolvePalette(PALETTES, meta?.theme?.params?.palette);
  const fontScale = meta?.theme?.params?.fontSizeScale || 1;
  const address = japaneseAddress(data);
  const contactItems = getContactItems(basics, getVisibleData(data).profiles, address);

  const coverLetter = buildCoverLetterTypst(data, {
    signature: ctx.signature,
    footerParts: getTypstFooterParts(data, cvLocale),
    fontScale,
    pageMargin: FORM_PAGE_MARGIN,
    senderAddress: address,
    textColor: p.text,
    mutedColor: p.textMuted,
    borderColor: p.border,
    themeHeader: `#text(size: ${18 * fontScale}pt)[${escapeTypst(basics.name)}]
${contactItems.length ? `#v(${6 * fontScale}pt)\n#text(size: ${9 * fontScale}pt)[${contactItems.join(` #h(${10 * fontScale}pt) `)}]\n` : ''}#v(${6 * fontScale}pt)
#line(length: 100%, stroke: form-line)`,
  });

  const sheets: Record<FormDocument, () => string> = {
    rirekisho: () => serializeRirekisho(buildRirekisho(data), basics.image, fontScale),
    keireki: () => serializeKeireki(buildKeireki(data), fontScale),
  };

  return `// Typst Template for KiwiCV (Theme: Japanese forms)
${getTypstDocumentMetadata(cvTitle, basics?.name)}
#set text(
  font: ${getTypstFontList('japanese')},
  size: ${10 * fontScale}pt,
  fill: rgb("${p.text}"),
  lang: "${cvLocale.code}"
)
#set par(leading: 0.65em, spacing: 0.65em)
#set list(spacing: 0.65em)

#let brand-text-muted = rgb("${p.textMuted}")
${getCommonTypstMacros(fontScale, { primary: p.primary, accent: p.primary, border: p.border, textMuted: p.textMuted })}
${getFormMacros(fontScale)}
${coverLetter}
#set page(paper: "a4", margin: ${FORM_PAGE_MARGIN})
#show table: set block(spacing: 0pt)

${documents.map((document) => sheets[document]()).join('\n#pagebreak()\n')}
`;
}

export const serializeJapaneseSet = (data: ResumeData, ctx: SerializeContext): string =>
  serializeForms(data, ctx, ['rirekisho', 'keireki']);

export const serializeRirekishoOnly = (data: ResumeData, ctx: SerializeContext): string =>
  serializeForms(data, ctx, ['rirekisho']);

export const serializeKeirekiOnly = (data: ResumeData, ctx: SerializeContext): string =>
  serializeForms(data, ctx, ['keireki']);
