import { Result } from 'antd'
import { useTranslation } from 'react-i18next'

export function ErrorFallback({ eventId }: { eventId?: string | null }) {
  const { t } = useTranslation()
  return (
    <Result
      status="error"
      title={
        eventId ? t('common.unexpectedError', { requestId: eventId }) : t('common.genericError')
      }
    />
  )
}
