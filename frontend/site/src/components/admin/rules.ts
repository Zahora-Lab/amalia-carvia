import type { Rule } from 'antd/es/form'
import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import type { FieldSpec } from '../../cms/catalog'

/** Longitudes máximas, iguales a las de `backend/app/modules/cms/catalog.py`. */
const MAX_LENGTH: Partial<Record<FieldSpec['type'], number>> = { text: 300, textarea: 5000 }

/** Reglas de un campo según el catálogo. La API vuelve a validar todo. */
export function useRules() {
  const { t } = useTranslation()
  return useCallback(
    ({ type, required, max = MAX_LENGTH[type] }: FieldSpec): Rule[] => {
      const list: Rule[] = []
      if (required) {
        list.push({ required: true, whitespace: true, message: t('cms.rules.required') })
      }
      if (max && type in MAX_LENGTH) list.push({ max, message: t('cms.rules.tooLong', { max }) })
      if (type === 'email') list.push({ type: 'email', message: t('cms.rules.email') })
      if (type === 'url') {
        list.push({ pattern: /^https:\/\/[^\s\\<>"']+$/, message: t('cms.rules.url') })
      }
      if (type === 'phone') {
        list.push({ pattern: /^\+?[0-9 ]{6,20}$/, message: t('cms.rules.phone') })
      }
      return list
    },
    [t],
  )
}
