import { useState } from 'react';
import { ImageOff } from 'lucide-react';

interface SmartImageProps {
  src?: string;
  alt: string;
  className?: string;
  imgClassName?: string;
}

/**
 * Image that always renders cleanly: if the remote image fails to load,
 * it falls back to a branded neutral placeholder — never a broken-image icon.
 */
export function SmartImage({ src, alt, className = '', imgClassName = '' }: SmartImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-mist-200 via-mist-100 to-gold-50 text-noir-300 ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="flex flex-col items-center gap-2">
          <ImageOff className="h-7 w-7" strokeWidth={1.5} />
          <span className="text-[10px] font-medium uppercase tracking-[0.2em]">
            Lecman
          </span>
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={`${className} ${imgClassName}`}
      onError={() => setFailed(true)}
    />
  );
}
