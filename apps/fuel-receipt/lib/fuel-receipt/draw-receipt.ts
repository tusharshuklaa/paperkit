import { fontFamilies } from './font-families';
import type { ReceiptLayout } from './layout-receipt';
import { paperStyles } from './paper-styles';
import type { ReceiptData } from './receipt-data';
import { textScales } from './text-scales';

export async function drawReceipt(
  context: CanvasRenderingContext2D,
  layout: ReceiptLayout,
  data: ReceiptData,
) {
  const { config, widthMm, heightMm, paddingMm, labelWidthMm } = layout;
  const { paper, ink } = paperStyles[data.paperStyle];
  const font = (bold = false, scale = 1, family = config.font) =>
    `${bold ? 700 : config.weight} ${(config.fontPt * scale * 25.4) / 72}px "${fontFamilies[family]}"`;
  const logo = new Image();
  const assets: Promise<unknown>[] = [document.fonts.load(font()), document.fonts.load(font(true))];
  if (config.font === 'hand') assets.push(document.fonts.load(font(false, 1, 'condensed')));
  if (layout.rows.some((row) => row.kind === 'logo')) {
    logo.src = data.logo;
    assets.push(logo.decode());
  }
  await Promise.all(assets);

  context.save();
  context.scale(context.canvas.width / widthMm, context.canvas.height / heightMm);
  context.fillStyle = paper;
  context.fillRect(0, 0, widthMm, heightMm);
  context.fillStyle = ink;
  context.strokeStyle = ink;
  context.lineWidth = 0.2;
  context.textBaseline = 'middle';
  const right = widthMm - paddingMm;
  function rule(left: number, top: number) {
    context.beginPath();
    context.moveTo(left, top);
    context.lineTo(right, top);
    context.stroke();
  }
  let top = layout.verticalMm;
  for (const [index, row] of layout.rows.entries()) {
    const height = layout.rowHeightsMm[index] ?? config.lineMm;
    const center = top + height / 2;
    context.save();
    context.beginPath();
    context.rect(paddingMm, top, right - paddingMm, height);
    context.clip();
    switch (row.kind) {
      case 'text': {
        context.font = font(row.bold, textScales[row.size ?? 'md']);
        context.textAlign = row.align ?? 'left';
        const left =
          row.align === 'center' ? widthMm / 2 : row.align === 'right' ? right : paddingMm;
        context.translate(left, center);
        if (row.greeting && config.font === 'thermal') context.scale(1, 1.8);
        context.fillText(row.text, 0, 0);
        break;
      }
      case 'pair':
        context.font = font(row.bold);
        context.fillText(row.label, paddingMm, center);
        if (row.mode === 'split') {
          context.textAlign = 'right';
          context.fillText(row.value, right, center);
        } else {
          context.fillText(`: ${row.value}`, paddingMm + labelWidthMm, center);
        }
        break;
      case 'field': {
        context.font = font(false, 1, 'condensed');
        context.fillText(row.label, paddingMm, center + 0.4);
        const left = paddingMm + context.measureText(row.label).width + 2;
        context.font = font(false, 1.15);
        context.fillText(row.value, left, center);
        context.setLineDash([0.2, 0.3]);
        rule(left, top + height - 0.9);
        break;
      }
      case 'rule':
        if (row.style === 'dash') context.setLineDash([0.6, 0.6]);
        if (row.style === 'double') rule(paddingMm, center - 0.35);
        rule(paddingMm, row.style === 'double' ? center + 0.35 : center);
        break;
      case 'logo': {
        const scale = Math.min((height * 0.92) / logo.height, (right - paddingMm) / logo.width);
        const width = logo.width * scale;
        const size = logo.height * scale;
        context.drawImage(logo, (widthMm - width) / 2, center - size / 2, width, size);
        break;
      }
    }
    context.restore();
    top += height;
  }
  context.restore();
}
