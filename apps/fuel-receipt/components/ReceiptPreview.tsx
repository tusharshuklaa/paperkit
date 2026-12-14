'use client';

import type { FormValues } from '@fuel/lib/fuel-receipt/form-schema';
import { layoutReceipt } from '@fuel/lib/fuel-receipt/layout-receipt';
import { receiptDataFromForm } from '@fuel/lib/fuel-receipt/receipt-data';
import { renderEffectLayer } from '@fuel/lib/fuel-receipt/render-effect-layer';
import { Button } from '@repo/ui/Button';
import { Minus, Plus } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ReceiptPaper } from './ReceiptPaper';

const ZOOMS = [0.75, 1, 1.25, 1.5, 2] as const;

type ReceiptPreviewProps = {
  values: FormValues;
};

export function ReceiptPreview({ values }: ReceiptPreviewProps) {
  const [zoomIndex, setZoomIndex] = useState(1);
  const data = useMemo(() => receiptDataFromForm(values), [values]);
  const layout = useMemo(() => layoutReceipt(data), [data]);
  const [layer, setLayer] = useState<{ layout: typeof layout; src: string }>();
  useEffect(() => {
    if (!layout.effects.length) return;
    let current = true;
    renderEffectLayer(layout, data).then(
      (src) => {
        if (current && src) setLayer({ layout, src });
      },
      () => {
        if (current) setLayer(undefined);
      },
    );
    return () => {
      current = false;
    };
  }, [layout, data]);
  const effectsSrc = layer?.layout === layout ? layer.src : null;
  const zoom = ZOOMS[zoomIndex] ?? 1;

  return (
    <div className="receipt-preview">
      {/* Browser print takes its page size from the receipt, so a roll prints at the roll's width. */}
      <style>{`@page { size: ${layout.widthMm}mm ${layout.heightMm}mm; margin: 0; }`}</style>
      <div className="zoom-controls">
        <h2 id="preview-title">Receipt preview</h2>
        <Button
          aria-label="Zoom out"
          disabled={zoomIndex === 0}
          type="button"
          variant="outline"
          onClick={() => setZoomIndex(zoomIndex - 1)}
        >
          <Minus aria-hidden="true" />
        </Button>
        <output aria-live="polite" className="zoom-level">
          {Math.round(zoom * 100)}%
        </output>
        <Button
          aria-label="Zoom in"
          disabled={zoomIndex === ZOOMS.length - 1}
          type="button"
          variant="outline"
          onClick={() => setZoomIndex(zoomIndex + 1)}
        >
          <Plus aria-hidden="true" />
        </Button>
      </div>
      <div className="receipt-stage">
        <div className="receipt-print-area" style={{ zoom }}>
          <ReceiptPaper data={data} layout={layout} effectsSrc={effectsSrc} />
        </div>
      </div>
    </div>
  );
}
