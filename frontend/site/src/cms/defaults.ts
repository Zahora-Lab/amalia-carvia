import { SOCIAL_NETWORKS } from '../data/contacto'
import { AGENDA_EVENTS, DECALOGO, HERO_IMAGE, NEWS } from '../data/home'
import { CAROUSEL_SLIDES, COMMISSIONS, DOCUMENTS, PILLARS, PORTRAIT_IMAGE } from '../data/nosotras'
import { CONTACT_REASONS } from '../data/site'
import { t } from '../i18n'
import { type BlockContent, type BlockId, completeContent, type MediaItem } from './catalog'
import { type CollectionItem, type CollectionName, completeItem } from './collections'

/**
 * Contenido inicial de cada bloque: los textos de i18n y las imágenes de `src/data`. Es lo que se
 * ve (y lo que el panel ofrece para editar) hasta que alguien guarda ese bloque por primera vez.
 */

const photo = (src: string, alt: string, title = '', subtitle = ''): MediaItem => ({
  type: 'image',
  src,
  alt,
  title,
  subtitle,
})

const heroPhoto = () => photo(HERO_IMAGE, t('home.hero.photoAlt'))

type Defaults = { [Id in BlockId]: () => object }

const DEFAULTS: Defaults = {
  'home.hero': () => ({
    eyebrow: t('home.hero.eyebrow'),
    eyebrowSecondary: t('home.hero.eyebrowSecondary'),
    title: t('home.hero.title'),
    lead: t('home.hero.lead'),
  }),
  'home.photo': () => ({
    media: [heroPhoto()],
    photoTitle: t('home.hero.photoTitle'),
    photoText: t('home.hero.photoText'),
  }),
  'home.news': () => ({
    title: t('home.news.title'),
    tagline: t('home.news.tagline'),
  }),
  'home.invitation': () => ({
    kicker: t('home.invitation.kicker'),
    title: t('home.invitation.title'),
    text: t('home.invitation.text'),
  }),
  'home.quote': () => t('home.quote', { returnObjects: true }),
  'home.decalogo': () => ({
    title: t('home.decalogo.title'),
    lead: t('home.decalogo.lead'),
    items: DECALOGO.map(({ id }) => ({
      id,
      ...t(`home.decalogo.items.${id}`, { returnObjects: true }),
    })),
  }),
  'home.agenda': () => ({
    kicker: t('home.agenda.kicker'),
    lead: t('home.agenda.lead'),
  }),
  'home.transparency': () => ({
    kicker: t('home.transparency.kicker'),
    title: t('home.transparency.title'),
    text: t('home.transparency.text'),
  }),
  'nosotras.hero': () => ({
    eyebrow: t('nosotras.hero.eyebrow'),
    title: t('nosotras.hero.title'),
    lead: t('nosotras.hero.lead'),
    bioName: t('nosotras.hero.bioName'),
    bioTag: t('nosotras.hero.bioTag'),
    bioText: t('nosotras.hero.bioText'),
    bioQuote: t('nosotras.hero.bioQuote'),
  }),
  'nosotras.portrait': () => ({
    media: [photo(PORTRAIT_IMAGE, t('nosotras.hero.portraitAlt'))],
    portraitKicker: t('nosotras.hero.portraitKicker'),
    portraitName: t('nosotras.hero.portraitName'),
    portraitYears: t('nosotras.hero.portraitYears'),
    portraitSource: t('nosotras.hero.portraitSource'),
    portraitRef: t('nosotras.hero.portraitRef'),
  }),
  'nosotras.purpose': () => ({
    kicker: t('nosotras.purpose.kicker'),
    title: t('nosotras.purpose.title'),
    lead: t('nosotras.purpose.lead'),
    badge: t('nosotras.purpose.badge'),
    items: PILLARS.map(({ id }) => ({
      id,
      ...t(`nosotras.purpose.pillars.${id}`, { returnObjects: true }),
    })),
  }),
  'nosotras.governance': () => ({
    kicker: t('nosotras.governance.kicker'),
    title: t('nosotras.governance.title'),
    lead: t('nosotras.governance.lead'),
    rotationTitle: t('nosotras.governance.rotationTitle'),
    rotationText: t('nosotras.governance.rotationText'),
  }),
  'nosotras.gallery': () => ({
    media: CAROUSEL_SLIDES.map(({ id, src }) => {
      const slide = t(`nosotras.governance.carousel.slides.${id}`, { returnObjects: true })
      return photo(src, slide.alt, slide.title, slide.subtitle)
    }),
  }),
  'nosotras.commissions': () => ({
    title: t('nosotras.governance.commissionsTitle'),
    items: COMMISSIONS.map(({ id }) => ({
      id,
      ...t(`nosotras.governance.commissions.${id}`, { returnObjects: true }),
    })),
  }),
  'nosotras.documents': () => ({
    kicker: t('nosotras.documents.kicker'),
    title: t('nosotras.documents.title'),
    lead: t('nosotras.documents.lead'),
    updated: t('nosotras.documents.updated'),
  }),
  'nosotras.assembly': () => ({
    kicker: t('nosotras.assembly.kicker'),
    title: t('nosotras.assembly.title'),
    lead: t('nosotras.assembly.lead'),
    date: t('nosotras.assembly.date'),
    time: t('nosotras.assembly.time'),
    place: t('nosotras.assembly.place'),
    joinTitle: t('nosotras.assembly.joinTitle'),
    joinText: t('nosotras.assembly.joinText'),
  }),
  'contacto.hero': () => t('contacto.hero', { returnObjects: true }),
  'contacto.reception': () => ({
    kicker: t('contacto.reception.kicker'),
    title: t('contacto.reception.title'),
    text: t('contacto.reception.text'),
    phone: t('contacto.reception.phone'),
    email: t('contacto.reception.email'),
  }),
  'contacto.networks': () => ({
    title: t('contacto.networks.title'),
    tag: t('contacto.networks.tag'),
    text: t('contacto.networks.text'),
    items: SOCIAL_NETWORKS.map(({ id, href }) => ({
      id,
      name: t(`contacto.networks.items.${id}.name`),
      handle: t(`contacto.networks.items.${id}.handle`),
      url: href,
    })),
  }),
  'contacto.form': () => ({
    kicker: t('contacto.form.kicker'),
    title: t('contacto.form.title'),
    text: t('contacto.form.text'),
    successTitle: t('contacto.form.successTitle'),
    successText: t('contacto.form.successText'),
    items: CONTACT_REASONS.map((id) => ({
      id,
      label: t(`contacto.form.reason.options.${id}`),
    })),
  }),
  'contacto.quote': () => t('contacto.quote', { returnObjects: true }),
}

export function defaultContent<Id extends BlockId>(id: Id): BlockContent<Id> {
  return completeContent(id, DEFAULTS[id]())
}

type ItemDefaults = { [Name in CollectionName]: () => { id: string }[] }

/** Ejemplos de noticias, agenda y documentos: solo se ven mientras el CMS está apagado. */
const DEFAULT_ITEMS: ItemDefaults = {
  news: () =>
    NEWS.map(({ photo: withPhoto, ...news }) => ({
      ...news,
      media: withPhoto ? [heroPhoto()] : [],
      ...t(`home.news.items.${news.id}`, { returnObjects: true }),
    })),
  agenda: () =>
    AGENDA_EVENTS.map((event) => ({
      ...event,
      ...t(`home.agenda.events.${event.id}`, { returnObjects: true }),
    })),
  documents: () =>
    DOCUMENTS.map(({ id, type }) => ({
      id,
      type,
      ...t(`nosotras.documents.items.${id}`, { returnObjects: true }),
    })),
}

export function defaultItems<Name extends CollectionName>(name: Name): CollectionItem<Name>[] {
  return DEFAULT_ITEMS[name]().map(({ id, ...content }) => completeItem(name, id, content))
}
