import { type CSSProperties, type ReactNode } from 'react';

import {
  FORM_TEXT,
  PALETTES,
} from '@/components/preview/themes/oneColumn/japanese/helpers/shared/constants';
import type {
  KeirekiEntry,
  KeirekiModel,
} from '@/components/preview/themes/oneColumn/japanese/helpers/shared/keireki';
import { ThemeHeading } from '@/components/preview/themes/shared';
import { sanitizeUrl } from '@/components/preview/themes/shared/typstUtils';

const LINE = `1px solid ${PALETTES.default.border}`;
const RULE = `0.5px solid ${PALETTES.default.border}`;

const Bullets = ({ items }: { items: string[] }) =>
  items.length ? (
    <ul style={{ margin: 0, paddingLeft: '5mm', listStyle: 'disc' }}>
      {items.map((item, index) => (
        <li key={index} style={{ whiteSpace: 'pre-line' }}>
          {item}
        </li>
      ))}
    </ul>
  ) : null;

const Section = ({
  heading,
  fontScale,
  children,
}: {
  heading: string;
  fontScale: number;
  children: ReactNode;
}) => (
  <section style={{ marginTop: '5mm' }}>
    <h2
      style={{
        fontSize: `${12 * fontScale}pt`,
        fontWeight: 400,
        borderBottom: LINE,
        margin: '0 0 2.5mm',
        paddingBottom: '1.2mm',
      }}
    >
      {heading}
    </h2>
    {children}
  </section>
);

const Entry = ({
  entry,
  isBoxed,
  fontScale,
}: {
  entry: KeirekiEntry;
  isBoxed: boolean;
  fontScale: number;
}) => {
  const cell: CSSProperties = isBoxed ? { padding: '2mm 3mm', borderTop: RULE } : {};
  return (
    <div style={{ marginBottom: '3mm', ...(isBoxed && { border: RULE, borderTop: 'none' }) }}>
      <div
        style={{
          ...cell,
          display: 'flex',
          justifyContent: 'space-between',
          gap: '4mm',
          ...(isBoxed && { backgroundColor: PALETTES.default.bgLight }),
        }}
      >
        {entry.url ? (
          <a href={sanitizeUrl(entry.url)} style={{ color: 'inherit', textDecoration: 'none' }}>
            {entry.title}
          </a>
        ) : (
          <span>{entry.title}</span>
        )}
        <span style={{ whiteSpace: 'nowrap' }}>{entry.period}</span>
      </div>
      {entry.subtitle && (
        <div style={{ ...cell, ...(!isBoxed && { fontSize: `${8 * fontScale}pt` }) }}>
          {entry.subtitle}
        </div>
      )}
      {(entry.body || entry.highlights.length > 0) && (
        <div style={cell}>
          {entry.body && <p style={{ margin: 0, whiteSpace: 'pre-line' }}>{entry.body}</p>}
          <Bullets items={entry.highlights} />
        </div>
      )}
    </div>
  );
};

export const KeirekiSheet = ({ model, fontScale }: { model: KeirekiModel; fontScale: number }) => (
  <div>
    <ThemeHeading
      style={{
        fontSize: `${17 * fontScale}pt`,
        fontWeight: 400,
        letterSpacing: '0.3em',
        textAlign: 'center',
        margin: '0 0 3mm',
      }}
    >
      {FORM_TEXT.keireki}
    </ThemeHeading>
    <div style={{ textAlign: 'right' }}>
      {model.asOf && <div>{model.asOf}</div>}
      {model.name && (
        <div>
          {FORM_TEXT.name}
          {'\u3000'}
          {model.name}
        </div>
      )}
      {model.links.map(({ label, url }, index) => (
        <div key={index}>
          {url ? (
            <a href={sanitizeUrl(url)} style={{ color: 'inherit', textDecoration: 'none' }}>
              {label}
            </a>
          ) : (
            label
          )}
        </div>
      ))}
    </div>
    {model.summary && (
      <Section heading={FORM_TEXT.summary} fontScale={fontScale}>
        <p style={{ margin: 0, whiteSpace: 'pre-line' }}>{model.summary}</p>
      </Section>
    )}
    {model.sections.map((section) => (
      <Section key={section.id} heading={section.heading} fontScale={fontScale}>
        {section.entries.map((entry, index) => (
          <Entry key={index} entry={entry} isBoxed={section.isBoxed} fontScale={fontScale} />
        ))}
        <Bullets items={section.lines} />
      </Section>
    ))}
    {model.selfPromotion && (
      <Section heading={FORM_TEXT.selfPromotion} fontScale={fontScale}>
        <p style={{ margin: 0, whiteSpace: 'pre-line' }}>{model.selfPromotion}</p>
      </Section>
    )}
    <div style={{ textAlign: 'right', marginTop: '3mm' }}>{FORM_TEXT.end}</div>
  </div>
);
