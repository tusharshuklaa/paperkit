import type { ReactNode } from 'react';

type ReceiptTabsProps = {
  active: string;
  onChange: (name: string) => void;
  panels: Record<string, ReactNode>;
};

export function ReceiptTabs({ active, onChange, panels }: ReceiptTabsProps) {
  const names = Object.keys(panels);
  return (
    <div className="receipt-settings">
      <div role="tablist" aria-label="Receipt sections">
        {names.map((name, index) => (
          <button
            key={name}
            type="button"
            role="tab"
            id={`fuel-tab-${name}`}
            aria-controls={`fuel-panel-${name}`}
            aria-selected={active === name}
            tabIndex={active === name ? 0 : -1}
            onClick={() => onChange(name)}
            onKeyDown={(event) => {
              const destinations: Record<string, string | undefined> = {
                ArrowLeft: names.at(index - 1),
                ArrowRight: names[(index + 1) % names.length],
                Home: names[0],
                End: names.at(-1),
              };
              const next = destinations[event.key];
              if (!next) return;
              event.preventDefault();
              onChange(next);
              document.getElementById(`fuel-tab-${next}`)?.focus();
            }}
          >
            {name}
          </button>
        ))}
      </div>
      {names.map((name) => (
        <div
          key={name}
          role="tabpanel"
          id={`fuel-panel-${name}`}
          aria-labelledby={`fuel-tab-${name}`}
          data-tab={name}
          hidden={active !== name}
        >
          {panels[name]}
        </div>
      ))}
    </div>
  );
}
