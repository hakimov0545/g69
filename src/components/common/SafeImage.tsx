import React, { useEffect, useState } from 'react';
import { Gamepad2 } from 'lucide-react';

interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackTitle?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  fallbackTitle,
  className = '',
  ...rest
}) => {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setFailed(false);
    setLoaded(false);
  }, [src]);

  const hasPositioning = /\b(absolute|fixed|sticky|static)\b/.test(className);
  const positionClass = hasPositioning ? '' : 'relative';

  if (!src || failed) {
    return (
      <div
        className={`${positionClass} flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#16122b] via-[#10162b] to-[#0a0c16] text-slate-300 ${className}`}
      >
        <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-violet-600/20 blur-2xl" />
        <div className="absolute -bottom-8 -left-8 h-28 w-28 rounded-full bg-sky-500/20 blur-2xl" />
        <Gamepad2 className="mb-2 h-8 w-8 text-violet-400/80" />
        <span className="max-w-[80%] truncate px-3 text-center font-display text-xs font-semibold uppercase tracking-wider text-slate-300/80">
          {fallbackTitle || alt || 'GameVerse'}
        </span>
      </div>
    );
  }

  return (
    <div className={`${positionClass} overflow-hidden bg-[#101320] ${className}`}>
      {!loaded && (
        <div className="absolute inset-0 animate-pulse bg-gradient-to-r from-[#121523] via-[#1a1f35] to-[#121523]" />
      )}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={`h-full w-full object-cover transition-opacity duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
        {...rest}
      />
    </div>
  );
};
