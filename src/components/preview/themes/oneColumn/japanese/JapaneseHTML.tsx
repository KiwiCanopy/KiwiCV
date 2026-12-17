import { KeirekiSheet } from '@/components/preview/themes/oneColumn/japanese/helpers/HTML/KeirekiSheet';
import { RirekishoSheet } from '@/components/preview/themes/oneColumn/japanese/helpers/HTML/RirekishoSheet';
import {
  FORM_MM,
  PALETTES,
} from '@/components/preview/themes/oneColumn/japanese/helpers/shared/constants';
import { buildKeireki } from '@/components/preview/themes/oneColumn/japanese/helpers/shared/keireki';
import { buildRirekisho } from '@/components/preview/themes/oneColumn/japanese/helpers/shared/rirekisho';
import { type ThemeProps, resolvePalette } from '@/components/preview/themes/shared';
import type { ResumeData } from '@/types/resume';

type FormDocument = 'rirekisho' | 'keireki';

const Forms = ({ data, documents }: { data: ResumeData; documents: readonly FormDocument[] }) => {
  const p = resolvePalette(PALETTES, data.meta?.theme?.params?.palette);
  const fontScale = data.meta?.theme?.params?.fontSizeScale || 1;
  return (
    <div
      style={{
        backgroundColor: p.bg,
        color: p.text,
        minHeight: '100%',
        boxSizing: 'border-box',
        padding: `${FORM_MM.marginY}mm ${FORM_MM.marginX}mm`,
        fontFamily: 'inherit',
        fontSize: `${10 * fontScale}pt`,
        lineHeight: 1.5,
      }}
    >
      {documents.map((document, index) => (
        <div
          key={document}
          style={index > 0 ? { marginTop: '14mm', breakBefore: 'page' } : undefined}
        >
          {document === 'rirekisho' ? (
            <RirekishoSheet
              model={buildRirekisho(data)}
              image={data.basics.image}
              fontScale={fontScale}
            />
          ) : (
            <KeirekiSheet model={buildKeireki(data)} fontScale={fontScale} />
          )}
        </div>
      ))}
    </div>
  );
};

/** The full application: rirekisho, then shokumu keirekisho on its own page. */
export const JapaneseSetHTML = ({ data }: ThemeProps) => (
  <Forms data={data} documents={['rirekisho', 'keireki']} />
);

export const RirekishoHTML = ({ data }: ThemeProps) => (
  <Forms data={data} documents={['rirekisho']} />
);

export const KeirekiHTML = ({ data }: ThemeProps) => <Forms data={data} documents={['keireki']} />;
