import { useEffect, useState } from 'react'
import {
  ASSETS,
  OFFICIAL_DOCUMENTS,
  type OfficialDocument,
  PURPOSE_PILLARS,
  WORKING_COMMISSIONS,
} from '../../data/content'
import { openJoinModal } from '../../lib/actions'
import { at } from '../../lib/at'
import { DocumentPreviewModal } from './DocumentPreviewModal'
import { SafeImage } from './SafeImage'

export function NosotrasPage() {
  const [activeDocument, setActiveDocument] = useState<OfficialDocument | null>(null)
  const [slideIndex, setSlideIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)

  const slides = ASSETS.carouselSlides
  const currentSlide = at(slides, slideIndex)

  useEffect(() => {
    if (isPaused) return
    const prefersReducedMotion =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) return

    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % slides.length)
    }, 4500)
    return () => window.clearInterval(timer)
  }, [isPaused])

  const prevSlide = () => {
    setSlideIndex((prev) => (prev - 1 + slides.length) % slides.length)
  }

  const nextSlide = () => {
    setSlideIndex((prev) => (prev + 1) % slides.length)
  }

  return (
    <div className="flex flex-col w-full">
      {/* SECCIÓN 1: Hero Panorámico de Impacto Editorial */}
      <section className="relative w-full bg-surface-container-low overflow-hidden py-12 md:py-16">
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-primary-fixed/30 blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 -right-32 w-[520px] h-[520px] rounded-full bg-secondary-fixed/20 blur-3xl pointer-events-none" />

        <div className="max-w-[1440px] mx-auto px-4 md:px-8 lg:px-12 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left: Hero Statement & Biography Narrative */}
            <div className="lg:col-span-7 flex flex-col gap-4">
              <div className="inline-flex items-center gap-2 text-primary max-w-max">
                <span className="material-symbols-outlined text-[18px]">history_edu</span>
                <span className="text-[13px] font-bold">
                  130 Años de Sufragismo y Memoria Libre
                </span>
              </div>

              <h1 className="text-[32px] leading-[40px] md:text-[42px] md:leading-[50px] lg:text-[48px] lg:leading-[54px] font-extrabold text-primary tracking-[-0.02em] max-w-2xl [text-wrap:balance]">
                Un refugio de lucha, memoria y transformación colectiva.
              </h1>

              <p className="text-[16px] md:text-[18px] text-on-surface leading-relaxed max-w-2xl">
                La{' '}
                <strong className="text-primary font-bold">
                  Asociación Feminista Amalia Carvia
                </strong>{' '}
                articula pensamiento crítico, memoria histórica andaluza y solidaridad comunitaria
                desde la ciudad de Cádiz. Herederas de las primeras sufragistas, tejemos red para
                defender la soberanía de los cuerpos y los derechos conquistados.
              </p>

              {/* Historical Biographical Box */}
              <div className="bg-surface-container-high rounded-xl p-5 md:p-6 shadow-md flex flex-col gap-2.5 border border-outline-variant/25 mt-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[14px] font-bold text-primary flex items-center gap-2">
                    <span className="material-symbols-outlined text-secondary-container text-[20px]">
                      stars
                    </span>
                    <span>Amalia Carvia Bernal (1861 – 1941)</span>
                  </span>
                  <span className="text-[11px] text-on-surface-variant uppercase font-bold tracking-wider">
                    Pionera Sufragista
                  </span>
                </div>
                <p className="text-[14px] text-on-surface-variant leading-relaxed">
                  Amalia Carvia Bernal fue maestra, periodista librepensadora y una de las
                  sufragistas más valientes de la Península. Fundó la primera liga feminista de
                  Cádiz y dirigió publicaciones obreras y masónicas en Valencia. Su convicción
                  inquebrantable en la educación laica y el voto femenino inspira cada asamblea de
                  nuestra organización.
                </p>
                <blockquote className="mt-1 pt-2 border-t border-outline-variant/25 italic text-primary font-serif font-semibold text-[15px] leading-relaxed">
                  «La emancipación de la mujer no es un favor gracioso, sino un derecho elemental
                  conquistado con la pluma, la voz y la rebeldía de la razón.»
                </blockquote>
              </div>
            </div>

            {/* Right: Restored Historical Portrait & Editorial Frame */}
            <div className="lg:col-span-5 flex flex-col items-center">
              <div className="relative w-full max-w-md bg-surface-container-high rounded-xl p-4 shadow-xl border border-outline-variant/30">
                <div className="overflow-hidden rounded-lg aspect-[4/5] bg-surface-dim relative">
                  <SafeImage
                    src={ASSETS.amaliaPortrait}
                    alt="Retrato histórico restaurado de Amalia Carvia Bernal en Cádiz"
                    fallbackTitle="Amalia Carvia Bernal (1861–1941)"
                    fallbackIcon="history_edu"
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-primary/85 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 text-on-primary">
                    <span className="text-[11px] uppercase font-bold tracking-widest block opacity-90">
                      Pionera Gaditana &amp; Republicana
                    </span>
                    <span className="text-[18px] font-bold block">Amalia Carvia Bernal</span>
                    <span className="text-[13px] text-primary-fixed block tabular-nums">
                      1861 – 1941
                    </span>
                  </div>
                </div>
                <div className="mt-3 pt-2 flex items-center justify-between text-on-surface-variant text-[11px]">
                  <div className="flex items-center gap-1 font-semibold">
                    <span className="material-symbols-outlined text-[16px] text-primary">
                      verified
                    </span>
                    <span>Documento catalogado · Archivo Municipal</span>
                  </div>
                  <span className="text-outline font-mono">Ref. AC-1897-CAD</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECCIÓN 2: Misión, Visión y Cuatro Pilares Fundacionales */}
      <section className="w-full bg-surface py-12 md:py-16">
        <div className="max-w-[1440px] mx-auto px-4 md:px-8 lg:px-12 flex flex-col gap-8 md:gap-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="flex flex-col gap-1.5 max-w-2xl">
              <span className="text-[11px] uppercase font-bold tracking-widest text-primary-container">
                Principios Rectores
              </span>
              <h2 className="text-[28px] md:text-[36px] leading-tight font-bold text-primary tracking-tight">
                Nuestro Propósito
              </h2>
              <p className="text-[16px] text-on-surface-variant leading-relaxed">
                Nuestra praxis comunitaria se articula en cuatro dimensiones fundamentales que
                orientan el compromiso, el horizonte político y la acción cotidiana en Cádiz y su
                entorno.
              </p>
            </div>
            <div className="hidden lg:flex items-center gap-2 bg-surface-container-high px-4 py-2 rounded-xl shadow-xs">
              <span className="material-symbols-outlined text-secondary text-[22px]">
                verified_user
              </span>
              <span className="text-[13px] font-bold text-on-surface">
                Compromiso Comunitario Vinculante
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {PURPOSE_PILLARS.map((pillar) => {
              const footerColor =
                pillar.accentTone === 'secondary'
                  ? 'text-secondary'
                  : pillar.accentTone === 'tertiary'
                    ? 'text-tertiary'
                    : 'text-primary'

              return (
                <article
                  key={pillar.id}
                  className="bg-surface-container rounded-xl p-6 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between group border border-outline-variant/20"
                >
                  <div className="flex flex-col gap-3">
                    <div className="w-12 h-12 rounded-lg bg-surface-variant text-primary flex items-center justify-center shadow-xs group-hover:bg-primary group-hover:text-on-primary transition-colors">
                      <span className="material-symbols-outlined text-[26px]">{pillar.icon}</span>
                    </div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-outline">
                      {pillar.kicker}
                    </span>
                    <h3 className="text-[20px] font-bold text-primary group-hover:text-primary-container transition-colors">
                      {pillar.title}
                    </h3>
                    <p className="text-[14px] text-on-surface-variant leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>
                  <div
                    className={`mt-5 pt-3 border-t border-outline-variant/20 flex items-center gap-1.5 text-[12px] font-bold ${footerColor}`}
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      {pillar.footerIcon}
                    </span>
                    <span>{pillar.footerLabel}</span>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      {/* SECCIÓN 3: Gobernanza Asamblearia, Carrusel y Comisiones de Trabajo */}
      <section id="comisiones" className="w-full bg-surface-container-low py-12 md:py-16">
        <div className="max-w-[1440px] mx-auto px-4 md:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Columna Izquierda: Carrusel Asamblea + Manifiesto */}
            <div className="lg:col-span-5 flex flex-col gap-5">
              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] uppercase font-bold tracking-widest text-primary-container">
                  Estructura Viva
                </span>
                <h2 className="text-[28px] md:text-[36px] leading-tight font-bold text-primary tracking-tight">
                  Gobernanza Asamblearia y Horizontalidad
                </h2>
                <p className="text-[16px] text-on-surface-variant leading-relaxed">
                  Rechazamos las jerarquías verticales. La Asamblea General soberana es el órgano
                  máximo de decisión. Las decisiones de fondo se toman por consenso integrador o
                  mayoría cualificada.
                </p>
              </div>

              {/* Interactive Assembly Carousel */}
              {/* biome-ignore lint/a11y/noStaticElementInteractions: pausa visual del carrusel al pasar el ratón; el carrusel también se controla con botones */}
              <div
                className="relative rounded-xl overflow-hidden shadow-xl bg-surface-dim aspect-[16/10] group"
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => setIsPaused(false)}
              >
                <SafeImage
                  src={currentSlide.src}
                  alt={currentSlide.alt}
                  fallbackTitle={currentSlide.title}
                  className="w-full h-full object-cover transition-opacity duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/85 via-primary/20 to-transparent" />

                {/* Prev / Next Controls */}
                <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
                  <button
                    type="button"
                    onClick={prevSlide}
                    aria-label="Diapositiva anterior"
                    className="w-8 h-8 rounded-full bg-surface/85 backdrop-blur-md text-primary flex items-center justify-center hover:bg-primary hover:text-on-primary transition-colors shadow-sm cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">chevron_left</span>
                  </button>
                  <button
                    type="button"
                    onClick={nextSlide}
                    aria-label="Siguiente diapositiva"
                    className="w-8 h-8 rounded-full bg-surface/85 backdrop-blur-md text-primary flex items-center justify-center hover:bg-primary hover:text-on-primary transition-colors shadow-sm cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">chevron_right</span>
                  </button>
                </div>

                {/* Caption & Pagination Dots */}
                <div className="absolute bottom-3 left-4 right-4 text-on-primary flex flex-col gap-2">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider block text-secondary-container">
                      {currentSlide.title}
                    </span>
                    <span className="text-[13px] text-primary-fixed block">
                      {currentSlide.subtitle}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {slides.map((slide, idx) => (
                      <button
                        key={slide.src}
                        type="button"
                        onClick={() => setSlideIndex(idx)}
                        aria-label={`Ver fotografía ${idx + 1} de ${slides.length}`}
                        className={`h-1.5 rounded-full transition-all cursor-pointer ${
                          idx === slideIndex
                            ? 'w-6 bg-secondary-container'
                            : 'w-2 bg-white/60 hover:bg-white'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Bloque de Principio Asambleario */}
              <div className="bg-surface rounded-xl p-4 shadow-sm flex items-start gap-3 border border-outline-variant/25">
                <span className="material-symbols-outlined text-secondary-container text-[26px] shrink-0 mt-0.5">
                  info
                </span>
                <div className="flex flex-col">
                  <span className="text-[17px] font-bold text-primary">
                    Cargos Rotativos y No Retribuidos
                  </span>
                  <p className="text-[14px] text-on-surface-variant pt-1 leading-relaxed">
                    La portavocía, secretaría de actas y gestión de fondos rotan semestralmente. La
                    participación asamblearia está respaldada por ludoteca de cuidados infantil para
                    madres activistas.
                  </p>
                </div>
              </div>
            </div>

            {/* Columna Derecha: 4 Comisiones Operativas */}
            <div className="lg:col-span-7 flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-[24px] md:text-[28px] font-bold text-primary">
                  Comisiones de Acción Permanente
                </h3>
                <span className="text-[12px] text-primary font-bold">4 Equipos de Trabajo</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {WORKING_COMMISSIONS.map((comm) => (
                  <article
                    key={comm.number}
                    className="bg-surface rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between gap-3 border border-outline-variant/25"
                  >
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <span className="w-10 h-10 rounded-lg bg-surface-container-high text-primary flex items-center justify-center font-bold">
                          <span className="material-symbols-outlined text-[20px]">{comm.icon}</span>
                        </span>
                        <span className="text-[11px] uppercase font-bold text-outline">
                          {comm.number}
                        </span>
                      </div>
                      <h4 className="text-[18px] text-primary font-bold leading-snug">
                        {comm.title}
                      </h4>
                      <p className="text-[14px] text-on-surface-variant leading-relaxed">
                        {comm.description}
                      </p>
                    </div>
                    <div className="pt-2 border-t border-outline-variant/20 text-primary text-[12px] font-bold flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[16px]">
                        {comm.scheduleIcon}
                      </span>
                      <span>{comm.schedule}</span>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECCIÓN 4: Documentación Interna & Archivo Histórico */}
      <section id="transparencia" className="w-full bg-surface py-12 md:py-16">
        <div className="max-w-[1440px] mx-auto px-4 md:px-8 lg:px-12 flex flex-col gap-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="flex flex-col gap-1.5 max-w-2xl">
              <span className="text-[12px] uppercase font-bold tracking-widest text-primary">
                Archivo &amp; Transparencia
              </span>
              <h2 className="text-[28px] md:text-[36px] leading-tight font-bold text-primary tracking-tight">
                Documentación Interna &amp; Archivo Histórico
              </h2>
              <p className="text-[16px] text-on-surface-variant leading-relaxed">
                Acceso público e irrestricto a los textos normativos, actas asamblearias,
                compromisos éticos y rendición de cuentas económicas de la asociación.
              </p>
            </div>
            <div className="flex items-center gap-2 text-on-surface-variant text-[13px] font-semibold">
              <span className="material-symbols-outlined text-primary text-[20px]">
                folder_shared
              </span>
              <span>Actualizado al último ejercicio fiscal</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {OFFICIAL_DOCUMENTS.map((doc) => (
              <article
                key={doc.id}
                className="bg-surface-container rounded-xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group border border-outline-variant/25"
              >
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between">
                    <span className="w-9 h-9 rounded-lg bg-surface-variant text-primary flex items-center justify-center">
                      <span className="material-symbols-outlined text-[20px]">{doc.icon}</span>
                    </span>
                    <span className="text-[11px] text-on-surface-variant font-bold">
                      {doc.sizeTag}
                    </span>
                  </div>
                  <h3 className="text-[18px] text-primary font-bold pt-1 group-hover:text-primary-container transition-colors">
                    {doc.title}
                  </h3>
                  <p className="text-[14px] text-on-surface-variant leading-relaxed">
                    {doc.description}
                  </p>
                  <span className="text-[11px] text-outline font-semibold">{doc.footerMeta}</span>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveDocument(doc)}
                  className="mt-5 h-10 px-4 bg-surface text-primary hover:bg-primary hover:text-on-primary text-[13px] font-bold rounded-lg transition-colors flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">visibility</span>
                  <span>Consultar y Descargar</span>
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SECCIÓN 5: Banner Convocatoria Comunitaria */}
      <section className="w-full bg-primary text-on-primary py-12 md:py-16 relative overflow-hidden shadow-xl">
        <div className="absolute -right-20 -bottom-20 w-96 h-96 rounded-full bg-secondary-container/20 blur-3xl pointer-events-none" />
        <div className="absolute top-0 left-1/4 w-80 h-80 rounded-full bg-primary-container/40 blur-3xl pointer-events-none" />

        <div className="max-w-[1440px] mx-auto px-4 md:px-8 lg:px-12 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Convocatoria Copy */}
            <div className="lg:col-span-8 flex flex-col gap-4">
              <div className="inline-flex items-center gap-2 text-secondary-container max-w-max">
                <span className="material-symbols-outlined text-[18px]">event_available</span>
                <span className="text-[12px] font-bold uppercase tracking-wider">
                  Convocatoria Asamblearia Ordinaria
                </span>
              </div>

              <h2 className="text-[28px] md:text-[36px] leading-tight font-bold text-on-primary tracking-tight max-w-2xl [text-wrap:balance]">
                Participa en nuestra próxima asamblea. La voz colectiva es tuya.
              </h2>

              <p className="text-[16px] md:text-[18px] text-primary-fixed max-w-2xl leading-relaxed">
                La asamblea es un espacio seguro de deliberación, formación política y bienvenida a
                nuevas compañeras. Contamos con acompañamiento infantil y servicio de conexión
                telemática.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
                <div className="flex items-center gap-3 bg-surface/10 rounded-xl p-3.5">
                  <span className="material-symbols-outlined text-secondary-container text-[24px] shrink-0">
                    calendar_month
                  </span>
                  <div className="flex flex-col">
                    <span className="text-[11px] uppercase font-bold text-primary-fixed">
                      Fecha
                    </span>
                    <span className="text-[16px] font-bold text-on-primary">
                      Sábado, 23 de Noviembre
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-3 bg-surface/10 rounded-xl p-3.5">
                  <span className="material-symbols-outlined text-secondary-container text-[24px] shrink-0">
                    schedule
                  </span>
                  <div className="flex flex-col">
                    <span className="text-[11px] uppercase font-bold text-primary-fixed">
                      Horario
                    </span>
                    <span className="text-[16px] font-bold text-on-primary tabular-nums">
                      11:00 – 13:30 h
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-3 bg-surface/10 rounded-xl p-3.5">
                  <span className="material-symbols-outlined text-secondary-container text-[24px] shrink-0">
                    location_on
                  </span>
                  <div className="flex flex-col">
                    <span className="text-[11px] uppercase font-bold text-primary-fixed">
                      Ubicación y Enlace
                    </span>
                    <span className="text-[16px] font-bold text-on-primary">
                      Sede Cádiz + Jitsi Seguro
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Box */}
            <div className="lg:col-span-4 flex flex-col items-start lg:items-end justify-center">
              <div className="bg-surface rounded-xl p-6 text-on-surface shadow-2xl flex flex-col gap-4 w-full max-w-md">
                <div className="flex items-center gap-2 text-primary">
                  <span className="material-symbols-outlined text-[26px] text-secondary-container">
                    group_add
                  </span>
                  <span className="text-[18px] font-bold">Únete como Socia Activa</span>
                </div>
                <p className="text-[14px] text-on-surface-variant leading-relaxed">
                  Forma parte de la red de apoyo, accede al fondo bibliográfico y vota en asambleas
                  para definir las líneas estratégicas de la asociación.
                </p>
                <button
                  type="button"
                  onClick={openJoinModal}
                  className="w-full h-12 bg-secondary-container text-on-surface hover:bg-secondary-fixed-dim text-[15px] font-bold rounded-lg transition-all shadow-md active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]">how_to_reg</span>
                  <span>Asociarse a la Red</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
      <DocumentPreviewModal doc={activeDocument} onClose={() => setActiveDocument(null)} />
    </div>
  )
}
