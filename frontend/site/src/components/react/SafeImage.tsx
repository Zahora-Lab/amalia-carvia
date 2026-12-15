import { useState } from 'react'

interface SafeImageProps {
  src: string
  alt: string
  className?: string
  fallbackTitle?: string
  fallbackIcon?: string
}

export function SafeImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle = 'Asociación Feminista Amalia Carvia',
  fallbackIcon = 'diversity_3',
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false)

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-primary-fixed via-surface-container to-secondary-fixed/50 text-primary p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <span className="material-symbols-outlined text-[40px] mb-2 text-primary/70">
          {fallbackIcon}
        </span>
        <span className="text-sm font-bold text-primary/90 max-w-xs leading-snug">
          {fallbackTitle}
        </span>
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  )
}
