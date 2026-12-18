import type React from 'react'
import { useEffect, useRef, useState } from 'react'
import { navigate } from '../../lib/actions'
import { formatIban, validateDniNie, validateEmail, validateIban } from '../../lib/validators'
import { ContactDataIcon, PersonalDataIcon } from './FormIcons'

interface MembershipModalProps {
  isOpen: boolean
  onClose: () => void
}

type QuotaOption = '5' | '10' | '15'
type SectionId = 1 | 2 | 3 | 4

const SECTIONS: { num: SectionId; label: string }[] = [
  { num: 1, label: 'Identidad' },
  { num: 2, label: 'Contacto' },
  { num: 3, label: 'Cuota' },
  { num: 4, label: 'Compromiso' },
]

const QUOTAS: { val: QuotaOption; title: string; desc: string }[] = [
  { val: '10', title: '10€ / mes', desc: 'Estándar activo' },
  { val: '5', title: '5€ / mes', desc: 'Solidaria básica' },
  { val: '15', title: '15€ / mes', desc: 'Apoyo sostenido' },
]

const INPUT_CLASS =
  'w-full h-11 px-3 rounded-lg border border-outline-variant/40 bg-surface-container text-[14px] placeholder:text-on-surface-variant/50 focus:outline-none focus:ring-2 focus:ring-primary aria-[invalid=true]:border-error aria-[invalid=true]:focus:ring-error'

type ValidatedField = 'dni' | 'email' | 'iban'

function FieldError({ id, message }: { id: string; message: string | null }) {
  if (!message) return null
  return (
    <p id={id} className="mt-1 text-[12px] font-semibold text-error flex items-center gap-1">
      <span className="material-symbols-outlined text-[15px]">error</span>
      {message}
    </p>
  )
}
const LABEL_CLASS = 'block text-[13px] font-semibold text-on-surface-variant mb-1'
const SECTION_TITLE_CLASS = 'text-[16px] font-bold text-primary flex items-center gap-2'

