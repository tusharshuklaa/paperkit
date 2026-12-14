'use client';

import type { FormValues } from '@fuel/lib/fuel-receipt/form-schema';
import { fuelCompanies } from '@fuel/lib/fuel-receipt/fuel-companies';
import { processLogo } from '@fuel/lib/fuel-receipt/process-logo';
import { Button } from '@repo/ui/Button';
import { Select } from '@repo/ui/Select';
import { Upload } from 'lucide-react';
import { useState } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';

export function CompanyField() {
  const { register, setValue, control } = useFormContext<FormValues>();
  const [companyId, customLogo] = useWatch({ control, name: ['companyId', 'customLogo'] });
  const [error, setError] = useState('');

  const upload = async (file?: File) => {
    if (!file) return;
    setError('');
    try {
      setValue('customLogo', await processLogo(file), { shouldDirty: true, shouldValidate: true });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'That image could not be opened.');
    }
  };

  return (
    <div className="field-stack">
      <label className="field-label" htmlFor="field-companyId">
        Fuel Company
      </label>
      <Select id="field-companyId" {...register('companyId')}>
        {Object.entries(fuelCompanies).map(([id, company]) => (
          <option key={id} value={id}>
            {company.name}
          </option>
        ))}
      </Select>
      {companyId === 'other' && (
        <div className="logo-upload">
          <label className="pk-button pk-button--outline upload-button">
            <Upload aria-hidden="true" />
            {customLogo ? 'Replace logo' : 'Upload logo'}
            <input
              accept="image/png,image/jpeg,image/webp"
              aria-label="Upload company logo"
              onChange={(event) => {
                void upload(event.target.files?.[0]);
                event.target.value = '';
              }}
              type="file"
            />
          </label>
          {customLogo && <img alt="Uploaded logo" className="logo-thumbnail" src={customLogo} />}
          {customLogo && (
            <Button
              type="button"
              variant="outline"
              onClick={() => setValue('customLogo', '', { shouldDirty: true })}
            >
              Remove
            </Button>
          )}
        </div>
      )}
      <div aria-live="polite" className="field-error">
        {error}
      </div>
    </div>
  );
}
