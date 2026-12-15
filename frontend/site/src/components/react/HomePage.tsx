import { useCallback, useEffect, useRef, useState } from 'react'
import {
  AGENDA_EVENTS,
  ASSETS,
  CALENDAR_MONTHS,
  DECALOGO_ITEMS,
  NEWS_ITEMS,
  type NewsItem,
} from '../../data/content'
import { navigate as onNavigate, openJoinModal as onOpenJoinModal } from '../../lib/actions'
import { at } from '../../lib/at'
import { NewsReaderModal } from './NewsReaderModal'
import { SafeImage } from './SafeImage'

const BOOKMARKS_STORAGE_KEY = 'amalia_carvia_bookmarked_news'

export function HomePage() {
  const [activeNews, setActiveNews] = useState<NewsItem | null>(null)
  const onOpenNewsModal = setActiveNews
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([])

  useEffect(() => {
    try {
      const saved = localStorage.getItem(BOOKMARKS_STORAGE_KEY)
      if (saved) setBookmarkedIds(JSON.parse(saved) as string[])
    } catch {
      // Almacenamiento no disponible (modo privado o entorno restringido)
    }
  }, [])

  const onToggleBookmark = useCallback((id: string) => {
    setBookmarkedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
      try {
        localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(next))
      } catch {
        // Almacenamiento no disponible
      }
      return next
    })
  }, [])
  const newsScrollRef = useRef<HTMLDivElement>(null)
  const decalogoScrollRef = useRef<HTMLDivElement>(null)

  const [expandedPrinciple, setExpandedPrinciple] = useState<string | null>(null)
  // Default to Noviembre 2024 (index 1) and day 14 (Taller de Autodefensa Jurídica Laboral)
  const [monthIdx, setMonthIdx] = useState(1)
  const [selectedDay, setSelectedDay] = useState<number>(14)

  const currentMonth = at(CALENDAR_MONTHS, monthIdx)
  const monthEvents = AGENDA_EVENTS.filter((ev) => ev.monthIndex === currentMonth.monthIndex)
  const selectedEvent =
    monthEvents.find((ev) => ev.day === selectedDay) ?? monthEvents[0] ?? at(AGENDA_EVENTS, 3)

  const featuredNews = NEWS_ITEMS.find((n) => n.featured) ?? at(NEWS_ITEMS, 0)
  const secondaryNews = NEWS_ITEMS.filter((n) => n.id !== featuredNews.id)

  const handleChangeMonth = (delta: number) => {
    const nextIdx = Math.max(0, Math.min(CALENDAR_MONTHS.length - 1, monthIdx + delta))
    if (nextIdx !== monthIdx) {
      setMonthIdx(nextIdx)
      const nextMonth = at(CALENDAR_MONTHS, nextIdx)
      const firstEv = AGENDA_EVENTS.find((ev) => ev.monthIndex === nextMonth.monthIndex)
      if (firstEv) setSelectedDay(firstEv.day)
    }
  }

  // Build calendar cells for currentMonth
  const leadingDays = Array.from({ length: currentMonth.startOffset }, (_, i) => {
    return currentMonth.prevMonthDays - currentMonth.startOffset + 1 + i
  })
  const currentDays = Array.from({ length: currentMonth.daysInMonth }, (_, i) => i + 1)
  const totalCells = leadingDays.length + currentDays.length
  const trailingCount = (7 - (totalCells % 7)) % 7
  const trailingDays = Array.from({ length: trailingCount }, (_, i) => i + 1)

  const scrollContainer = (ref: React.RefObject<HTMLDivElement | null>, delta: number) => {
    ref.current?.scrollBy({ top: delta, behavior: 'smooth' })
  }

  return (
    <div className="flex flex-col w-full">
      {/* Top Safe Privacy Notice Bar */}
      <aside
        aria-label="Aviso de privacidad rápida"
        className="w-full bg-surface-container-high px-4 md:px-8 lg:px-12 py-2 text-on-surface-variant flex items-center justify-between border-b border-outline-variant/20"
      >
        <div className="max-w-[1440px] w-full mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-[12px] font-semibold">
            <span
              className="material-symbols-outlined text-[16px] text-primary"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              shield
            </span>
            <span>Espacio de apoyo mutuo y seguro · Bahía de Cádiz</span>
          </div>
          <a
            href="https://www.google.es"
            rel="noopener noreferrer"
            className="text-[12px] font-bold text-tertiary flex items-center gap-1 hover:underline shrink-0"
          >
            <span>Salida rápida</span>
            <span className="material-symbols-outlined text-[15px]">logout</span>
          </a>
        </div>
      </aside>

      {/* Main Container Widescreen Limit */}
      <div className="w-full max-w-[1440px] mx-auto px-4 md:px-8 lg:px-12 pt-8 md:pt-10 pb-16 flex flex-col gap-12 md:gap-16">
        {/* HERO SECTION (2-Column Widescreen Layout) */}
        <section
          aria-labelledby="hero-heading"
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center relative"
        >
          {/* Decorative Backdrop Glow */}
          <div className="absolute -top-12 -left-16 w-96 h-96 bg-primary-fixed/30 rounded-full blur-3xl pointer-events-none -z-10" />
          <div className="absolute top-1/2 right-0 w-80 h-80 bg-secondary-fixed/40 rounded-full blur-3xl pointer-events-none -z-10" />

          {/* Left Column: Copy & Actions (7 cols) */}
          <div className="lg:col-span-7 flex flex-col items-start gap-4">
            <p className="text-[12px] font-bold uppercase tracking-[0.06em] text-primary">
              Homenaje a Amalia Carvia{' '}
              <span aria-hidden="true" className="mx-1.5 text-outline">
                ·
              </span>{' '}
              <span className="text-on-surface-variant font-semibold">Memoria Histórica</span>
            </p>

            <h1
              id="hero-heading"
              className="text-[34px] leading-[42px] md:text-[44px] md:leading-[52px] lg:text-[48px] lg:leading-[54px] text-primary tracking-[-0.02em] font-extrabold max-w-2xl [text-wrap:balance]"
            >
              Construyendo igualdad, memoria y sororidad.
            </h1>

            <p className="text-[16px] md:text-[18px] leading-[26px] md:leading-[28px] text-on-surface-variant max-w-xl">
              Recuperamos el legado sufragista, librepensador y pedagógico de Amalia Carvia. Un
              tejido vivo de mujeres que sostienen redes de apoyo mutuo, formación crítica, amparo
              jurídico y activismo vecinal frente a las violencias cotidianas.
            </p>

            {/* Actions */}
            <div className="flex flex-wrap items-center gap-3 md:gap-4 pt-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={onOpenJoinModal}
                className="inline-flex items-center justify-center gap-2 h-12 px-7 md:px-8 rounded-lg bg-primary text-on-primary font-semibold text-[15px] shadow-md hover:bg-primary-container transition-all hover:scale-[1.01] active:scale-[0.98] cursor-pointer whitespace-nowrap w-full sm:w-auto"
              >
                <span className="material-symbols-outlined text-[20px]">group_add</span>
                <span>Súmate a la Asociación</span>
              </button>

              <a
                href="#decalogo"
                className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-lg bg-surface-container-high text-primary font-semibold text-[15px] hover:bg-surface-variant transition-colors shadow-sm whitespace-nowrap w-full sm:w-auto"
              >
                <span className="material-symbols-outlined text-[20px]">menu_book</span>
                <span>Leer el Decálogo</span>
              </a>
            </div>
          </div>

          {/* Right Column: Visual Community Photo Card (5 cols) */}
          <div className="lg:col-span-5 relative">
            <div className="relative bg-surface-container rounded-2xl p-3 shadow-xl border border-outline-variant/30 w-full">
              <div className="relative w-full h-[320px] sm:h-[400px] lg:h-[450px] rounded-xl overflow-hidden">
                <SafeImage
                  src={ASSETS.heroHome}
                  alt="Asamblea intergeneracional de mujeres dialogando en un espacio comunitario luminoso"
                  fallbackTitle="Encuentro Comunitario · Amalia Carvia"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/85 via-primary/25 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-5 md:p-6 text-on-primary flex flex-col gap-1.5">
                  <span className="inline-flex self-start items-center gap-1.5 px-2.5 py-1 rounded-md bg-secondary-container text-on-surface text-[11px] font-bold shadow-sm">
                    <span className="material-symbols-outlined text-[14px]">diversity_3</span>
                    <span>Asamblea Abierta Mensual</span>
                  </span>
                  <h2 className="text-[18px] font-bold text-on-primary pt-0.5 leading-snug">
                    Encuentro Comunitario y Espacio de Cuidados
                  </h2>
                  <p className="text-[13px] md:text-[14px] text-primary-fixed leading-snug">
                    Punto de reunión quincenal para asesorías colectivas, redes de escucha y reparto
                    de recursos.
                  </p>
                </div>
              </div>

              {/* Floating Overlapping Badge */}
              <div className="-mt-6 ml-3 sm:ml-4 relative z-10 inline-flex items-center gap-3 bg-surface-container-high px-4 py-2.5 rounded-xl shadow-md border border-outline-variant/30">
                <div className="w-9 h-9 rounded-full bg-secondary-container flex items-center justify-center text-on-surface shrink-0">
                  <span className="material-symbols-outlined text-[19px]">favorite</span>
                </div>
                <div>
                  <p className="text-[13px] text-primary font-bold leading-tight">
                    Círculos de Escucha
                  </p>
                  <p className="text-[11px] text-on-surface-variant font-semibold">
                    Confidenciales y gratuitos
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* MAIN BENTO BODY SECTION: 3/4 Left (Noticias + Invitación + Cita + Agenda Title) & 1/4 Right (Decálogo) */}
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left 9 Columns (3/4 ratio on desktop) */}
          <div className="lg:col-span-9 flex flex-col gap-6">
            {/* ÚLTIMAS NOTICIAS */}
            <section
              aria-labelledby="noticias-heading"
              className="p-5 md:p-8 rounded-2xl shadow-sm flex flex-col justify-between gap-4 border border-outline-variant/30 bg-surface-container-low"
            >
              <div className="flex items-center justify-between pb-3 border-b border-outline-variant/30">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[24px]">
                    campaign
                  </span>
                  <h2
                    id="noticias-heading"
                    className="text-[22px] leading-[30px] text-primary font-bold"
                  >
                    Últimas Noticias
                  </h2>
                </div>
                <span className="text-[12px] font-semibold text-on-surface-variant">
                  Actualidad del movimiento
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
                {/* Featured Story (2/3 width) */}
                <article
                  onClick={() => onOpenNewsModal(featuredNews)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      onOpenNewsModal(featuredNews)
                    }
                  }}
                  className="md:col-span-2 bg-surface-container-lowest rounded-xl flex flex-col justify-between p-5 md:p-6 group hover:shadow-md transition-all border border-outline-variant/25 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2 text-[12px]">
                      <span className="font-bold text-primary">{featuredNews.category}</span>
                      <time className="text-on-surface-variant font-semibold">
                        {featuredNews.date}
                      </time>
                    </div>
                    <h3 className="text-[20px] leading-snug text-primary font-bold group-hover:text-primary-container transition-colors">
                      {featuredNews.title}
                    </h3>
                    <p className="text-[15px] leading-relaxed text-on-surface-variant">
                      {featuredNews.summary}
                    </p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-outline-variant/20 flex items-center justify-between">
                    <span className="text-[13px] text-primary font-bold inline-flex items-center gap-1.5 group-hover:underline">
                      <span>Leer crónica completa</span>
                      <span className="material-symbols-outlined text-[16px]">open_in_new</span>
                    </span>
                    <button
                      type="button"
                      aria-label={
                        bookmarkedIds.includes(featuredNews.id)
                          ? 'Quitar de guardados'
                          : 'Guardar crónica'
                      }
                      onClick={(e) => {
                        e.stopPropagation()
                        onToggleBookmark(featuredNews.id)
                      }}
                      className="text-on-surface-variant hover:text-primary p-1 rounded-md transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[20px]">
                        {bookmarkedIds.includes(featuredNews.id) ? 'bookmark' : 'bookmark_border'}
                      </span>
                    </button>
                  </div>
                </article>

                {/* Más Crónicas Vertical Scroll List (1/3 width) */}
                <div className="md:col-span-1 flex flex-col justify-between bg-surface-container rounded-xl p-3 border border-outline-variant/25">
                  <div className="flex items-center justify-between pb-2 border-b border-outline-variant/20 px-1">
                    <span className="text-[11px] text-secondary uppercase font-bold tracking-wider">
                      Más crónicas
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => scrollContainer(newsScrollRef, -130)}
                        aria-label="Noticia anterior"
                        className="w-7 h-7 rounded-full bg-surface-container-high flex items-center justify-center text-primary hover:bg-primary hover:text-on-primary transition-colors shadow-xs cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[16px]">expand_less</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => scrollContainer(newsScrollRef, 130)}
                        aria-label="Noticia siguiente"
                        className="w-7 h-7 rounded-full bg-surface-container-high flex items-center justify-center text-primary hover:bg-primary hover:text-on-primary transition-colors shadow-xs cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[16px]">expand_more</span>
                      </button>
                    </div>
                  </div>

                  <div
                    ref={newsScrollRef}
                    className="flex flex-col gap-2 overflow-y-auto max-h-[280px] py-2 pr-1 scrollbar-thin-subtle"
                  >
                    {secondaryNews.map((item) => (
                      <article
                        key={item.id}
                        onClick={() => onOpenNewsModal(item)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            onOpenNewsModal(item)
                          }
                        }}
                        className="flex flex-col gap-1 p-3 bg-surface-container-lowest rounded-lg hover:shadow-sm transition-all cursor-pointer border border-outline-variant/20 w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      >
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-primary font-bold">{item.category}</span>
                          <time className="text-on-surface-variant">{item.date}</time>
                        </div>
                        <h4 className="text-[13px] leading-snug text-on-surface font-bold hover:text-primary transition-colors line-clamp-2">
                          {item.title}
                        </h4>
                        <p className="text-[12px] text-on-surface-variant line-clamp-2">
                          {item.summary}
                        </p>
                      </article>
                    ))}
                  </div>

                  <div className="text-center pt-1.5 border-t border-outline-variant/20">
                    <span className="text-[11px] font-semibold text-on-surface-variant">
                      Haz clic en cada ficha para leer
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* INVITATION BANNER + HISTORICAL QUOTE */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {/* Invitation Banner (2 cols) */}
              <section
                id="unete"
                aria-labelledby="invitation-heading"
                className="md:col-span-2 bg-primary text-on-primary p-6 rounded-2xl shadow-lg flex flex-col justify-between gap-4 relative overflow-hidden"
              >
                <div className="absolute -right-8 -bottom-8 w-40 h-40 bg-secondary-container/20 rounded-full blur-2xl pointer-events-none" />
                <div className="flex flex-col gap-2 relative z-10">
                  <div className="flex items-center gap-2 text-secondary-container">
                    <span className="material-symbols-outlined text-[22px]">diversity_1</span>
                    <span className="text-[11px] uppercase tracking-widest font-bold">
                      Construcción Colectiva
                    </span>
                  </div>
                  <h3
                    id="invitation-heading"
                    className="text-[20px] font-bold text-on-primary leading-snug"
                  >
                    Tu voz y tu presencia completan nuestra fuerza
                  </h3>
                  <p className="text-[14px] leading-relaxed text-primary-fixed-dim">
                    No importa si dispones de dos horas al mes o quieres implicarte en comisiones
                    permanentes: cada apoyo fortalece el refugio común.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5 pt-1 relative z-10">
                  <button
                    type="button"
                    onClick={onOpenJoinModal}
                    className="flex-1 h-11 px-4 inline-flex items-center justify-center rounded-lg bg-secondary-container text-on-surface font-bold text-[13px] hover:bg-secondary-fixed-dim transition-colors shadow-md cursor-pointer whitespace-nowrap"
                  >
                    Afiliarme a la Asociación
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('contacto', undefined, 'alta-participacion')}
                    className="flex-1 h-11 px-4 inline-flex items-center justify-center rounded-lg bg-primary-container text-on-primary font-semibold text-[13px] hover:bg-surface-tint transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Apoyo Voluntario Puntual
                  </button>
                </div>
              </section>

              {/* Historical Quote Figure (1 col) */}
              <figure className="md:col-span-1 bg-surface-container-high p-6 rounded-2xl shadow-sm flex flex-col justify-between gap-3 border border-outline-variant/30">
                <div className="flex flex-col gap-1.5">
                  <span
                    className="material-symbols-outlined text-secondary-container text-[32px] -mt-1 leading-none select-none"
                    aria-hidden="true"
                  >
                    format_quote
                  </span>
                  <blockquote className="text-[16px] text-primary italic font-serif leading-relaxed">
                    “La emancipación no se pide de rodillas; se conquista debatiendo, amando y
                    actuando en común.”
                  </blockquote>
                </div>
                <figcaption className="text-[12px] text-on-surface-variant font-semibold pt-2.5 border-t border-outline-variant/30">
                  Cuadernos de Amalia Carvia (1904)
                </figcaption>
              </figure>
            </div>

            {/* AGENDA HEADING STRIP */}
            <div className="flex flex-col justify-end gap-1 pt-2">
              <div className="inline-flex items-center gap-2 text-secondary font-bold text-[13px]">
                <span className="material-symbols-outlined text-[20px]">calendar_month</span>
                <span className="uppercase tracking-wider">Actividades y Asambleas</span>
              </div>
              <h2
                id="agenda-heading"
                className="text-[28px] md:text-[36px] leading-tight text-primary font-bold tracking-tight"
              >
                Agenda de {currentMonth.name} {currentMonth.year}
              </h2>
              <p className="text-[16px] text-on-surface-variant max-w-2xl">
                Encuentros abiertos, talleres formativos y asambleas de coordinación vecinal.
              </p>
            </div>
          </div>

          {/* Right 3 Columns (1/4 ratio on desktop): NUESTRO DECÁLOGO */}
          <section
            id="decalogo"
            aria-labelledby="decalogo-heading"
            className="lg:col-span-3 p-5 md:p-6 rounded-2xl shadow-sm flex flex-col border border-outline-variant/30 justify-between gap-4 bg-surface-container-low"
          >
            <div className="flex items-center justify-between pb-3 border-b border-outline-variant/30">
              <div className="flex flex-col gap-0.5">
                <div className="inline-flex items-center gap-1 text-secondary text-[11px] font-bold uppercase tracking-wider">
                  <span className="material-symbols-outlined text-[18px]">auto_stories</span>
                  <span>Principios</span>
                </div>
                <h2
                  id="decalogo-heading"
                  className="text-[22px] leading-tight text-primary font-bold"
                >
                  Nuestro Decálogo
                </h2>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => scrollContainer(decalogoScrollRef, -240)}
                  aria-label="Principio anterior"
                  className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-primary hover:bg-primary hover:text-on-primary transition-colors shadow-xs cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]">arrow_upward</span>
                </button>
                <button
                  type="button"
                  onClick={() => scrollContainer(decalogoScrollRef, 240)}
                  aria-label="Principio siguiente"
                  className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-primary hover:bg-primary hover:text-on-primary transition-colors shadow-xs cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]">arrow_downward</span>
                </button>
              </div>
            </div>

            <p className="text-[14px] text-on-surface-variant leading-snug">
              Diez compromisos innegociables que vertebran cada una de nuestras asambleas,
              asesoramientos y proyectos de incidencia barrial.
            </p>

            <div
              ref={decalogoScrollRef}
              className="flex flex-col gap-3 overflow-y-auto max-h-[580px] pr-1 scrollbar-thin-subtle flex-1"
            >
              {DECALOGO_ITEMS.map((item) => {
                const isExpanded = expandedPrinciple === item.number
                return (
                  // biome-ignore lint/a11y/useSemanticElements: tarjeta desplegable con contenido en bloque; tiene rol, foco y teclado
                  <div
                    key={item.number}
                    onClick={() => setExpandedPrinciple(isExpanded ? null : item.number)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        setExpandedPrinciple(isExpanded ? null : item.number)
                      }
                    }}
                    role="button"
                    tabIndex={0}
                    aria-expanded={isExpanded}
                    className="bg-surface-container-lowest p-4 rounded-xl shadow-xs border border-outline-variant/25 flex flex-col gap-2 shrink-0 cursor-pointer hover:border-primary/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <div className="flex items-center justify-between">
                      <span className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center text-[13px] font-bold tabular-nums">
                        {item.number}
                      </span>
                      <span className="material-symbols-outlined text-secondary-container text-[22px]">
                        {item.icon}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-[16px] text-primary font-bold mb-1 leading-snug">
                        {item.title}
                      </h3>
                      <p className="text-[13px] text-on-surface-variant leading-relaxed">
                        {item.description}
                      </p>
                      {isExpanded && (
                        <p className="text-[13px] text-primary font-medium mt-2 pt-2 border-t border-outline-variant/20 leading-relaxed">
                          {item.detail}
                        </p>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-outline-variant/20 text-[11px] font-bold text-on-surface-variant">
              <span>10 principios</span>
              <span className="inline-flex items-center gap-1 text-primary">
                <span className="material-symbols-outlined text-[16px]">swipe_vertical</span>
                <span>Toca o desplaza</span>
              </span>
            </div>
          </section>
        </div>

        {/* INTERACTIVE AGENDA SECTION */}
        <section aria-labelledby="agenda-heading" className="flex flex-col gap-6 w-full">
          <div className="p-5 md:p-8 rounded-2xl shadow-sm w-full bg-surface-container-low border border-outline-variant/30 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-stretch">
            {/* Monthly Calendar Widget (5 cols) */}
            <div className="lg:col-span-5 bg-surface-container p-5 md:p-6 rounded-xl border border-outline-variant/30 flex flex-col gap-4 shadow-xs">
              <div className="flex items-center justify-between pb-2 border-b border-outline-variant/20">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[20px]">
                    calendar_month
                  </span>
                  <h3 className="text-[20px] text-primary font-bold">
                    {currentMonth.name} {currentMonth.year}
                  </h3>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleChangeMonth(-1)}
                    disabled={monthIdx === 0}
                    aria-label="Mes anterior"
                    className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center text-primary hover:bg-primary hover:text-on-primary transition-colors shadow-xs disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <span className="material-symbols-outlined text-[18px]">chevron_left</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleChangeMonth(1)}
                    disabled={monthIdx === CALENDAR_MONTHS.length - 1}
                    aria-label="Mes siguiente"
                    className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center text-primary hover:bg-primary hover:text-on-primary transition-colors shadow-xs disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <span className="material-symbols-outlined text-[18px]">chevron_right</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 text-center text-[11px] font-bold text-on-surface-variant pb-1">
                <span>L</span>
                <span>M</span>
                <span>X</span>
                <span>J</span>
                <span>V</span>
                <span>S</span>
                <span>D</span>
              </div>

              <div className="grid grid-cols-7 gap-1 text-center text-[14px] tabular-nums">
                {leadingDays.map((day) => (
                  <span key={`prev-${day}`} className="p-2 text-outline-variant">
                    {day}
                  </span>
                ))}

                {currentDays.map((day) => {
                  const eventForDay = monthEvents.find((ev) => ev.day === day)
                  const isSelected =
                    selectedEvent.day === day &&
                    selectedEvent.monthIndex === currentMonth.monthIndex

                  if (eventForDay) {
                    return (
                      <div key={day} className="flex items-center justify-center p-0.5">
                        <button
                          type="button"
                          onClick={() => setSelectedDay(day)}
                          aria-label={`${day} de ${currentMonth.name}: ${eventForDay.title}`}
                          aria-pressed={isSelected}
                          className={`w-9 h-9 rounded-full font-bold flex items-center justify-center transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-primary text-on-primary shadow-md scale-105'
                              : 'bg-primary-fixed text-primary hover:bg-primary hover:text-on-primary'
                          }`}
                        >
                          {day}
                        </button>
                      </div>
                    )
                  }

                  return (
                    <span key={day} className="p-2 text-on-surface">
                      {day}
                    </span>
                  )
                })}

                {trailingDays.map((day) => (
                  <span key={`next-${day}`} className="p-2 text-outline-variant">
                    {day}
                  </span>
                ))}
              </div>

              <div className="pt-2 border-t border-outline-variant/20 flex items-center justify-between text-[12px] text-on-surface-variant">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-primary inline-block" />
                  <span>Evento seleccionado</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-primary-fixed inline-block" />
                  <span>Días con actividad</span>
                </span>
              </div>
            </div>

            {/* Selected Event Detail Card (7 cols) */}
            <div className="lg:col-span-7 flex flex-col justify-between p-6 md:p-8 bg-surface-container-lowest rounded-xl border border-outline-variant/30 shadow-sm">
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-secondary-fixed text-on-secondary-fixed text-[13px] font-bold">
                    <span className="material-symbols-outlined text-[18px]">event_available</span>
                    <span>{selectedEvent.tag}</span>
                  </div>
                  <span className="text-[12px] text-primary font-bold">
                    {selectedEvent.dateLabel}
                  </span>
                </div>

                <h3 className="text-[20px] md:text-[22px] text-primary font-bold pt-1 tabular-nums">
                  {selectedEvent.time}
                </h3>
                <h4 className="text-[24px] md:text-[28px] leading-tight text-on-surface font-bold">
                  {selectedEvent.title}
                </h4>

                <div className="flex items-start gap-2 text-on-surface-variant text-[15px] pt-1">
                  <span className="material-symbols-outlined text-secondary text-[20px] shrink-0 mt-0.5">
                    location_on
                  </span>
                  <span>{selectedEvent.location}</span>
                </div>

                <p className="text-[15px] md:text-[16px] text-on-surface-variant pt-1 leading-relaxed">
                  {selectedEvent.description}
                </p>
              </div>

              <div className="pt-5 flex items-center justify-between flex-wrap gap-4 border-t border-outline-variant/20 mt-6">
                <div className="flex items-center gap-2 text-on-surface-variant text-[13px] font-semibold">
                  <span className="material-symbols-outlined text-primary text-[20px]">
                    check_circle
                  </span>
                  <span>{selectedEvent.note}</span>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate('contacto', undefined, 'info')}
                  className="inline-flex items-center gap-2 h-12 px-6 md:px-7 rounded-lg bg-primary text-on-primary font-semibold text-[15px] hover:bg-primary-container transition-all shadow-md cursor-pointer whitespace-nowrap"
                >
                  <span>Más info, contáctanos</span>
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* BOTTOM CALLOUT: TRANSPARENCY & ALLIES */}
        <section
          aria-labelledby="transparency-heading"
          className="w-full bg-surface-container-low p-6 md:p-8 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-sm border border-outline-variant/25"
        >
          <div className="flex flex-col gap-1 max-w-2xl">
            <span className="text-[11px] text-secondary uppercase font-bold tracking-wider">
              Compromiso Ético
            </span>
            <h3
              id="transparency-heading"
              className="text-[18px] md:text-[20px] text-primary font-bold"
            >
              Asociación Autogestionada, Democrática y Transparente
            </h3>
            <p className="text-[14px] text-on-surface-variant leading-relaxed">
              Publicamos nuestras actas de asamblea, rendición de cuentas e informes de impacto
              trimestralmente para garantizar la total independencia de cualquier tutela partidista.
            </p>
          </div>
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('nosotras', 'transparencia')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-surface-container-high text-primary font-semibold text-[14px] hover:bg-surface-variant transition-colors shadow-sm border border-outline-variant/30 cursor-pointer whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]">description</span>
              <span>Portal de Transparencia</span>
            </button>
          </div>
        </section>
      </div>
      <NewsReaderModal
        article={activeNews}
        isBookmarked={activeNews ? bookmarkedIds.includes(activeNews.id) : false}
        onToggleBookmark={onToggleBookmark}
        onClose={() => setActiveNews(null)}
      />
    </div>
  )
}