export function MembershipModal({ isOpen, onClose }: MembershipModalProps) {
  const [submitted, setSubmitted] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const [nombre, setNombre] = useState('')
  const [apellidos, setApellidos] = useState('')
  const [dni, setDni] = useState('')

  const [email, setEmail] = useState('')
  const [telefono, setTelefono] = useState('')
  const [direccion, setDireccion] = useState('')

  const [cuota, setCuota] = useState<QuotaOption>('10')
  const [iban, setIban] = useState('')

  const [aceptoDecalogo, setAceptoDecalogo] = useState(false)
  const [aceptoRgpd, setAceptoRgpd] = useState(false)
  const [aceptoCanal, setAceptoCanal] = useState(true)

  // Un campo muestra su error al salir de él o al intentar enviar.
  const [touched, setTouched] = useState<Record<ValidatedField, boolean>>({
    dni: false,
    email: false,
    iban: false,
  })
  const touch = (field: ValidatedField) => setTouched((t) => ({ ...t, [field]: true }))

  const sectionRefs = useRef<Record<SectionId, HTMLElement | null>>({
    1: null,
    2: null,
    3: null,
    4: null,
  })

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const fieldErrors: Record<ValidatedField, string | null> = {
    dni: validateDniNie(dni),
    email: validateEmail(email),
    iban: validateIban(iban),
  }
  const shownError = (field: ValidatedField) => (touched[field] ? fieldErrors[field] : null)

  const sectionComplete: Record<SectionId, boolean> = {
    1: Boolean(nombre.trim() && apellidos.trim() && !fieldErrors.dni),
    2: Boolean(!fieldErrors.email && telefono.trim() && direccion.trim()),
    3: !fieldErrors.iban,
    4: aceptoDecalogo && aceptoRgpd,
  }

  const SECTION_ERRORS: Record<SectionId, string> = {
    1: 'Revisa tus datos personales: nombre, apellidos y un DNI / NIE válido.',
    2: 'Revisa tus datos de contacto: correo válido, teléfono y dirección postal.',
    3: 'Revisa el IBAN de la cuenta de domiciliación.',
    4: 'Debes aceptar el Decálogo y la política de protección de datos (RGPD).',
  }

  const scrollToSection = (num: SectionId) => {
    sectionRefs.current[num]?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const resetAndClose = () => {
    setSubmitted(false)
    setTouched({ dni: false, email: false, iban: false })
    setFormError(null)
    onClose()
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setTouched({ dni: true, email: true, iban: true })
    const firstIncomplete = SECTIONS.find((s) => !sectionComplete[s.num])
    if (firstIncomplete) {
      setFormError(SECTION_ERRORS[firstIncomplete.num])
      scrollToSection(firstIncomplete.num)
      return
    }
    setFormError(null)
    setSubmitted(true)
  }

  const quotaLabel = QUOTAS.find((q) => q.val === cuota)

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: clic en el fondo para cerrar; con teclado se cierra con Escape
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-alta-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) resetAndClose()
      }}
    >
      <div className="bg-surface-container-lowest text-on-surface rounded-2xl max-w-2xl w-full max-h-[92vh] overflow-hidden shadow-2xl border border-outline-variant/30 flex flex-col">
        {/* Cabecera */}
        <div className="px-6 py-4 border-b border-outline-variant/30 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/icons/alta-socia.svg"
              alt=""
              width="48"
              height="48"
              className="w-12 h-12 shrink-0"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3
                  id="modal-alta-title"
                  className="text-[18px] font-bold text-primary leading-tight"
                >
                  Alta de Socia
                </h3>
              </div>
              <p className="text-[13px] text-on-surface-variant truncate">
                Súmate a la Asociación Feminista Amalia Carvia
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Cerrar ventana"
            className="w-9 h-9 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:bg-surface-variant hover:text-primary transition-colors cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {submitted ? (
          <div className="p-8 flex flex-col items-center justify-center text-center gap-4 overflow-y-auto">
            <div className="w-16 h-16 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shadow-md">
              <span className="material-symbols-outlined text-[36px]">verified</span>
            </div>
            <h4 className="text-[22px] font-bold text-primary">
              ¡Bienvenida a la Red de Amalia Carvia!
            </h4>
            <p className="text-[15px] text-on-surface-variant max-w-md leading-relaxed">
              Gracias,{' '}
              <strong className="text-primary">
                {nombre} {apellidos}
              </strong>
              . Hemos registrado tu solicitud de alta con cuota solidaria de{' '}
              <strong className="text-primary">{cuota} €/mes</strong>
              {quotaLabel ? ` (${quotaLabel.desc.toLowerCase()})` : ''}. Una compañera de la
              comisión de acogida se pondrá en contacto en 48–72 horas a{' '}
              <strong className="text-primary">{email}</strong>.
            </p>
            <button
              type="button"
              onClick={resetAndClose}
              className="mt-2 h-11 px-8 rounded-lg bg-primary text-on-primary font-bold text-[14px] hover:bg-primary-container transition-colors cursor-pointer"
            >
              Volver a la web
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="flex flex-col flex-1 min-h-0">
            <div className="overflow-y-auto flex-1 px-6 pb-6">
              {/* Indicador de secciones */}
              <nav
                aria-label="Secciones del formulario"
                className="sticky top-0 z-10 -mx-6 px-6 pt-4 pb-3 bg-surface-container-lowest"
              >
                <ol className="flex items-start rounded-xl bg-surface-container px-4 py-3">
                  {SECTIONS.map((s, idx) => {
                    const done = sectionComplete[s.num]
                    return (
                      <li key={s.num} className="flex items-start flex-1 last:flex-none">
                        <button
                          type="button"
                          onClick={() => scrollToSection(s.num)}
                          className="flex flex-col items-center gap-1 cursor-pointer group"
                        >
                          <span
                            className={`w-7 h-7 rounded-full flex items-center justify-center text-[12px] font-bold transition-colors ${
                              done
                                ? 'bg-secondary-container text-on-secondary-container'
                                : 'bg-primary text-on-primary'
                            }`}
                          >
                            {done ? '✓' : s.num}
                          </span>
                          <span className="text-[11px] sm:text-[12px] font-semibold text-on-surface-variant group-hover:text-primary whitespace-nowrap">
                            {s.label}
                          </span>
                        </button>
                        {idx < SECTIONS.length - 1 && (
                          <div
                            className={`h-0.5 flex-1 mx-2 mt-3.5 rounded-full ${
                              done ? 'bg-secondary-container' : 'bg-outline-variant/40'
                            }`}
                          />
                        )}
                      </li>
                    )
                  })}
                </ol>
              </nav>

              <div className="space-y-7 pt-2">
                {/* 1. Datos personales */}
                <section
                  ref={(el) => {
                    sectionRefs.current[1] = el
                  }}
                  aria-labelledby="alta-sec-1"
                  className="scroll-mt-24 space-y-3"
                >
                  <h4 id="alta-sec-1" className={SECTION_TITLE_CLASS}>
                    <PersonalDataIcon className="w-[22px] h-[22px] shrink-0" />
                    1. Datos Personales
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="alta-nombre" className={LABEL_CLASS}>
                        Nombre *
                      </label>
                      <input
                        id="alta-nombre"
                        type="text"
                        autoComplete="given-name"
                        required
                        value={nombre}
                        onChange={(e) => setNombre(e.target.value)}
                        placeholder="Tu nombre"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label htmlFor="alta-apellidos" className={LABEL_CLASS}>
                        Apellidos *
                      </label>
                      <input
                        id="alta-apellidos"
                        type="text"
                        autoComplete="family-name"
                        required
                        value={apellidos}
                        onChange={(e) => setApellidos(e.target.value)}
                        placeholder="Tus apellidos"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="alta-dni" className={LABEL_CLASS}>
                        DNI / NIE *
                      </label>
                      <input
                        id="alta-dni"
                        type="text"
                        required
                        value={dni}
                        onChange={(e) => setDni(e.target.value.toUpperCase())}
                        onBlur={() => touch('dni')}
                        maxLength={12}
                        placeholder="12345678Z"
                        aria-invalid={Boolean(shownError('dni'))}
                        aria-describedby={shownError('dni') ? 'alta-dni-error' : undefined}
                        className={`${INPUT_CLASS} uppercase`}
                      />
                      <FieldError id="alta-dni-error" message={shownError('dni')} />
                    </div>
                  </div>
                </section>

                {/* 2. Contacto */}
                <section
                  ref={(el) => {
                    sectionRefs.current[2] = el
                  }}
                  aria-labelledby="alta-sec-2"
                  className="scroll-mt-24 space-y-3"
                >
                  <h4 id="alta-sec-2" className={SECTION_TITLE_CLASS}>
                    <ContactDataIcon className="w-[22px] h-[22px] shrink-0" />
                    2. Datos de Contacto
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="alta-email" className={LABEL_CLASS}>
                        Correo electrónico *
                      </label>
                      <input
                        id="alta-email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        onBlur={() => touch('email')}
                        placeholder="ejemplo@nodo.org"
                        aria-invalid={Boolean(shownError('email'))}
                        aria-describedby={shownError('email') ? 'alta-email-error' : undefined}
                        className={INPUT_CLASS}
                      />
                      <FieldError id="alta-email-error" message={shownError('email')} />
                    </div>
                    <div>
                      <label htmlFor="alta-tel" className={LABEL_CLASS}>
                        Teléfono móvil *
                      </label>
                      <input
                        id="alta-tel"
                        type="tel"
                        autoComplete="tel"
                        required
                        value={telefono}
                        onChange={(e) => setTelefono(e.target.value)}
                        placeholder="+34 600 000 000"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="alta-dir" className={LABEL_CLASS}>
                        Dirección / Código Postal *
                      </label>
                      <input
                        id="alta-dir"
                        type="text"
                        autoComplete="street-address"
                        required
                        value={direccion}
                        onChange={(e) => setDireccion(e.target.value)}
                        placeholder="Calle, número, piso, CP y localidad"
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>
                </section>

                {/* 3. Cuota */}
                <section
                  ref={(el) => {
                    sectionRefs.current[3] = el
                  }}
                  aria-labelledby="alta-sec-3"
                  className="scroll-mt-24 space-y-3"
                >
                  <h4 id="alta-sec-3" className={SECTION_TITLE_CLASS}>
                    <span className="material-symbols-outlined text-[20px]">payments</span>
                    3. Cuota Solidaria y Domiciliación
                  </h4>
                  <p className="text-[13px] text-on-surface-variant">
                    La cuota permite mantener nuestro local vecinal y la asesoría jurídica gratuita
                    sin subvenciones partidistas.
                  </p>
                  <div className="grid grid-cols-3 gap-3" role="radiogroup" aria-label="Cuota">
                    {QUOTAS.map((opt) => {
                      const active = cuota === opt.val
                      return (
                        // biome-ignore lint/a11y/useSemanticElements: tarjeta de opción con estilo propio
                        <button
                          key={opt.val}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => setCuota(opt.val)}
                          className={`p-3 text-center rounded-xl border transition-all cursor-pointer ${
                            active
                              ? 'border-primary bg-primary-fixed/40 text-primary shadow-sm'
                              : 'border-transparent bg-surface-container text-on-surface hover:bg-surface-container-high'
                          }`}
                        >
                          <span className="block text-[16px] font-bold tabular-nums">
                            {opt.title}
                          </span>
                          <span className="block text-[12px] text-on-surface-variant mt-0.5">
                            {opt.desc}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                  <div>
                    <label htmlFor="alta-iban" className={LABEL_CLASS}>
                      Número de Cuenta IBAN *
                    </label>
                    <input
                      id="alta-iban"
                      type="text"
                      required
                      value={iban}
                      onChange={(e) => setIban(formatIban(e.target.value))}
                      onBlur={() => touch('iban')}
                      inputMode="text"
                      autoComplete="off"
                      spellCheck={false}
                      placeholder="ES00 0000 0000 0000 0000 0000"
                      aria-invalid={Boolean(shownError('iban'))}
                      aria-describedby={shownError('iban') ? 'alta-iban-error' : undefined}
                      className={`${INPUT_CLASS} uppercase tracking-wider font-mono`}
                    />
                    <FieldError id="alta-iban-error" message={shownError('iban')} />
                  </div>
                  <div className="flex items-start gap-2.5 p-3 rounded-lg bg-surface-container text-on-surface-variant text-[13px]">
                    <span className="material-symbols-outlined text-secondary text-[20px] shrink-0">
                      verified_user
                    </span>
                    <span>
                      Cuota transparente: recibos domiciliados mensualmente con derecho a baja o
                      pausa inmediata sin permanencia.
                    </span>
                  </div>
                </section>

                {/* 4. Compromisos */}
                <section
                  ref={(el) => {
                    sectionRefs.current[4] = el
                  }}
                  aria-labelledby="alta-sec-4"
                  className="scroll-mt-24 space-y-3"
                >
                  <h4 id="alta-sec-4" className={SECTION_TITLE_CLASS}>
                    <span className="material-symbols-outlined text-[20px]">verified</span>
                    4. Compromisos y Protección de Datos
                  </h4>
                  <div className="space-y-3">
                    <label className="flex items-start gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={aceptoDecalogo}
                        onChange={(e) => setAceptoDecalogo(e.target.checked)}
                        className="mx-0.5 accent-primary w-5 h-5 rounded shrink-0"
                      />
                      <span className="text-[14px] text-on-surface-variant">
                        Acepto los principios estatutarios y éticos del{' '}
                        <strong className="text-primary">
                          Decálogo de la Asociación Feminista Amalia Carvia
                        </strong>
                        . *
                      </span>
                    </label>
                    <label className="flex items-start gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={aceptoRgpd}
                        onChange={(e) => setAceptoRgpd(e.target.checked)}
                        className="mx-0.5 accent-primary w-5 h-5 rounded shrink-0"
                      />
                      <span className="text-[14px] text-on-surface-variant">
                        He leído y acepto la política de privacidad y protección de datos (RGPD)
                        para la gestión del censo asociativo. *
                      </span>
                    </label>
                    <label className="flex items-start gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={aceptoCanal}
                        onChange={(e) => setAceptoCanal(e.target.checked)}
                        className="mx-0.5 accent-primary w-5 h-5 rounded shrink-0"
                      />
                      <span className="text-[14px] text-on-surface-variant">
                        Deseo recibir convocatorias asamblearias, boletines informativos y avisos de
                        movilizaciones en mi correo electrónico.
                      </span>
                    </label>
                  </div>
                </section>
              </div>
            </div>

            {/* Pie */}
            <div className="px-6 py-4 border-t border-outline-variant/30 flex flex-col gap-3 shrink-0">
              {formError && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-error-container text-on-error-container text-[13px] font-semibold flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-[18px]">error</span>
                  <span>{formError}</span>
                </div>
              )}
              <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    resetAndClose()
                    navigate('contacto')
                  }}
                  className="text-[13px] text-primary hover:underline font-semibold cursor-pointer text-left"
                >
                  ¿Tienes dudas? Escríbenos
                </button>
                <div className="flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={resetAndClose}
                    className="h-11 px-4 rounded-lg text-on-surface-variant font-semibold text-[14px] hover:bg-surface-container transition-colors cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 h-11 px-6 rounded-lg bg-primary text-on-primary font-bold text-[14px] hover:bg-primary-container shadow-sm transition-all cursor-pointer"
                  >
                    <span>Enviar solicitud</span>
                    <span className="material-symbols-outlined text-[18px]">check_circle</span>
                  </button>
                </div>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
