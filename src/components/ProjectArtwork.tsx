import { useState } from 'react';
import { Layers } from 'lucide-react';

interface ProjectArtworkProps {
  src: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
}

export function ProjectArtwork({ src, alt, fallbackTitle, className = '' }: ProjectArtworkProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`w-full h-full bg-gradient-to-br from-slate-100 via-slate-50 to-blue-50/60 flex flex-col items-center justify-center gap-3 p-8 text-center ${className}`}
      >
        <Layers className="w-7 h-7 text-blue-600/70" aria-hidden="true" />
        <span className="font-display text-sm font-semibold text-slate-700">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
}
