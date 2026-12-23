import { ContactForm, type ContactFormProps } from '../components/contacto/ContactForm'
import { IslandRoot } from './IslandRoot'

/** Isla del formulario de contacto (página Contacto). */
export default function ContactFormIsland(props: ContactFormProps) {
  return (
    <IslandRoot>
      <ContactForm {...props} />
    </IslandRoot>
  )
}
