import { useEffect } from 'react'
import type { LegalTopic } from '../../lib/actions'

interface LegalModalProps {
  topic: LegalTopic | null
  onClose: () => void
}

const LEGAL_CONTENT: Record<LegalTopic, { title: string; paragraphs: string[] }> = {
  'aviso-legal': {
    title: 'Aviso Legal & Privacidad',
    paragraphs: [
      'La Asociación Feminista Amalia Carvia es una entidad sin ánimo de lucro inscrita en el Registro de Asociaciones de Andalucía, con sede comunitaria en la ciudad de Cádiz.',
      'Todos los datos facilitados mediante nuestros formularios de contacto o alta de socias se custodian con cifrado seguro y nunca se ceden a terceros ni se utilizan con fines comerciales.',
    ],
  },
  privacidad: {
    title: 'Política de Protección de Datos (RGPD)',
    paragraphs: [
      'Tratamos tu información exclusivamente para gestionar la comunicación contigo, el censo asociativo interno o las convocatorias a asambleas y talleres si así lo autorizas.',
      'Puedes ejercer tus derechos de acceso, rectificación, supresión o pausa de cuota escribiendo a acogida@amaliacarvia.org.',
    ],
  },
  cookies: {
    title: 'Uso de Cookies y Almacenamiento Local',
    paragraphs: [
      'Esta plataforma no utiliza cookies publicitarias ni rastreadores de terceros. Únicamente empleamos almacenamiento local en tu navegador para recordar los artículos que guardes en tu lista de lectura.',
    ],
  },
  accesibilidad: {
    title: 'Compromiso de Accesibilidad',
    paragraphs: [
      'Trabajamos para cumplir las pautas WCAG AA en contraste cromático, navegación por teclado, estructura semántica y respeto por la preferencia de movimiento reducido del sistema.',
      'Si detectas alguna barrera de accesibilidad o necesitas materiales en lectura fácil o formato alternativo, escríbenos desde la sección de Contacto.',
    ],
  },
}

export function LegalModal({ topic, onClose }: LegalModalProps) {
  useEffect(() => {
    if (!topic) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [topic, onClose])

  if (!topic) return null

  const content = LEGAL_CONTENT[topic]

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: clic en el fondo para cerrar; con teclado se cierra con Escape
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="bg-surface-container-lowest rounded-2xl max-w-md w-full p-6 shadow-2xl border border-outline-variant/30 space-y-4">
        <div className="flex items-center justify-between">
          <h3 id="legal-modal-title" className="text-[18px] font-bold text-primary">
            {content.title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-primary cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>
        <div className="space-y-3 text-[14px] leading-relaxed text-on-surface-variant">
          {content.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-primary text-on-primary text-[14px] font-semibold hover:bg-primary-container transition-colors cursor-pointer"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  )
}
