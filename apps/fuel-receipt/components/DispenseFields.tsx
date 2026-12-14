'use client';

import { calculateDispense } from '@fuel/lib/fuel-receipt/calculate-dispense';
import type { FormValues } from '@fuel/lib/fuel-receipt/form-schema';
import { formatFixed } from '@fuel/lib/fuel-receipt/format-fixed';
import { parseNumber } from '@fuel/lib/fuel-receipt/parse-number';
import { Select } from '@repo/ui/Select';
import { useFormContext, useWatch } from 'react-hook-form';
import { TextField } from './TextField';

type DispenseFieldsProps = {
  onProductChange: (product: FormValues['product']) => void;
};

export function DispenseFields({ onProductChange }: DispenseFieldsProps) {
  const { register, control } = useFormContext<FormValues>();
  const [presetType, rate, amount, volume, showTotalizers] = useWatch({
    control,
    name: ['presetType', 'rate', 'amount', 'volume', 'showTotalizers'],
  });
  const result = calculateDispense({
    presetType,
    rate: parseNumber(rate),
    amount: parseNumber(amount),
    volume: parseNumber(volume),
  });
  const productField = register('product', {
    onChange: (event) => onProductChange(event.target.value as FormValues['product']),
  });
  const derived = presetType === 'amount' ? result.volume : result.amount;

  return (
    <fieldset className="form-section">
      <legend>Dispense</legend>
      <div className="field-grid">
        <div className="field-stack">
          <label className="field-label" htmlFor="field-receiptNoLabel">
            Number label
          </label>
          <Select id="field-receiptNoLabel" {...register('receiptNoLabel')}>
            <option>Receipt No.</option>
            <option>Inv. No.</option>
          </Select>
        </div>
        <TextField name="receiptNo" label="Number" placeholder="K4521" required />
        <TextField name="fipNo" label="FIP No." placeholder="02" inputMode="numeric" />
        <TextField name="nozzleNo" label="Nozzle No." placeholder="04" inputMode="numeric" />
      </div>
      <div className="field-grid">
        <fieldset className="choice-group">
          <legend className="field-label">Product</legend>
          <label className="choice">
            <input type="radio" value="petrol" {...productField} />
            Petrol
          </label>
          <label className="choice">
            <input type="radio" value="diesel" {...productField} />
            Diesel
          </label>
        </fieldset>
        <TextField
          name="productName"
          label="Display name (optional)"
          placeholder="XP95, Speed, Power"
        />
        <TextField name="density" label="Density (kg/m³)" placeholder="745.3" inputMode="decimal" />
        <TextField
          name="rate"
          label="Rate (Rs per litre)"
          placeholder="98.25"
          inputMode="decimal"
          required
        />
      </div>
      <div className="field-grid">
        <fieldset className="choice-group">
          <legend className="field-label">Preset Type</legend>
          <label className="choice">
            <input type="radio" value="amount" {...register('presetType')} />
            Amount
          </label>
          <label className="choice">
            <input type="radio" value="volume" {...register('presetType')} />
            Volume
          </label>
        </fieldset>
        {presetType === 'amount' ? (
          <TextField
            name="amount"
            label="Amount (Rs)"
            placeholder="500"
            inputMode="decimal"
            required
          />
        ) : (
          <TextField
            name="volume"
            label="Volume (litres)"
            placeholder="5.09"
            inputMode="decimal"
            required
          />
        )}
      </div>
      <p className="calculated" aria-live="polite">
        {presetType === 'amount' ? 'Volume' : 'Amount'} (calculated):{' '}
        <output className="calculated__value">
          {derived === null
            ? '—'
            : `${formatFixed(derived)}${presetType === 'amount' ? ' L' : ' Rs'}`}
        </output>
      </p>
      <label className="toggle-row">
        <input type="checkbox" {...register('showTotalizers')} />
        Show totalizers (Atot, Vtot)
      </label>
      {showTotalizers && (
        <div className="field-grid">
          <TextField name="atot" label="Atot" placeholder="1234567.89" inputMode="decimal" />
          <TextField name="vtot" label="Vtot" placeholder="12345.67" inputMode="decimal" />
        </div>
      )}
    </fieldset>
  );
}
