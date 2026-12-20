import { Form } from 'antd'
import { useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { pageHref } from '../../lib/links'
import { SuccessPanel } from '../ui/feedback/SuccessPanel'
import { ActionButton } from '../ui/form/ActionButton'
import { Modal } from '../ui/overlay/Modal'
import { MembershipForm } from './MembershipForm'
import styles from './MembershipModal.module.css'
import type { MembershipValues } from './types'

interface MembershipModalProps {
  open: boolean
  onClose: () => void
}

/** Alta de socia: modal de Ant Design con el formulario y, al enviarlo, la confirmación. */
export function MembershipModal({ open, onClose }: MembershipModalProps) {
  const { t } = useTranslation()
  const [form] = Form.useForm<MembershipValues>()
  const [submitted, setSubmitted] = useState<MembershipValues | null>(null)
  const [showErrorSummary, setShowErrorSummary] = useState(false)

  const close = () => {
    onClose()
    setSubmitted(null)
    setShowErrorSummary(false)
  }

  // Aún no hay API de altas: la solicitud se confirma en pantalla y no sale del navegador.
  const handleFinish = (values: MembershipValues) => {
    setShowErrorSummary(false)
    setSubmitted(values)
  }

  return (
    <Modal
      open={open}
      onClose={close}
      title={t('membership.title')}
      subtitle={t('membership.subtitle')}
      media={<img src="/icons/alta-socia.svg" alt="" width="48" height="48" />}
      footer={
        submitted ? null : (
          <div className={styles.footer}>
            <a href={pageHref('contacto')} className={styles.help}>
              {t('membership.actions.help')}
            </a>
            <div className={styles.actions}>
              <ActionButton variant="text" onClick={close}>
                {t('membership.actions.cancel')}
              </ActionButton>
              <ActionButton icon="check_circle" onClick={() => form.submit()}>
                {t('membership.actions.submit')}
              </ActionButton>
            </div>
          </div>
        )
      }
    >
      {submitted ? (
        <SuccessPanel
          title={t('membership.success.title')}
          action={<ActionButton onClick={close}>{t('membership.actions.back')}</ActionButton>}
        >
          {/* Los valores los escribió la persona: se escapan para que no se lean como etiquetas. */}
          <Trans
            i18nKey="membership.success.text"
            shouldUnescape
            tOptions={{ interpolation: { escapeValue: true } }}
            values={{
              name: `${submitted.firstName} ${submitted.lastName}`,
              amount: submitted.quota,
              quota: t(`membership.quota.options.${submitted.quota}.description`).toLowerCase(),
              email: submitted.email,
            }}
          />
        </SuccessPanel>
      ) : (
        <MembershipForm
          form={form}
          showErrorSummary={showErrorSummary}
          onFinish={handleFinish}
          onFinishFailed={() => setShowErrorSummary(true)}
          onValuesChange={() => setShowErrorSummary(false)}
        />
      )}
    </Modal>
  )
}
