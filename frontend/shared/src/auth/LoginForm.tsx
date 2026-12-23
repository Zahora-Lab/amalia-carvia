import { Alert, Button, Form, Input } from 'antd'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { requestLoginLink } from './store'

interface LoginValues {
  email: string
}

type Status = 'idle' | 'sending' | 'sent' | 'error'

/** Acceso sin contraseña: pide un enlace que llega por correo y vuelve a `redirectTo`. */
export function LoginForm({ redirectTo }: { redirectTo: string }) {
  const { t } = useTranslation()
  const [status, setStatus] = useState<Status>('idle')

  const onFinish = async ({ email }: LoginValues) => {
    setStatus('sending')
    try {
      await requestLoginLink(email.trim(), redirectTo)
      setStatus('sent')
    } catch {
      setStatus('error')
    }
  }

  return (
    <Form<LoginValues> layout="vertical" requiredMark={false} onFinish={onFinish}>
      <Form.Item
        label={t('auth.email')}
        name="email"
        rules={[
          { required: true, message: t('auth.emailRequired') },
          { type: 'email', transform: (value) => value?.trim(), message: t('auth.emailInvalid') },
        ]}
      >
        <Input type="email" autoComplete="email" inputMode="email" />
      </Form.Item>
      <Button type="primary" htmlType="submit" block loading={status === 'sending'}>
        {t(status === 'sent' ? 'auth.resend' : 'auth.sendLink')}
      </Button>
      {status === 'sent' && (
        <Alert
          type="success"
          showIcon
          role="status"
          title={t('auth.sentTitle')}
          description={t('auth.sentText')}
          style={{ marginTop: 16 }}
        />
      )}
      {status === 'error' && (
        <Alert
          type="error"
          showIcon
          role="alert"
          title={t('auth.sendError')}
          style={{ marginTop: 16 }}
        />
      )}
    </Form>
  )
}
