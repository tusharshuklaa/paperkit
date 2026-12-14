'use client';

import '@fontsource/caveat/400.css';
import '@fontsource/caveat/700.css';
import '@fontsource/courier-prime/400.css';
import '@fontsource/courier-prime/700.css';
import '@fontsource/doto/400.css';
import '@fontsource/doto/700.css';
import '@fontsource/roboto-condensed/400.css';
import '@fontsource/roboto-condensed/700.css';
import '@fontsource/share-tech-mono/400.css';
import { fontFamilies } from '@fuel/lib/fuel-receipt/font-families';
import type { ReceiptLayout } from '@fuel/lib/fuel-receipt/layout-receipt';
import { paperStyles } from '@fuel/lib/fuel-receipt/paper-styles';
import type { ReceiptData } from '@fuel/lib/fuel-receipt/receipt-data';
import type { ReceiptRow } from '@fuel/lib/fuel-receipt/receipt-row';
import { textScales } from '@fuel/lib/fuel-receipt/text-scales';
import type { CSSProperties } from 'react';

type ReceiptPaperProps = {
  data: ReceiptData;
  layout: ReceiptLayout;
  effectsSrc: string | null;
};

function RowView({
  row,
  layout,
  data,
  height,
}: { row: ReceiptRow; layout: ReceiptLayout; data: ReceiptData; height: number }) {
  const style: CSSProperties = { height: `${height}mm` };
  switch (row.kind) {
    case 'text':
      return (
        <div
          className="receipt-row"
          style={{
            ...style,
            justifyContent: { left: 'flex-start', center: 'center', right: 'flex-end' }[
              row.align ?? 'left'
            ],
            fontWeight: row.bold ? 700 : layout.config.weight,
            fontSize: `${textScales[row.size ?? 'md']}em`,
          }}
        >
          <span
            style={{
              transform:
                row.greeting && layout.config.font === 'thermal' ? 'scaleY(1.8)' : undefined,
            }}
          >
            {row.text}
          </span>
        </div>
      );
    case 'pair':
      return (
        <div
          className="receipt-row"
          style={{
            ...style,
            justifyContent: row.mode === 'split' ? 'space-between' : 'flex-start',
            fontWeight: row.bold ? 700 : layout.config.weight,
          }}
        >
          <span style={row.mode === 'colon' ? { flex: `0 0 ${layout.labelWidthMm}mm` } : undefined}>
            {row.label}
          </span>
          <span>{row.mode === 'colon' ? `: ${row.value}` : row.value}</span>
        </div>
      );
    case 'field':
      return (
        <div className="receipt-row receipt-field" style={style}>
          <span style={{ fontFamily: fontFamilies.condensed }}>{row.label}</span>
          <span className="receipt-field__value">{row.value}</span>
        </div>
      );
    case 'rule':
      return <div className={`receipt-rule receipt-rule--${row.style}`} style={style} />;
    case 'logo':
      return (
        <div className="receipt-row" style={{ ...style, justifyContent: 'center' }}>
          <img
            alt=""
            src={data.logo}
            style={{ height: '92%', maxWidth: '100%', objectFit: 'contain' }}
          />
        </div>
      );
    case 'space':
      return <div style={style} />;
  }
}

export function ReceiptPaper({ data, layout, effectsSrc }: ReceiptPaperProps) {
  const { config } = layout;
  const palette = paperStyles[data.paperStyle];
  return (
    <section
      aria-label={`Fuel receipt preview, template ${data.template}`}
      className="receipt-sheet"
      data-paper-style={data.paperStyle}
      data-folded={data.effects.fold.on}
      data-warped={layout.warped && !!effectsSrc}
      style={{
        width: `${layout.widthMm}mm`,
        height: `${layout.heightMm}mm`,
        padding: `${layout.verticalMm}mm ${layout.paddingMm}mm`,
        background: palette.paper,
        color: palette.ink,
        fontFamily: `'${fontFamilies[config.font]}', monospace`,
        fontSize: `${config.fontPt}pt`,
      }}
    >
      {layout.rows.map((row, index) => (
        <RowView
          // Rows have no identity beyond position; the list is rebuilt whole on every edit.
          // biome-ignore lint/suspicious/noArrayIndexKey: positional rows
          key={index}
          row={row}
          layout={layout}
          data={data}
          height={layout.rowHeightsMm[index] ?? config.lineMm}
        />
      ))}
      {effectsSrc && <img alt="" aria-hidden="true" className="receipt-effects" src={effectsSrc} />}
    </section>
  );
}
