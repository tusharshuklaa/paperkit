'use client';

import type { FormValues } from '@fuel/lib/fuel-receipt/form-schema';
import { Button } from '@repo/ui/Button';
import { Select } from '@repo/ui/Select';
import { Shuffle } from 'lucide-react';
import { useFormContext, useWatch } from 'react-hook-form';

const effects = [
  ['fold', 'Fold lines'],
  ['crumple', 'Wrinkled'],
  ['fade', 'Thermal fade'],
  ['streak', 'Ink streak'],
  ['smudge', 'Smudge'],
] as const;

export function EffectsControls() {
  const { control, getValues, register, setValue } = useFormContext<FormValues>();
  const settings = useWatch({ control, name: 'effects' });
  const selected = effects.filter(([name]) => settings[name].on);

  function shuffle(name: keyof FormValues['effects']) {
    const seed = getValues(`effects.${name}.seed`) ?? getValues('effectSeed');
    setValue(`effects.${name}.seed`, (seed + 1) >>> 0, { shouldDirty: true });
  }

  return (
    <>
      <p className="field-hint">Shown in the preview and the PDF. Left out of browser print.</p>
      <div className="effects-grid">
        {effects.map(([name, label]) => (
          <div
            className="effect-row"
            key={name}
            style={{ gridTemplateColumns: 'minmax(0, 1fr) 112px 44px' }}
          >
            <label className="toggle-row">
              <input type="checkbox" {...register(`effects.${name}.on`)} />
              {label}
            </label>
            <Select aria-label={`${label} intensity`} {...register(`effects.${name}.intensity`)}>
              <option value="light">Light</option>
              <option value="medium">Medium</option>
              <option value="heavy">Heavy</option>
            </Select>
            <Button
              type="button"
              variant="outline"
              aria-label={`Randomize ${label}`}
              title={`Randomize ${label}`}
              disabled={!settings[name].on}
              onClick={() => shuffle(name)}
              style={{ padding: 0 }}
            >
              <Shuffle aria-hidden="true" size={16} />
            </Button>
          </div>
        ))}
      </div>
      <Button
        type="button"
        variant="outline"
        disabled={!selected.length}
        onClick={() => {
          for (const [name] of selected) shuffle(name);
        }}
      >
        <Shuffle aria-hidden="true" size={16} /> Shuffle selected
      </Button>
    </>
  );
}
