import { useEffect, useState } from 'react'
import type { OfficialDocument } from '../../data/content'

interface DocumentPreviewModalProps {
  doc: OfficialDocument | null
  onClose: () => void
}

export function DocumentPreviewModal({ doc, onClose }: DocumentPreviewModalProps) {
  const [downloaded, setDownloaded] = useState(false)

  useEffect(() => {
    setDownloaded(false)
    if (!doc) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [doc, onClose])

  if (!doc) return null

  const handleDownload = () => {
    const content = [
      `ASOCIACIÓN FEMINISTA AMALIA CARVIA`,
      `==================================================`,
      `Documento: ${doc.title}`,
      `Referencia: ${doc.footerMeta}`,
      ``,
      doc.description,
      ``,
      ...doc.pages.flatMap((p, idx) => [`--- Sección ${idx + 1}: ${p.heading} ---`, p.body, ``]),
    ].join('\n')

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = doc.fileName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    setDownloaded(true)
  }

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: clic en el fondo para cerrar; con teclado se cierra con Escape
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="doc-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="w-full max-w-lg rounded-2xl bg-surface-container-lowest flex flex-col shadow-2xl overflow-hidden max-h-[88vh] border border-outline-variant/30">
        <div className="flex items-center justify-between px-5 py-3.5 bg-surface-container border-b border-outline-variant/30">
          <div className="flex items-center gap-2 overflow-hidden mr-2">
            <span className="material-symbols-outlined text-primary text-[20px] shrink-0">
              picture_as_pdf
            </span>
            <span id="doc-modal-title" className="text-[14px] font-bold text-on-surface truncate">
              {doc.title}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar visor"
            className="w-8 h-8 rounded-full flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-surface-container-high transition-colors shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div className="p-5 flex flex-col gap-4 overflow-y-auto bg-surface flex-1">
          <div className="flex items-center justify-between pb-2 border-b border-outline-variant/30 text-[12px]">
            <span className="font-bold text-primary">{doc.sizeTag}</span>
            <span className="text-on-surface-variant">{doc.footerMeta}</span>
          </div>

          <p className="text-[14px] text-on-surface-variant leading-relaxed">{doc.description}</p>

          <div className="space-y-3">
            {doc.pages.map((section) => (
              <div
                key={section.heading}
                className="p-4 rounded-xl bg-surface-container-lowest border border-outline-variant/30 space-y-1.5 shadow-xs"
              >
                <h4 className="text-[15px] font-bold text-primary">{section.heading}</h4>
                <p className="text-[13px] text-on-surface-variant leading-relaxed">
                  {section.body}
                </p>
              </div>
            ))}
          </div>

          {downloaded && (
            <div className="p-3 rounded-lg bg-primary-fixed/60 text-on-primary-fixed text-[13px] font-semibold flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]">check_circle</span>
              <span>Documento descargado correctamente en tu dispositivo.</span>
            </div>
          )}
        </div>

        <div className="p-4 bg-surface-container-lowest border-t border-outline-variant/30 flex items-center gap-3">
          <button
            type="button"
            onClick={handleDownload}
            className="flex-1 h-11 rounded-lg bg-primary text-on-primary text-[14px] font-bold flex items-center justify-center gap-2 shadow-sm hover:bg-primary-container transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">download</span>
            <span>Descargar Documento</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="h-11 px-4 rounded-lg bg-surface-container text-on-surface text-[14px] font-semibold hover:bg-surface-container-high transition-colors cursor-pointer"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  )
}
