import type React from 'react'
import { useEffect, useState } from 'react'
import { navigate } from '../../lib/actions'

interface MembershipModalProps {
  isOpen: boolean
  onClose: () => void
}

type QuotaOption = '5' | '10' | '15'

export function MembershipModal({ isOpen, onClose }: MembershipModalProps) {
  const [step, setStep] = useState(1)
  const [submitted, setSubmitted] = useState(false)
  const [stepError, setStepError] = useState<string | null>(null)

  // Form state
  const [nombre, setNombre] = useState('')
  const [apellidos, setApellidos] = useState('')
  const [dni, setDni] = useState('')
  const [fechaNacimiento, setFechaNacimiento] = useState('')

  const [email, setEmail] = useState('')
  const [telefono, setTelefono] = useState('')
  const [direccion, setDireccion] = useState('')
  const [areas, setAreas] = useState<string[]>(['Formación y Charlas', 'Círculos de Apoyo'])

  const [cuota, setCuota] = useState<QuotaOption>('10')
  const [iban, setIban] = useState('')

  const [aceptoDecalogo, setAceptoDecalogo] = useState(false)
  const [aceptoRgpd, setAceptoRgpd] = useState(false)
  const [aceptoCanal, setAceptoCanal] = useState(true)

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const resetAndClose = () => {
    setStep(1)
    setSubmitted(false)
    setStepError(null)
    onClose()
  }

  const toggleArea = (area: string) => {
    setAreas((prev) =>
      prev.includes(area) ? prev.filter((item) => item !== area) : [...prev, area],
    )
  }

  const validateCurrentStep = (): boolean => {
    setStepError(null)
    if (step === 1) {
      if (!nombre.trim() || !apellidos.trim() || !dni.trim()) {
        setStepError('Por favor, completa tu nombre, apellidos y documento de identidad.')
        return false
      }
    } else if (step === 2) {
      if (!email.trim() || !email.includes('@') || !telefono.trim() || !direccion.trim()) {
        setStepError('Introduce un correo electrónico válido, teléfono y dirección postal.')
        return false
      }
    } else if (step === 3) {
      if (!iban.trim() || iban.replace(/\s+/g, '').length < 10) {
        setStepError('Introduce un código IBAN válido para la domiciliación de la cuota.')
        return false
      }
    } else if (step === 4) {
      if (!aceptoDecalogo || !aceptoRgpd) {
        setStepError('Debes aceptar el Decálogo y la política de protección de datos (RGPD).')
        return false
      }
    }
    return true
  }

  const handleNext = () => {
    if (!validateCurrentStep()) return
    if (step < 4) {
      setStep((s) => s + 1)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateCurrentStep()) return
    setSubmitted(true)
  }

  const stepLabels = [
    { num: 1, label: 'Personales' },
    { num: 2, label: 'Contacto' },
    { num: 3, label: 'Cuota e IBAN' },
    { num: 4, label: 'Compromiso' },
  ]

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: clic en el fondo para cerrar; con teclado se cierra con Escape
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-alta-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) resetAndClose()
      }}
    >
      <div className="bg-surface-container-lowest text-on-surface rounded-2xl max-w-2xl w-full max-h-[92vh] overflow-hidden shadow-2xl border border-outline-variant/30 flex flex-col my-auto relative">
        {/* Modal Header */}
        <div className="bg-surface-container-lowest px-6 py-4 border-b border-outline-variant/30 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-primary-fixed flex items-center justify-center text-primary font-bold shrink-0">
              <span className="material-symbols-outlined text-[22px]">diversity_1</span>
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3
                  id="modal-alta-title"
                  className="text-[18px] font-bold text-primary leading-tight"
                >
                  Alta de Socia
                </h3>
                <span className="text-[11px] font-bold text-secondary">
                  · +480 compañeras en Cádiz
                </span>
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

        {/* 4-Step Progress Bar */}
        {!submitted && (
          <div className="px-6 py-3 bg-surface-container border-b border-outline-variant/20 flex items-center justify-between shrink-0">
            {stepLabels.map((item, idx) => {
              const isCurrent = step === item.num
              const isDone = step > item.num
              return (
                <div key={item.num} className="flex items-center flex-1 last:flex-none">
                  <button
                    type="button"
                    onClick={() => {
                      if (item.num < step) {
                        setStepError(null)
                        setStep(item.num)
                      }
                    }}
                    className={`flex items-center gap-2 text-[12px] sm:text-[13px] font-semibold transition-opacity cursor-pointer ${
                      isCurrent
                        ? 'text-primary font-bold'
                        : isDone
                          ? 'text-secondary'
                          : 'text-on-surface-variant opacity-60'
                    }`}
                  >
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-[12px] font-bold shrink-0 ${
                        isCurrent
                          ? 'bg-primary text-on-primary'
                          : isDone
                            ? 'bg-secondary-container text-on-secondary-container'
                            : 'bg-surface-container-high text-on-surface'
                      }`}
                    >
                      {isDone ? '✓' : item.num}
                    </span>
                    <span className="hidden sm:inline whitespace-nowrap">{item.label}</span>
                  </button>
                  {idx < stepLabels.length - 1 && (
                    <div className="h-0.5 flex-1 bg-outline-variant/40 mx-2" />
                  )}
                </div>
              )
            })}
          </div>
        )}

        {/* Body */}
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
              <strong className="text-primary">{cuota} €/mes</strong>. Una compañera de la comisión
              de acogida se pondrá en contacto en 48–72 horas a{' '}
              <strong className="text-primary">{email}</strong>.
            </p>
            <div className="w-full max-w-md bg-surface-container rounded-xl p-4 text-left text-[13px] text-on-surface-variant space-y-1 border border-outline-variant/20">
              <p>
                <strong className="text-primary">Modalidad:</strong>{' '}
                {cuota === '5'
                  ? 'Solidaria Básica (5 €/mes)'
                  : cuota === '10'
                    ? 'Estándar Activa (10 €/mes)'
                    : 'Impulsora y Apoyo Sostenido (15 €/mes)'}
              </p>
              <p>
                <strong className="text-primary">Áreas elegidas:</strong>{' '}
                {areas.length > 0 ? areas.join(', ') : 'Participación general en asamblea'}
              </p>
            </div>
            <button
              type="button"
              onClick={resetAndClose}
              className="mt-2 h-11 px-8 rounded-lg bg-primary text-on-primary font-bold text-[14px] hover:bg-primary-container transition-colors cursor-pointer"
            >
              Volver a la web
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
            <div className="p-6 overflow-y-auto flex-1 space-y-5">
              {stepError && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-error-container text-on-error-container text-[13px] font-semibold flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-[18px]">error</span>
                  <span>{stepError}</span>
                </div>
              )}

              {step === 1 && (
                <div className="space-y-4">
                  <div>
                    <h4 className="text-[18px] font-bold text-primary flex items-center gap-2">
                      <span className="material-symbols-outlined text-[20px]">badge</span>
                      Paso 1: Datos Personales
                    </h4>
                    <p className="text-[14px] text-on-surface-variant mt-1">
                      Tu identidad legal para el censo interno formal de la asociación.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="alta-nombre"
                        className="block text-[13px] font-semibold text-on-surface-variant mb-1"
                      >
                        Nombre *
                      </label>
                      <input
                        id="alta-nombre"
                        type="text"
                        required
                        value={nombre}
                        onChange={(e) => setNombre(e.target.value)}
                        placeholder="Ej. Carmen"
                        className="w-full h-11 px-3 rounded-lg border border-outline-variant/40 bg-surface-container text-[14px] focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="alta-apellidos"
                        className="block text-[13px] font-semibold text-on-surface-variant mb-1"
                      >
                        Apellidos *
                      </label>
                      <input
                        id="alta-apellidos"
                        type="text"
                        required
                        value={apellidos}
                        onChange={(e) => setApellidos(e.target.value)}
                        placeholder="Ej. Bernal Moreno"
                        className="w-full h-11 px-3 rounded-lg border border-outline-variant/40 bg-surface-container text-[14px] focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="alta-dni"
                        className="block text-[13px] font-semibold text-on-surface-variant mb-1"
                      >
                        DNI / NIE / Pasaporte *
                      </label>
                      <input
                        id="alta-dni"
                        type="text"
                        required
                        value={dni}
                        onChange={(e) => setDni(e.target.value.toUpperCase())}
                        placeholder="12345678X"
                        className="w-full h-11 px-3 rounded-lg border border-outline-variant/40 bg-surface-container text-[14px] uppercase focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="alta-fecha"
                        className="block text-[13px] font-semibold text-on-surface-variant mb-1"
                      >
                        Fecha de Nacimiento
                      </label>
                      <input
                        id="alta-fecha"
                        type="date"
                        value={fechaNacimiento}
                        onChange={(e) => setFechaNacimiento(e.target.value)}
                        className="w-full h-11 px-3 rounded-lg border border-outline-variant/40 bg-surface-container text-[14px] focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4">
                  <div>
                    <h4 className="text-[18px] font-bold text-primary flex items-center gap-2">
                      <span className="material-symbols-outlined text-[20px]">contact_mail</span>
                      Paso 2: Vías de Contacto y Participación
                    </h4>
                    <p className="text-[14px] text-on-surface-variant mt-1">
                      Para convocatorias asamblearias, boletines y comisiones de trabajo.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="alta-email"
                        className="block text-[13px] font-semibold text-on-surface-variant mb-1"
                      >
                        Correo electrónico *
                      </label>
                      <input
                        id="alta-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="socia@correo.org"
                        className="w-full h-11 px-3 rounded-lg border border-outline-variant/40 bg-surface-container text-[14px] focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="alta-tel"
                        className="block text-[13px] font-semibold text-on-surface-variant mb-1"
                      >
                        Teléfono móvil *
                      </label>
                      <input
                        id="alta-tel"
                        type="tel"
                        required
                        value={telefono}
                        onChange={(e) => setTelefono(e.target.value)}
                        placeholder="+34 600 000 000"
                        className="w-full h-11 px-3 rounded-lg border border-outline-variant/40 bg-surface-container text-[14px] focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="alta-dir"
                        className="block text-[13px] font-semibold text-on-surface-variant mb-1"
                      >
                        Dirección postal y código postal *
                      </label>
                      <input
                        id="alta-dir"
                        type="text"
                        required
                        value={direccion}
                        onChange={(e) => setDireccion(e.target.value)}
                        placeholder="Calle, número, piso, C.P. y localidad"
                        className="w-full h-11 px-3 rounded-lg border border-outline-variant/40 bg-surface-container text-[14px] focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>
                  </div>
                  <div>
                    <span className="block text-[13px] font-semibold text-on-surface-variant mb-2">
                      ¿En qué áreas te gustaría participar?
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {[
                        'Formación y Charlas',
                        'Círculos de Apoyo',
                        'Comunicación y Redes',
                        'Acción Jurídica / Social',
                      ].map((area) => (
                        <label
                          key={area}
                          className="flex items-center gap-2 p-2.5 rounded-lg bg-surface-container cursor-pointer hover:bg-surface-container-high transition-colors text-[13px]"
                        >
                          <input
                            type="checkbox"
                            checked={areas.includes(area)}
                            onChange={() => toggleArea(area)}
                            className="accent-primary w-4 h-4 rounded"
                          />
                          <span>{area}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-4">
                  <div>
                    <h4 className="text-[18px] font-bold text-primary flex items-center gap-2">
                      <span className="material-symbols-outlined text-[20px]">payments</span>
                      Paso 3: Cuota Solidaria y Domiciliación
                    </h4>
                    <p className="text-[14px] text-on-surface-variant mt-1">
                      La cuota permite mantener nuestro local vecinal y la asesoría jurídica
                      gratuita sin subvenciones partidistas.
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    {(
                      [
                        { val: '5', title: '5€ / mes', desc: 'Solidaria básica' },
                        { val: '10', title: '10€ / mes', desc: 'Estándar activo' },
                        { val: '15', title: '15€ / mes', desc: 'Apoyo sostenido' },
                      ] as const
                    ).map((opt) => {
                      const active = cuota === opt.val
                      return (
                        <button
                          key={opt.val}
                          type="button"
                          onClick={() => setCuota(opt.val)}
                          className={`p-3 text-center rounded-xl border transition-all cursor-pointer ${
                            active
                              ? 'border-primary bg-primary-fixed/40 text-primary shadow-sm'
                              : 'border-outline-variant/40 bg-surface-container text-on-surface hover:bg-surface-container-high'
                          }`}
                        >
                          <span className="block text-[17px] font-bold tabular-nums">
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
                    <label
                      htmlFor="alta-iban"
                      className="block text-[13px] font-semibold text-on-surface-variant mb-1"
                    >
                      Número de Cuenta IBAN *
                    </label>
                    <input
                      id="alta-iban"
                      type="text"
                      required
                      value={iban}
                      onChange={(e) => setIban(e.target.value.toUpperCase())}
                      placeholder="ES00 0000 0000 0000 0000 0000"
                      className="w-full h-11 px-3 rounded-lg border border-outline-variant/40 bg-surface-container text-[14px] uppercase tracking-wider font-mono focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  <div className="flex items-start gap-2.5 p-3 rounded-lg bg-surface-container text-on-surface-variant text-[13px]">
                    <span className="material-symbols-outlined text-secondary text-[20px] shrink-0 mt-0.5">
                      verified_user
                    </span>
                    <span>
                      Cuota transparente: recibos domiciliados mensualmente con derecho a baja o
                      pausa inmediata sin permanencia.
                    </span>
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-4">
                  <div>
                    <h4 className="text-[18px] font-bold text-primary flex items-center gap-2">
                      <span className="material-symbols-outlined text-[20px]">verified</span>
                      Paso 4: Compromisos y Protección de Datos
                    </h4>
                    <p className="text-[14px] text-on-surface-variant mt-1">
                      Valores comunes de sororidad, respeto y custodia garantizada de datos.
                    </p>
                  </div>

                  <div className="space-y-3 p-4 rounded-xl bg-surface-container">
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={aceptoDecalogo}
                        onChange={(e) => setAceptoDecalogo(e.target.checked)}
                        className="mt-1 accent-primary w-4 h-4 rounded shrink-0"
                      />
                      <span className="text-[14px] text-on-surface-variant">
                        Acepto los principios estatutarios y éticos del{' '}
                        <strong className="text-primary">
                          Decálogo de la Asociación Feminista Amalia Carvia
                        </strong>
                        . *
                      </span>
                    </label>
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={aceptoRgpd}
                        onChange={(e) => setAceptoRgpd(e.target.checked)}
                        className="mt-1 accent-primary w-4 h-4 rounded shrink-0"
                      />
                      <span className="text-[14px] text-on-surface-variant">
                        He leído y acepto la política de privacidad y protección de datos (RGPD)
                        para la gestión del censo asociativo. *
                      </span>
                    </label>
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={aceptoCanal}
                        onChange={(e) => setAceptoCanal(e.target.checked)}
                        className="mt-1 accent-primary w-4 h-4 rounded shrink-0"
                      />
                      <span className="text-[14px] text-on-surface-variant">
                        Deseo recibir convocatorias asamblearias, boletines informativos y avisos de
                        movilizaciones en mi correo electrónico.
                      </span>
                    </label>
                  </div>

                  <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/30 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center text-on-surface shrink-0">
                      <span className="material-symbols-outlined text-[22px]">
                        volunteer_activism
                      </span>
                    </div>
                    <div>
                      <p className="text-[14px] text-primary font-bold">
                        Bienvenida al espacio común
                      </p>
                      <p className="text-[13px] text-on-surface-variant">
                        Una vez recibida tu solicitud te contactará la comisión de acogida para tu
                        incorporación en comisiones y asambleas.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Footer Controls */}
            <div className="px-6 py-4 bg-surface-container-lowest border-t border-outline-variant/30 flex flex-col gap-3 shrink-0">
              <div className="flex items-center justify-between gap-3">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={() => {
                      setStepError(null)
                      setStep((s) => s - 1)
                    }}
                    className="h-11 px-5 rounded-lg border border-outline-variant/50 text-on-surface font-semibold text-[14px] hover:bg-surface-container transition-colors cursor-pointer"
                  >
                    Anterior
                  </button>
                ) : (
                  <div />
                )}

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={resetAndClose}
                    className="h-11 px-4 rounded-lg text-on-surface-variant font-semibold text-[14px] hover:bg-surface-container transition-colors cursor-pointer"
                  >
                    Cancelar
                  </button>
                  {step < 4 ? (
                    <button
                      type="button"
                      onClick={handleNext}
                      className="inline-flex items-center gap-2 h-11 px-6 rounded-lg bg-primary text-on-primary font-bold text-[14px] hover:bg-primary-container shadow-sm transition-all cursor-pointer"
                    >
                      <span>Siguiente</span>
                      <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                    </button>
                  ) : (
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 h-11 px-6 rounded-lg bg-secondary-container text-on-surface font-bold text-[14px] hover:bg-secondary-fixed-dim shadow-md transition-all cursor-pointer"
                    >
                      <span>Confirmar y Enviar Solicitud de Alta</span>
                      <span className="material-symbols-outlined text-[18px]">check_circle</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-on-surface-variant">
                <span className="inline-flex items-center gap-1">
                  <span className="material-symbols-outlined text-[15px] text-primary">lock</span>
                  Cifrado seguro de extremo a extremo · RGPD garantizado
                </span>
                <button
                  type="button"
                  onClick={() => {
                    resetAndClose()
                    navigate('contacto')
                  }}
                  className="text-primary hover:underline font-semibold cursor-pointer"
                >
                  ¿Tienes dudas? Escríbenos a contacto
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
