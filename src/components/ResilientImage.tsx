import { useState } from "react";

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function ResilientImage({
  src,
  alt,
  className = "",
  fallbackTitle,
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-gutter-sm bg-gradient-to-br from-green-tint via-surface-container to-coral-tint p-gutter-lg text-center ${className}`}
      >
        <span
          className="material-symbols-outlined text-headline-lg text-primary/70"
          aria-hidden="true"
        >
          devices
        </span>
        {fallbackTitle ? (
          <span className="font-headline text-title-lg text-primary">
            {fallbackTitle}
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
