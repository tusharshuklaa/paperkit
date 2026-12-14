import { fontFamilies } from '@fuel/lib/fuel-receipt/font-families';
import type { ReceiptLayout } from '@fuel/lib/fuel-receipt/layout-receipt';
import { paperStyles } from '@fuel/lib/fuel-receipt/paper-styles';
import type { ReceiptData } from '@fuel/lib/fuel-receipt/receipt-data';
import type { ReceiptRow } from '@fuel/lib/fuel-receipt/receipt-row';
import { textScales } from '@fuel/lib/fuel-receipt/text-scales';
import { Image, Page, Text, View } from '@react-pdf/renderer';

const PT_PER_MM = 72 / 25.4;
const pt = (mm: number) => mm * PT_PER_MM;

type ReceiptPdfPageProps = {
  data: ReceiptData;
  layout: ReceiptLayout;
  effectsSrc: string | null;
};

const justify = { left: 'flex-start', center: 'center', right: 'flex-end' } as const;

function PdfRow({
  row,
  layout,
  data,
  height,
}: { row: ReceiptRow; layout: ReceiptLayout; data: ReceiptData; height: number }) {
  const { config } = layout;
  const palette = paperStyles[data.paperStyle];
  const base = { height: pt(height), flexDirection: 'row', alignItems: 'center' } as const;
  const font = (bold?: boolean, scale = 1) => ({
    fontFamily: fontFamilies[config.font],
    fontSize: config.fontPt * scale,
    fontWeight: bold ? 700 : config.weight,
  });

  switch (row.kind) {
    case 'text':
      return (
        <View style={{ ...base, justifyContent: justify[row.align ?? 'left'] }}>
          <View
            style={{
              transform: row.greeting && config.font === 'thermal' ? 'scaleY(1.8)' : undefined,
            }}
          >
            <Text style={font(row.bold, textScales[row.size ?? 'md'])}>{row.text}</Text>
          </View>
        </View>
      );
    case 'pair':
      return (
        <View
          style={{ ...base, justifyContent: row.mode === 'split' ? 'space-between' : 'flex-start' }}
        >
          <View style={row.mode === 'colon' ? { width: pt(layout.labelWidthMm) } : undefined}>
            <Text style={font(row.bold)}>{row.label}</Text>
          </View>
          <Text style={font(row.bold)}>{row.mode === 'colon' ? `: ${row.value}` : row.value}</Text>
        </View>
      );
    case 'field':
      return (
        <View style={{ ...base, alignItems: 'flex-end', paddingBottom: pt(0.8) }}>
          <Text style={{ ...font(false), fontFamily: fontFamilies.condensed }}>{row.label}</Text>
          <View
            style={{
              flexGrow: 1,
              marginLeft: pt(2),
              borderBottomWidth: 0.5,
              borderBottomStyle: 'dotted',
              borderBottomColor: palette.ink,
            }}
          >
            <Text style={font(false, 1.15)}>{row.value || ' '}</Text>
          </View>
        </View>
      );
    case 'rule': {
      const line = {
        borderTopWidth: 0.6,
        borderTopStyle: row.style === 'dash' ? 'dashed' : 'solid',
        borderTopColor: palette.ink,
      } as const;
      return (
        <View style={{ ...base, flexDirection: 'column', justifyContent: 'center' }}>
          <View style={line} />
          {row.style === 'double' && <View style={{ ...line, marginTop: pt(0.7) }} />}
        </View>
      );
    }
    case 'logo':
      return (
        <View style={{ ...base, justifyContent: 'center' }}>
          <Image
            src={data.logo}
            style={{ height: pt(layout.logoHeightMm * 0.92), objectFit: 'contain' }}
          />
        </View>
      );
    case 'space':
      return <View style={{ height: pt(height) }} />;
  }
}

export function ReceiptPdfPage({ data, layout, effectsSrc }: ReceiptPdfPageProps) {
  const palette = paperStyles[data.paperStyle];
  return (
    <Page
      size={[pt(layout.widthMm), pt(layout.heightMm)]}
      style={{
        backgroundColor: palette.paper,
        color: palette.ink,
        paddingHorizontal: pt(layout.paddingMm),
        paddingVertical: pt(layout.verticalMm),
      }}
    >
      {layout.rows.map((row, index) => (
        <PdfRow
          // biome-ignore lint/suspicious/noArrayIndexKey: positional rows, rebuilt whole per render
          key={index}
          row={row}
          layout={layout}
          data={data}
          height={layout.rowHeightsMm[index] ?? layout.config.lineMm}
        />
      ))}
      {effectsSrc && (
        <Image
          src={effectsSrc}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: pt(layout.widthMm),
            height: pt(layout.heightMm),
          }}
        />
      )}
    </Page>
  );
}
