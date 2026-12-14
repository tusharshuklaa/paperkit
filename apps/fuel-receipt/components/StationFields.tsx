'use client';

import type { FormValues } from '@fuel/lib/fuel-receipt/form-schema';
import { receiptTemplates } from '@fuel/lib/fuel-receipt/receipt-templates';
import { FieldWrapper } from '@repo/ui/FieldWrapper';
import { Input } from '@repo/ui/Input';
import { useController, useFormContext, useWatch } from 'react-hook-form';
import { CompanyField } from './CompanyField';
import { TextField } from './TextField';

export function StationFields() {
  const { control, register } = useFormContext<FormValues>();
  const [template, companyId, footer] = useWatch({
    control,
    name: ['template', 'companyId', 'footer'],
  });
  const { field: greeting, fieldState } = useController({ control, name: 'greeting' });
  const { field: templateFooter } = useController({ control, name: 'showTemplateFooter' });
  const config = receiptTemplates[template];
  const showFooter = templateFooter.value ?? companyId !== 'iocl';
  return (
    <fieldset className="form-section">
      <legend>Fuel Station</legend>
      <CompanyField />
      <FieldWrapper id="field-greeting" label="Greeting" error={fieldState.error?.message}>
        <Input
          {...greeting}
          maxLength={80}
          value={greeting.value ?? (companyId === 'iocl' ? 'Welcomes You' : config.welcome)}
        />
      </FieldWrapper>
      <label className="toggle-row">
        <input type="checkbox" {...register('duplicateCopy')} />
        Duplicate Receipt Copy
      </label>
      <TextField
        name="stationName"
        label="Station name"
        placeholder="SHREE GANESH FUELS"
        required
      />
      <TextField
        name="address"
        label="Address"
        multiline
        placeholder={'PLOT 12, RING ROAD\nLAJPAT NAGAR\nNEW DELHI 110024'}
        required
      />
      <div className="field-grid">
        <TextField name="telNo" label="Tel. No." placeholder="011-2345 6789" inputMode="tel" />
        <TextField name="fccId" label="FCC ID" placeholder="0000000001234567" />
        <TextField name="cstNo" label="CST No." placeholder="Optional" />
        <TextField name="lstNo" label="LST No." placeholder="07ABCDE1234F1Z5" />
        <TextField name="vatNo" label="VAT No." placeholder="07123456789" />
      </div>
      <TextField
        name="footer"
        label="Footer message"
        placeholder={showFooter ? config.footer : 'Optional'}
      />
      <label className="toggle-row">
        <input
          type="checkbox"
          checked={showFooter}
          onChange={templateFooter.onChange}
          disabled={!!footer.trim()}
        />
        Use template footer when blank: {config.footer}
      </label>
    </fieldset>
  );
}
