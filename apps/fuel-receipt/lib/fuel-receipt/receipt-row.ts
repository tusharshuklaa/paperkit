export type ReceiptRow =
  | {
      kind: 'text';
      text: string;
      greeting?: boolean;
      align?: 'left' | 'center' | 'right';
      bold?: boolean;
      size?: 'md' | 'lg' | 'xl';
    }
  // colon: "Label : value" with aligned colons. split: label left, value right.
  | { kind: 'pair'; label: string; value: string; mode: 'colon' | 'split'; bold?: boolean }
  // Pre-printed label with a handwritten value on a ruled line (Template 5).
  | { kind: 'field'; label: string; value: string }
  | { kind: 'rule'; style: 'dash' | 'solid' | 'double' }
  | { kind: 'logo' }
  | { kind: 'space' };
