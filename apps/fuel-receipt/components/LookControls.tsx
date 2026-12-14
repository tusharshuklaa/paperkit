'use client';

import type { FormValues } from '@fuel/lib/fuel-receipt/form-schema';
import { paperSizes } from '@fuel/lib/fuel-receipt/paper-sizes';
import { paperStyles } from '@fuel/lib/fuel-receipt/paper-styles';
import { type TemplateId, receiptTemplates } from '@fuel/lib/fuel-receipt/receipt-templates';
import { FieldWrapper } from '@repo/ui/FieldWrapper';
import { Input } from '@repo/ui/Input';
import { Select } from '@repo/ui/Select';
import { useController, useFormContext, useWatch } from 'react-hook-form';

export function LookControls() {
  const {
    register,
    setValue,
    getValues,
    control,
    formState: { errors },
  } = useFormContext<FormValues>();
  const [template, paperSize, companyId] = useWatch({
    control,
    name: ['template', 'paperSize', 'companyId'],
  });
  const { field: separators } = useController({ control, name: 'showSeparators' });
  const config = receiptTemplates[template];

  // A template brings its own paper style, and its default size when the current one does not fit it.
  const chooseTemplate = (id: TemplateId) => {
    const next = receiptTemplates[id];
    setValue('paperStyle', next.defaultStyle, { shouldDirty: true });
    if (!next.papers.includes(getValues('paperSize')))
      setValue('paperSize', next.defaultPaper, { shouldDirty: true });
  };

  const templateField = register('template', {
    onChange: (event) => chooseTemplate(event.target.value as TemplateId),
  });

  return (
    <div className="look-controls">
      <fieldset className="preview-template">
        <legend className="field-label">Receipt Template</legend>
        <div className="template-options">
          {(Object.keys(receiptTemplates) as TemplateId[]).map((id) => (
            <label className="template-option" key={id}>
              <input type="radio" value={id} {...templateField} />
              <span className="template-option__copy">
                <strong>{receiptTemplates[id].name}</strong>
                <small>
                  {id === '1' && companyId === 'iocl'
                    ? 'Thermal mono, tall greeting'
                    : receiptTemplates[id].detail}
                </small>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="field-grid">
        <div className="field-stack">
          <label className="field-label" htmlFor="field-paperSize">
            Paper Size
          </label>
          <Select id="field-paperSize" value={paperSize} {...register('paperSize')}>
            {config.papers.map((id) => (
              <option key={id} value={id}>
                {paperSizes[id].label}
              </option>
            ))}
          </Select>
        </div>
        <div className="field-stack">
          <label className="field-label" htmlFor="field-paperStyle">
            Paper Style
          </label>
          <Select id="field-paperStyle" {...register('paperStyle')}>
            {Object.entries(paperStyles).map(([id, style]) => (
              <option key={id} value={id}>
                {style.label}
              </option>
            ))}
          </Select>
        </div>
        {(['extraTopMm', 'extraBottomMm'] as const).map((name) => (
          <FieldWrapper
            key={name}
            id={`field-${name}`}
            label={name === 'extraTopMm' ? 'Extra top (mm)' : 'Extra bottom (mm)'}
            error={errors[name]?.message}
          >
            <Input
              type="number"
              min={0}
              max={100}
              step={1}
              {...register(name, { setValueAs: Number })}
            />
          </FieldWrapper>
        ))}
      </div>
      {template !== '5' && (
        <label className="toggle-row">
          <input
            type="checkbox"
            checked={separators.value ?? companyId !== 'iocl'}
            onChange={separators.onChange}
          />
          Dashed separators
        </label>
      )}
    </div>
  );
}
