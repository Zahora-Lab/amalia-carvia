import { useEffect } from 'react'
import type { NewsItem } from '../../data/content'

interface NewsReaderModalProps {
  article: NewsItem | null
  isBookmarked: boolean
  onToggleBookmark: (id: string) => void
  onClose: () => void
}

export function NewsReaderModal({
  article,
  isBookmarked,
  onToggleBookmark,
  onClose,
}: NewsReaderModalProps) {
  useEffect(() => {
    if (!article) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [article, onClose])

  if (!article) return null

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: clic en el fondo para cerrar; con teclado se cierra con Escape
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="news-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="bg-surface-container-lowest text-on-surface rounded-2xl max-w-xl w-full max-h-[88vh] overflow-hidden shadow-2xl border border-outline-variant/30 flex flex-col">
        <div className="px-6 py-4 bg-surface-container-low border-b border-outline-variant/30 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-[12px] font-semibold text-on-surface-variant">
            <span className="text-primary font-bold">{article.category}</span>
            <span aria-hidden="true">·</span>
            <span>{article.date}</span>
            <span aria-hidden="true">·</span>
            <span>{article.readTime}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleBookmark(article.id)}
              aria-label={isBookmarked ? 'Quitar de guardados' : 'Guardar crónica'}
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                isBookmarked
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container text-on-surface-variant hover:text-primary'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">
                {isBookmarked ? 'bookmark' : 'bookmark_border'}
              </span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar noticia"
              className="w-9 h-9 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto space-y-4">
          <h3 id="news-modal-title" className="text-[22px] leading-snug font-bold text-primary">
            {article.title}
          </h3>
          <p className="text-[13px] font-semibold text-on-surface-variant">Por {article.author}</p>
          <div className="space-y-3 text-[15px] leading-relaxed text-on-surface-variant">
            {article.fullText.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>

        <div className="px-6 py-4 bg-surface-container-low border-t border-outline-variant/30 flex items-center justify-between">
          <span className="text-[12px] text-on-surface-variant">
            {isBookmarked
              ? 'Guardado en tus lecturas locales'
              : 'Archivo de Crónicas Amalia Carvia'}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-primary text-on-primary font-semibold text-[14px] hover:bg-primary-container transition-colors cursor-pointer"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  )
}
