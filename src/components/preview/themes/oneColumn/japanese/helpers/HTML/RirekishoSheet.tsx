import type { CSSProperties, ReactNode } from 'react';

import {
  FORM_MM,
  FORM_TEXT,
  PALETTES,
} from '@/components/preview/themes/oneColumn/japanese/helpers/shared/constants';
import type {
  FormRow,
  RirekishoModel,
} from '@/components/preview/themes/oneColumn/japanese/helpers/shared/rirekisho';
import { ThemeHeading } from '@/components/preview/themes/shared';

const LINE = `1px solid ${PALETTES.default.border}`;
const RULE = `0.5px solid ${PALETTES.default.border}`;
const DOTS = `1px dotted ${PALETTES.default.border}`;

const small = (fontScale: number): CSSProperties => ({ fontSize: `${8 * fontScale}pt` });

const FormTable = ({ heading, rows }: { heading: string; rows: FormRow[] }) => {
  if (rows.length === 0) return null;
  const cell: CSSProperties = { borderTop: RULE, padding: '2.2mm 3mm', fontWeight: 400 };
  const year: CSSProperties = {
    ...cell,
    width: `${FORM_MM.year}mm`,
    borderRight: DOTS,
    textAlign: 'center',
  };
  const month: CSSProperties = {
    ...cell,
    width: `${FORM_MM.month}mm`,
    borderRight: RULE,
    textAlign: 'center',
  };
  return (
    <table
      style={{ width: '100%', borderCollapse: 'collapse', border: LINE, tableLayout: 'fixed' }}
    >
      <thead>
        <tr>
          <th scope="col" style={year}>
            {FORM_TEXT.year}
          </th>
          <th scope="col" style={month}>
            {FORM_TEXT.month}
          </th>
          <th scope="col" style={{ ...cell, textAlign: 'center' }}>
            {heading}
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row, index) => (
          <tr key={index}>
            <td style={year}>{row.year}</td>
            <td style={month}>{row.month}</td>
            <td style={{ ...cell, textAlign: row.align ?? 'left', overflowWrap: 'anywhere' }}>
              {row.text || ' '}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

const FreeBox = ({
  heading,
  body,
  fontScale,
}: {
  heading: string;
  body: string;
  fontScale: number;
}) =>
  body ? (
    <div style={{ border: LINE }}>
      <div style={{ ...small(fontScale), padding: '2mm 3mm', borderBottom: LINE }}>{heading}</div>
      <div style={{ padding: '2mm 3mm', lineHeight: 1.75, whiteSpace: 'pre-line' }}>{body}</div>
    </div>
  ) : null;

export const RirekishoSheet = ({
  model,
  image,
  fontScale,
}: {
  model: RirekishoModel;
  image: string;
  fontScale: number;
}) => {
  const label = small(fontScale);
  const box: CSSProperties = { border: LINE, marginTop: '-1px', padding: '2mm 2.5mm' };
  const kana = (value: string): ReactNode =>
    value ? (
      <div style={label}>
        {FORM_TEXT.kana}
        {'\u3000'}
        {value}
      </div>
    ) : null;

  const addressRow = (title: string, reading: string, address: string, phone: string) =>
    address || phone ? (
      <div style={{ display: 'flex', border: LINE, marginTop: '-1px' }}>
        <div style={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere', padding: '2mm 2.5mm' }}>
          {kana(reading)}
          <div style={label}>{title}</div>
          {address}
        </div>
        {phone && (
          <div
            style={{
              width: `${FORM_MM.side}mm`,
              flexShrink: 0,
              borderLeft: LINE,
              padding: '2mm 2.5mm',
              boxSizing: 'border-box',
            }}
          >
            <div style={label}>{FORM_TEXT.phone}</div>
            {phone}
          </div>
        )}
      </div>
    ) : null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '4mm' }}>
      <div>
        <div style={{ display: 'flex', alignItems: 'flex-end', marginBottom: '2mm' }}>
          <div style={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-end',
                marginBottom: '2mm',
              }}
            >
              <ThemeHeading
                style={{
                  fontSize: `${19 * fontScale}pt`,
                  fontWeight: 400,
                  letterSpacing: '0.35em',
                  lineHeight: 1.1,
                  margin: 0,
                }}
              >
                {FORM_TEXT.rirekisho}
              </ThemeHeading>
              <span style={{ fontSize: `${9.5 * fontScale}pt` }}>{model.asOf}</span>
            </div>
            {model.nameKana && (
              <div style={{ ...box, borderBottom: DOTS, padding: '1.4mm 2.5mm' }}>
                {kana(model.nameKana)}
              </div>
            )}
            <div style={{ ...box, ...(model.nameKana && { borderTop: 'none', marginTop: 0 }) }}>
              <div style={label}>{FORM_TEXT.name}</div>
              <div
                style={{
                  fontSize: `${20 * fontScale}pt`,
                  letterSpacing: '0.12em',
                  textAlign: 'center',
                  padding: '1mm 0 2mm',
                }}
              >
                {model.name}
              </div>
            </div>
            {(model.birth || model.gender) && (
              <div style={{ ...box, display: 'flex', justifyContent: 'space-between' }}>
                {model.birth && (
                  <span>
                    {FORM_TEXT.birth}
                    {'\u3000'}
                    {model.birth}
                  </span>
                )}
                {model.gender && (
                  <span>
                    {FORM_TEXT.gender}
                    {'\u3000'}
                    {model.gender}
                  </span>
                )}
              </div>
            )}
          </div>
          {model.hasPhoto && (
            <div style={{ width: `${FORM_MM.side}mm`, flexShrink: 0, textAlign: 'right' }}>
              <img
                src={image}
                alt=""
                style={{
                  width: `${FORM_MM.photoWidth}mm`,
                  height: `${FORM_MM.photoHeight}mm`,
                  objectFit: 'cover',
                  display: 'inline-block',
                  verticalAlign: 'bottom',
                }}
              />
            </div>
          )}
        </div>
        {addressRow(FORM_TEXT.address, model.addressKana, model.address, model.phone)}
        {addressRow(FORM_TEXT.contact, '', model.contactAddress, model.contactPhone)}
        {model.email && (
          <div style={box}>
            <span style={label}>{FORM_TEXT.email}</span>
            {'\u3000'}
            {model.email}
          </div>
        )}
      </div>
      <FormTable heading={FORM_TEXT.history} rows={model.history} />
      <FormTable heading={model.licencesHeading} rows={model.licences} />
      <FreeBox heading={FORM_TEXT.motivation} body={model.motivation} fontScale={fontScale} />
      <FreeBox heading={FORM_TEXT.requests} body={model.requests} fontScale={fontScale} />
    </div>
  );
};
