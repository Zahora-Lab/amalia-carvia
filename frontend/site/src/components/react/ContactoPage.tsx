import type React from 'react'
import { useEffect, useState } from 'react'

export function ContactoPage() {
  const [name, setName] = useState('')
  const [contact, setContact] = useState('')
  const [reason, setReason] = useState('')
  const [preference, setPreference] = useState<'email' | 'whatsapp' | 'phone'>('email')
  const [message, setMessage] = useState('')
  const [consent, setConsent] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  useEffect(() => {
    const initialReason = new URLSearchParams(window.location.search).get('motivo')
    if (initialReason) {
      setReason(initialReason)
    }
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setFormError(null)
    if (!name.trim() || !contact.trim() || !reason || !message.trim()) {
      setFormError('Por favor, completa todos los campos obligatorios antes de enviar.')
      return
    }
    if (!consent) {
      setFormError('Debes aceptar el protocolo de confidencialidad y cuidados para continuar.')
      return
    }

    setSubmitted(true)
    setName('')
    setContact('')
    setReason('')
    setMessage('')
    setConsent(false)
  }

  return (
    <div className="flex flex-col w-full">
      {/* Top Hero */}
      <section className="w-full bg-surface-container-low relative overflow-hidden py-10 md:py-16">
        <div className="absolute -top-32 right-10 w-96 h-96 rounded-full bg-primary/5 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 left-16 w-80 h-80 rounded-full bg-secondary-container/10 blur-2xl pointer-events-none" />

        <div className="max-w-[1440px] mx-auto px-4 md:px-8 lg:px-12 relative z-10">
          <div className="max-w-4xl space-y-3">
            <h1 className="text-[32px] leading-[40px] md:text-[42px] md:leading-[50px] lg:text-[48px] lg:leading-[54px] font-extrabold text-primary tracking-[-0.02em] [text-wrap:balance]">
              Te escuchamos y te acompañamos.
            </h1>
            <p className="text-[16px] md:text-[18px] text-on-surface-variant max-w-3xl leading-relaxed">
              Nuestra red comunitaria está abierta para ti. Ya sea para solicitar acompañamiento
              personal, colaborar en nuestros grupos de trabajo, compartir una inquietud o consultar
              el archivo de memoria feminista, estamos de tu lado.
            </p>
          </div>
        </div>
      </section>

      {/* Main 2-Column Content */}
      <div className="w-full max-w-[1440px] mx-auto px-4 md:px-8 lg:px-12 py-10 md:py-14 space-y-12">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          {/* Left Column (5 cols): Acogida + 016 + Redes Sociales */}
          <div className="xl:col-span-5 space-y-6">
            {/* Atención e Información */}
            <article className="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col gap-4 border border-outline-variant/25">
              <div className="flex items-center gap-2 text-primary">
                <span className="material-symbols-outlined text-[24px]">volunteer_activism</span>
                <span className="text-[11px] uppercase tracking-wider text-on-surface-variant font-bold">
                  Espacio de Acogida
                </span>
              </div>

              <div>
                <h2 className="text-[22px] text-primary font-bold">Atención e Información</h2>
                <p className="text-[14px] text-on-surface-variant mt-1 leading-relaxed">
                  Nuestro equipo de acogida atiende de forma personalizada y bajo estricta
                  confidencialidad a cada compañera que se pone en contacto.
                </p>
              </div>

              <div className="flex flex-col gap-3 pt-1">
                <a
                  href="tel:+34612345678"
                  className="flex items-center justify-between p-3.5 rounded-lg bg-surface-container hover:bg-surface-container-high transition-colors group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-on-primary shrink-0">
                      <span className="material-symbols-outlined text-[20px]">phone_in_talk</span>
                    </span>
                    <div className="flex flex-col min-w-0">
                      <span className="text-[13px] text-on-surface font-semibold">
                        Teléfono / WhatsApp
                      </span>
                      <span className="text-[14px] text-primary font-bold tabular-nums">
                        +34 612 34 56 78
                      </span>
                    </div>
                  </div>
                  <span className="material-symbols-outlined text-outline group-hover:text-primary transition-colors text-[20px]">
                    arrow_forward
                  </span>
                </a>

                <a
                  href="mailto:acogida@amaliacarvia.org"
                  className="flex items-center justify-between p-3.5 rounded-lg bg-surface-container hover:bg-surface-container-high transition-colors group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-on-primary shrink-0">
                      <span className="material-symbols-outlined text-[20px]">mail</span>
                    </span>
                    <div className="flex flex-col min-w-0">
                      <span className="text-[13px] text-on-surface font-semibold">
                        Correo Electrónico
                      </span>
                      <span className="text-[14px] text-primary font-bold truncate">
                        acogida@amaliacarvia.org
                      </span>
                    </div>
                  </div>
                  <span className="material-symbols-outlined text-outline group-hover:text-primary transition-colors text-[20px]">
                    arrow_forward
                  </span>
                </a>
              </div>

              {/* Emergency 016 Callout */}
              <aside className="p-4 rounded-lg bg-tertiary-fixed text-on-tertiary-fixed-variant flex items-start gap-3 shadow-xs mt-1">
                <span className="material-symbols-outlined text-tertiary text-[24px] shrink-0 mt-0.5">
                  crisis_alert
                </span>
                <div className="space-y-1">
                  <span className="text-[12px] font-bold text-tertiary uppercase tracking-wider block">
                    Atención Inmediata 24 Horas
                  </span>
                  <p className="text-[13px] leading-snug text-on-tertiary-fixed-variant">
                    Si te encuentras en situación de violencia machista o emergencia extrema, llama
                    de inmediato al{' '}
                    <a
                      href="tel:016"
                      className="text-tertiary font-extrabold text-[17px] underline tabular-nums"
                    >
                      016
                    </a>
                    . Teléfono gratuito, confidencial y sin rastro en tu factura telefónica.
                  </p>
                </div>
              </aside>
            </article>

            {/* Canales Comunitarios y Redes */}
            <section className="bg-surface-container-lowest p-6 rounded-xl shadow-sm space-y-4 border border-outline-variant/25">
              <div className="flex items-center justify-between">
                <h3 className="text-[18px] font-bold text-on-surface">
                  Canales Comunitarios y Redes
                </h3>
                <span className="text-[11px] text-primary uppercase font-bold">
                  Conexión Diaria
                </span>
              </div>
              <p className="text-[14px] text-on-surface-variant">
                Sigue nuestros comunicados, agenda formativa, llamamientos y publicaciones del
                archivo pedagógico.
              </p>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <a
                  href="https://twitter.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Twitter o X de Amalia Carvia"
                  className="p-3.5 rounded-lg bg-surface-container hover:bg-surface-container-high transition-colors flex items-center gap-3 group"
                >
                  <div className="w-10 h-10 rounded-full bg-surface-container-high text-primary flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <p className="text-[13px] text-on-surface font-semibold group-hover:text-primary transition-colors">
                      Twitter / X
                    </p>
                    <p className="text-[12px] text-on-surface-variant truncate">@amaliacarvia</p>
                  </div>
                </a>

                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook de Amalia Carvia"
                  className="p-3.5 rounded-lg bg-surface-container hover:bg-surface-container-high transition-colors flex items-center gap-3 group"
                >
                  <div className="w-10 h-10 rounded-full bg-surface-container-high text-primary flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <p className="text-[13px] text-on-surface font-semibold group-hover:text-primary transition-colors">
                      Facebook
                    </p>
                    <p className="text-[12px] text-on-surface-variant truncate">
                      Amalia Carvia Asoc.
                    </p>
                  </div>
                </a>

                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram de Amalia Carvia"
                  className="p-3.5 rounded-lg bg-surface-container hover:bg-surface-container-high transition-colors flex items-center gap-3 group"
                >
                  <div className="w-10 h-10 rounded-full bg-surface-container-high text-primary flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <p className="text-[13px] text-on-surface font-semibold group-hover:text-primary transition-colors">
                      Instagram
                    </p>
                    <p className="text-[12px] text-on-surface-variant truncate">@amaliacarvia</p>
                  </div>
                </a>

                <a
                  href="https://t.me"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Canal Telegram de Amalia Carvia"
                  className="p-3.5 rounded-lg bg-surface-container hover:bg-surface-container-high transition-colors flex items-center gap-3 group"
                >
                  <div className="w-10 h-10 rounded-full bg-surface-container-high text-primary flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="m20.665 3.717-17.73 6.837c-1.21.486-1.203 1.161-.222 1.462l4.552 1.42 10.532-6.645c.498-.303.953-.14.579.192l-8.533 7.701h-.002l-.313 4.674c.458 0 .66-.21.916-.457l2.199-2.138 4.574 3.379c.843.465 1.45.226 1.66-.782l2.998-14.129c.308-1.233-.473-1.792-1.21-.914z" />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <p className="text-[13px] text-on-surface font-semibold group-hover:text-primary transition-colors">
                      Telegram
                    </p>
                    <p className="text-[12px] text-on-surface-variant truncate">
                      Canal Informativo
                    </p>
                  </div>
                </a>
              </div>
            </section>
          </div>

          {/* Right Column (7 cols): Formulario Seguro */}
          <div className="xl:col-span-7">
            <div className="bg-surface-container-lowest rounded-xl p-6 md:p-8 shadow-sm flex flex-col gap-6 border border-outline-variant/25">
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] uppercase tracking-wider text-primary font-bold">
                    Formulario Seguro
                  </span>
                  <span className="text-[11px] text-on-surface-variant font-semibold flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px] text-primary">lock</span>
                    <span>Cifrado TLS</span>
                  </span>
                </div>
                <h2 className="text-[26px] md:text-[28px] font-bold text-primary">
                  Escríbenos directamente
                </h2>
                <p className="text-[14px] text-on-surface-variant leading-relaxed">
                  Tus datos solo serán leídos por las compañeras coordinadoras de guardia.
                  Responderemos a la mayor brevedad posible al canal seguro que elijas.
                </p>
              </div>

              {submitted && (
                <div
                  role="status"
                  className="p-4 rounded-xl bg-primary-fixed/50 text-on-primary-fixed flex items-start gap-3 border border-primary/20"
                >
                  <span className="material-symbols-outlined text-primary text-[24px] shrink-0">
                    task_alt
                  </span>
                  <div className="space-y-1">
                    <span className="text-[16px] font-bold text-primary block">
                      Mensaje recibido con éxito
                    </span>
                    <p className="text-[14px] text-on-surface-variant">
                      Gracias por comunicarte con nosotras. Una compañera del equipo revisará tu
                      mensaje y te contactará manteniendo los protocolos de discreción acordados.
                    </p>
                  </div>
                </div>
              )}

              {formError && (
                <div
                  role="alert"
                  className="p-3.5 rounded-lg bg-error-container text-on-error-container text-[13px] font-semibold flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-[18px]">error</span>
                  <span>{formError}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="contact-name"
                      className="text-[13px] text-on-surface font-semibold flex items-center justify-between"
                    >
                      <span>Nombre o alias</span>
                      <span className="text-[11px] text-on-surface-variant font-normal">
                        Libre elección
                      </span>
                    </label>
                    <div className="relative">
                      <span className="material-symbols-outlined absolute left-3.5 top-3 text-[20px] text-outline">
                        badge
                      </span>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="¿Cómo prefieres que te llamemos?"
                        className="w-full h-12 pl-11 pr-4 rounded-lg bg-surface-container text-on-surface text-[15px] focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary shadow-xs"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="contact-reach"
                      className="text-[13px] text-on-surface font-semibold flex items-center justify-between"
                    >
                      <span>Email o Teléfono de contacto</span>
                      <span className="text-[11px] text-primary font-semibold">*Obligatorio</span>
                    </label>
                    <div className="relative">
                      <span className="material-symbols-outlined absolute left-3.5 top-3 text-[20px] text-outline">
                        alternate_email
                      </span>
                      <input
                        id="contact-reach"
                        type="text"
                        required
                        value={contact}
                        onChange={(e) => setContact(e.target.value)}
                        placeholder="correo@ejemplo.com o móvil"
                        className="w-full h-12 pl-11 pr-4 rounded-lg bg-surface-container text-on-surface text-[15px] focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary shadow-xs"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="contact-reason"
                    className="text-[13px] text-on-surface font-semibold"
                  >
                    Motivo de tu consulta o acercamiento
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3.5 top-3 text-[20px] text-outline">
                      tune
                    </span>
                    <select
                      id="contact-reason"
                      required
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      className="w-full h-12 pl-11 pr-10 rounded-lg bg-surface-container text-on-surface text-[15px] focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary shadow-xs appearance-none cursor-pointer"
                    >
                      <option value="" disabled>
                        Selecciona una opción...
                      </option>
                      <option value="info">Solicitar información general</option>
                      <option value="apoyo-emocional">
                        Acompañamiento y escucha / Apoyo emocional
                      </option>
                      <option value="orientacion-legal">
                        Orientación laboral, legal y jurídica feminista
                      </option>
                      <option value="alta-participacion">
                        Quiero hacerme socia o voluntaria activa
                      </option>
                      <option value="archivo-cultura">
                        Consulta de archivo histórico / Actividades culturales
                      </option>
                      <option value="prensa-alianzas">
                        Prensa, alianzas y colaboraciones institucionales
                      </option>
                      <option value="otro">Otro motivo confidencial</option>
                    </select>
                    <span className="material-symbols-outlined absolute right-3 top-3 pointer-events-none text-outline text-[24px]">
                      expand_more
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <span className="text-[13px] text-on-surface font-semibold">
                    ¿Cómo prefieres que nos comuniquemos contigo?
                  </span>
                  <div className="grid grid-cols-3 gap-2.5">
                    {(
                      [
                        { id: 'email', label: 'Por Email' },
                        { id: 'whatsapp', label: 'WhatsApp' },
                        { id: 'phone', label: 'Llamada' },
                      ] as const
                    ).map((opt) => (
                      <label
                        key={opt.id}
                        className="flex items-center gap-2 p-2.5 rounded-lg bg-surface-container hover:bg-surface-container-high cursor-pointer transition-colors"
                      >
                        <input
                          type="radio"
                          name="preference"
                          value={opt.id}
                          checked={preference === opt.id}
                          onChange={() => setPreference(opt.id)}
                          className="w-4 h-4 accent-primary"
                        />
                        <span className="text-[13px] text-on-surface font-medium">{opt.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="contact-message"
                    className="text-[13px] text-on-surface font-semibold flex items-center justify-between"
                  >
                    <span>Tu mensaje</span>
                    <span className="text-[11px] text-on-surface-variant font-normal">
                      Tómate el tiempo y espacio que necesites
                    </span>
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Cuéntanos con libertad lo que consideres necesario. Estamos aquí para sostener y escuchar..."
                    className="w-full p-4 rounded-lg bg-surface-container text-on-surface text-[15px] focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary shadow-xs resize-none"
                  />
                </div>

                <label className="flex items-start gap-2.5 p-3.5 rounded-lg bg-surface-container-low cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="mt-1 w-4 h-4 rounded accent-primary shrink-0 cursor-pointer"
                  />
                  <span className="text-[13px] text-on-surface-variant leading-relaxed">
                    He leído y acepto el tratamiento confidencial de mis datos conforme al{' '}
                    <strong className="text-primary font-semibold">
                      Protocolo de Protección y Cuidados de la Asociación Amalia Carvia
                    </strong>
                    . La información enviada no será cedida bajo ningún concepto a terceros.
                  </span>
                </label>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                  <span className="text-[12px] text-on-surface-variant flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[16px] text-secondary">
                      check_circle
                    </span>
                    <span>Respuesta habitual en menos de 24–48h</span>
                  </span>

                  <button
                    type="submit"
                    className="h-12 px-7 rounded-lg bg-primary hover:bg-primary-container text-on-primary font-semibold text-[15px] inline-flex items-center justify-center gap-2 transition-all shadow-[0_4px_14px_rgba(107,45,140,0.25)] active:scale-[0.98] cursor-pointer whitespace-nowrap"
                  >
                    <span>Enviar mensaje</span>
                    <span className="material-symbols-outlined text-[20px]">send</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Closing Quote Banner */}
        <section className="w-full text-center py-8 px-6 rounded-2xl bg-surface-container-high flex flex-col items-center gap-2 border border-outline-variant/25">
          <blockquote className="text-[22px] md:text-[26px] text-primary italic font-serif font-semibold">
            “Juntas somos más fuertes”
          </blockquote>
          <p className="text-[14px] text-on-surface-variant max-w-md">
            Asociación Feminista Amalia Carvia. Construyendo memoria, derechos y sororidad desde
            1918.
          </p>
        </section>
      </div>
    </div>
  )
}
