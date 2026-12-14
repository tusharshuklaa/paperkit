'use client';

import type { FormValues } from '@fuel/lib/fuel-receipt/form-schema';
import { FieldWrapper } from '@repo/ui/FieldWrapper';
import { Input } from '@repo/ui/Input';
import type { HTMLInputTypeAttribute } from 'react';
import { useFormContext } from 'react-hook-form';

type StringField = {
  [K in keyof FormValues]: FormValues[K] extends string ? K : never;
}[keyof FormValues];

type TextFieldProps = {
  name: StringField;
  label: string;
  placeholder?: string;
  hint?: string;
  type?: HTMLInputTypeAttribute;
  inputMode?: 'text' | 'numeric' | 'decimal' | 'tel';
  autoCapitalize?: 'characters' | 'off';
  required?: boolean;
  multiline?: boolean;
};

export function TextField({
  name,
  label,
  placeholder,
  hint,
  type = 'text',
  inputMode,
  autoCapitalize,
  required,
  multiline,
}: TextFieldProps) {
  const {
    register,
    formState: { errors },
  } = useFormContext<FormValues>();
  const message = errors[name]?.message?.toString();
  const props = {
    ...register(name),
    autoCapitalize,
    autoComplete: 'off',
    inputMode,
    placeholder,
    required,
    spellCheck: false,
  };
  return (
    <FieldWrapper id={`field-${name}`} label={label} helper={hint} error={message}>
      {multiline ? (
        <textarea
          {...props}
          className="pk-input"
          rows={3}
          style={{ height: 'auto', resize: 'vertical' }}
        />
      ) : (
        <Input {...props} type={type} />
      )}
    </FieldWrapper>
  );
}
