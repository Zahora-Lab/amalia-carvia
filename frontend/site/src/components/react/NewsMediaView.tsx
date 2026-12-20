import type { NewsMedia } from '../../data/content'
import { SafeImage } from './SafeImage'

interface NewsMediaViewProps {
  media: NewsMedia
  className?: string
}

/** Imagen o vídeo de una noticia, ajustado al contenedor. */
export function NewsMediaView({ media, className = '' }: NewsMediaViewProps) {
  if (media.type === 'video') {
    return (
      // biome-ignore lint/a11y/useMediaCaption: los vídeos de noticias aún no tienen subtítulos
      <video
        src={media.src}
        poster={media.poster}
        aria-label={media.alt}
        controls
        playsInline
        preload="metadata"
        // Los controles del vídeo no deben abrir la noticia
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.stopPropagation()}
        className={`w-full h-full object-cover bg-black ${className}`}
      />
    )
  }
  return (
    <SafeImage
      src={media.src}
      alt={media.alt}
      fallbackTitle={media.alt}
      className={`w-full h-full object-cover ${className}`}
    />
  )
}
