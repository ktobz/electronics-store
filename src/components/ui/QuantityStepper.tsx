import { Minus, Plus } from 'lucide-react';

interface QuantityStepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  size?: 'sm' | 'md';
}

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  size = 'md',
}: QuantityStepperProps) {
  const dims = size === 'sm' ? 'h-8 w-8' : 'h-10 w-10';
  const text = size === 'sm' ? 'text-sm w-8' : 'text-base w-12';

  return (
    <div className="inline-flex items-center rounded-full border border-noir-200 bg-white">
      <button
        type="button"
        aria-label="Decrease quantity"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        className={`${dims} flex items-center justify-center rounded-l-full text-noir-700 transition hover:bg-mist-100 disabled:opacity-30`}
      >
        <Minus size={size === 'sm' ? 14 : 16} />
      </button>
      <span className={`${text} text-center font-semibold text-noir-900`}>{value}</span>
      <button
        type="button"
        aria-label="Increase quantity"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        className={`${dims} flex items-center justify-center rounded-r-full text-noir-700 transition hover:bg-mist-100 disabled:opacity-30`}
      >
        <Plus size={size === 'sm' ? 14 : 16} />
      </button>
    </div>
  );
}
