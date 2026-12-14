import { Star } from 'lucide-react';

interface RatingProps {
  value: number;
  reviews?: number;
  size?: number;
  showValue?: boolean;
}

export function Rating({ value, reviews, size = 14, showValue = true }: RatingProps) {
  const rounded = Math.round(value * 2) / 2;

  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((i) => {
          const filled = i <= rounded;
          const half = !filled && i - 0.5 === rounded;
          return (
            <span key={i} className="relative" style={{ width: size, height: size }}>
              <Star
                className="absolute inset-0 text-noir-200"
                style={{ width: size, height: size }}
                strokeWidth={1.5}
                fill="currentColor"
              />
              {(filled || half) && (
                <span
                  className="absolute inset-0 overflow-hidden"
                  style={{ width: half ? size / 2 : size }}
                >
                  <Star
                    className="text-gold-500"
                    style={{ width: size, height: size }}
                    strokeWidth={1.5}
                    fill="currentColor"
                  />
                </span>
              )}
            </span>
          );
        })}
      </div>
      {showValue && (
        <span className="text-xs font-medium text-noir-600">
          {value.toFixed(1)}
          {typeof reviews === 'number' && (
            <span className="text-noir-400"> ({reviews.toLocaleString()})</span>
          )}
        </span>
      )}
    </div>
  );
}
