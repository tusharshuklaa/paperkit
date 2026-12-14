type DispenseInput = {
  presetType: 'amount' | 'volume';
  rate: number | null;
  amount: number | null;
  volume: number | null;
};

type Dispense = { amount: number | null; volume: number | null };

const round2 = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;

const positive = (value: number | null): value is number =>
  value !== null && Number.isFinite(value) && value > 0;

const finiteOrNull = (value: number) => (Number.isFinite(value) ? round2(value) : null);

export function calculateDispense({ presetType, rate, amount, volume }: DispenseInput): Dispense {
  if (presetType === 'amount') {
    if (!positive(amount)) return { amount: null, volume: null };
    return {
      amount: finiteOrNull(amount),
      volume: positive(rate) ? finiteOrNull(amount / rate) : null,
    };
  }
  if (!positive(volume)) return { amount: null, volume: null };
  return {
    amount: positive(rate) ? finiteOrNull(volume * rate) : null,
    volume: finiteOrNull(volume),
  };
}
