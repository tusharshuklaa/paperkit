'use client';

import type { FormValues } from '@fuel/lib/fuel-receipt/form-schema';
import { Select } from '@repo/ui/Select';
import { useFormContext } from 'react-hook-form';
import { TextField } from './TextField';

export function CustomerAndTimeFields() {
  const { register } = useFormContext<FormValues>();
  return (
    <>
      <details open>
        <summary>Customer</summary>
        <div className="field-grid">
          <TextField
            name="vehicleNo"
            label="Vehicle No."
            placeholder="DL 3C AB 1234"
            autoCapitalize="characters"
          />
          <TextField name="mobileNo" label="Mobile No." placeholder="98765 43210" inputMode="tel" />
        </div>
      </details>
      <details open>
        <summary>Time</summary>
        <div className="form-section">
          <div className="field-grid">
            <TextField name="date" label="Date" type="date" required />
            <TextField name="time" label="Time" type="time" required />
          </div>
          <TextField
            name="printedOn"
            label="Printed on (optional)"
            type="datetime-local"
            hint="Left empty, it prints one minute after the transaction."
          />
        </div>
      </details>
      <details open>
        <summary>Operations</summary>
        <div className="field-grid">
          <TextField name="attendantId" label="Attendant ID" placeholder="ATT-07" />
          <div className="field-stack">
            <label className="field-label" htmlFor="field-paymentMode">
              Payment
            </label>
            <Select id="field-paymentMode" {...register('paymentMode')}>
              <option value="cash">Cash</option>
              <option value="card">Card</option>
              <option value="upi">UPI</option>
            </Select>
          </div>
          <TextField name="fccDate" label="FCC Date" placeholder="Not Available" />
          <TextField name="fccTime" label="FCC Time" placeholder="Not Available" />
        </div>
      </details>
    </>
  );
}
