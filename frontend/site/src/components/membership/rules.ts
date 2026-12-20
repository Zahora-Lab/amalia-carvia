import type { Rule } from 'antd/es/form'
import { useTranslation } from 'react-i18next'
import { validateDniNie, validateEmail, validateIban } from '../../lib/validators'

/** Reglas de Ant Design para el alta: los validadores puros de `lib/validators` con textos de i18n. */
export function useMembershipRules() {
  const { t } = useTranslation()

  const required = (message: string): Rule[] => [{ required: true, whitespace: true, message }]

  const check =
    (validate: (value: string) => string | null): Rule =>
    () => ({
      validator: (_, value: string | undefined) => {
        const error = validate(value ?? '')
        return error ? Promise.reject(new Error(error)) : Promise.resolve()
      },
    })

  return {
    firstName: required(t('membership.fields.firstName.required')),
    lastName: required(t('membership.fields.lastName.required')),
    phone: required(t('membership.fields.phone.required')),
    address: required(t('membership.fields.address.required')),
    document: [
      check((value) => {
        const error = validateDniNie(value)
        return error && t(`membership.errors.document.${error}`)
      }),
    ],
    email: [
      check((value) => {
        const error = validateEmail(value)
        return error && t(`membership.errors.email.${error}`)
      }),
    ],
    iban: [
      check((value) => {
        const error = validateIban(value)
        if (!error) return null
        return error.code === 'length'
          ? t('membership.errors.iban.length', error)
          : t(`membership.errors.iban.${error.code}`)
      }),
    ],
  } satisfies Record<string, Rule[]>
}
