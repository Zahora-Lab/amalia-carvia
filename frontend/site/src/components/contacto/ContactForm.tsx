import { Col, Form, Row } from 'antd'
import { useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { SuccessPanel } from '../ui/feedback/SuccessPanel'
import { ActionButton } from '../ui/form/ActionButton'
import { CheckboxField } from '../ui/form/CheckboxField'
import { ChoiceGroup } from '../ui/form/ChoiceGroup'
import { FormShell } from '../ui/form/FormShell'
import { SelectField } from '../ui/form/SelectField'
import { TextAreaField } from '../ui/form/TextAreaField'
import { TextField } from '../ui/form/TextField'
import { MaterialIcon } from '../ui/icons/MaterialIcon'
import styles from './ContactForm.module.css'

const PREFERENCES = ['email', 'whatsapp', 'phone'] as const

interface ContactValues {
  name: string
  reach: string
  reason?: string
  preference: (typeof PREFERENCES)[number]
  message: string
  consent: boolean
}

/** Textos y motivos que se editan desde el CMS (bloque `contacto.form`). */
export interface ContactFormProps {
  reasons: { value: string; label: string }[]
  successTitle: string
  successText: string
}

/** Motivo que llega en la URL (`/contacto/?motivo=…`) desde otros botones de la web. */
function reasonFromUrl(reasons: ContactFormProps['reasons']): string | undefined {
  const value = new URLSearchParams(window.location.search).get('motivo')
  return reasons.find((reason) => reason.value === value)?.value
}

/** Formulario de contacto confidencial. */
export function ContactForm({ reasons, successTitle, successText }: ContactFormProps) {
  const { t } = useTranslation()
  const [form] = Form.useForm<ContactValues>()
  const [submitted, setSubmitted] = useState(false)

  const required = (message: string) => [{ required: true, whitespace: true, message }]

  // Aún no hay API de contacto: el mensaje se confirma en pantalla y no sale del navegador.
  const handleFinish = () => {
    setSubmitted(true)
    form.resetFields()
  }

  if (submitted) {
    return (
      <SuccessPanel
        icon="task_alt"
        title={successTitle}
        action={
          <ActionButton variant="link" onClick={() => setSubmitted(false)}>
            {t('contacto.form.sendAnother')}
          </ActionButton>
        }
      >
        {successText}
      </SuccessPanel>
    )
  }

  return (
    <FormShell<ContactValues>
      form={form}
      name="contacto"
      initialValues={{ preference: 'email', consent: false, reason: reasonFromUrl(reasons) }}
      onFinish={handleFinish}
    >
      <Row gutter={16}>
        <Col xs={24} md={12}>
          <TextField
            name="name"
            icon="badge"
            label={t('contacto.form.name.label')}
            hint={t('contacto.form.name.extra')}
            placeholder={t('contacto.form.name.placeholder')}
            autoComplete="nickname"
            rules={required(t('contacto.form.name.required'))}
          />
        </Col>
        <Col xs={24} md={12}>
          <TextField
            name="reach"
            icon="alternate_email"
            label={t('contacto.form.reach.label')}
            hint={<span className={styles.required}>*</span>}
            placeholder={t('contacto.form.reach.placeholder')}
            rules={required(t('contacto.form.reach.required'))}
          />
        </Col>
      </Row>

      <SelectField
        name="reason"
        icon="tune"
        label={t('contacto.form.reason.label')}
        placeholder={t('contacto.form.reason.placeholder')}
        options={reasons}
        rules={[{ required: true, message: t('contacto.form.reason.required') }]}
      />

      <ChoiceGroup
        name="preference"
        variant="compact"
        label={t('contacto.form.preference.label')}
        options={PREFERENCES.map((preference) => ({
          value: preference,
          title: t(`contacto.form.preference.options.${preference}`),
        }))}
      />

      <TextAreaField
        name="message"
        label={t('contacto.form.message.label')}
        hint={t('contacto.form.message.extra')}
        placeholder={t('contacto.form.message.placeholder')}
        rules={required(t('contacto.form.message.required'))}
      />

      <CheckboxField name="consent" boxed requiredMessage={t('contacto.form.consent.required')}>
        <Trans i18nKey="contacto.form.consent.label" />
      </CheckboxField>

      <div className={styles.footer}>
        <span className={styles.responseTime}>
          <MaterialIcon name="check_circle" size={16} className={styles.responseIcon} />
          {t('contacto.form.responseTime')}
        </span>
        <ActionButton htmlType="submit" icon="send">
          {t('contacto.form.submit')}
        </ActionButton>
      </div>
    </FormShell>
  )
}
