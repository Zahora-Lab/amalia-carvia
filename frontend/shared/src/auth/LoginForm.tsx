import { Alert, Button, Form, Input } from 'antd'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { requestLoginLink, signIn } from './store'

interface LoginValues {
  email: string
  password?: string
}

type Mode = 'password' | 'link'
type Status = 'idle' | 'sending' | 'sent' | 'wrong' | 'error'

/**
 * Acceso con correo y contraseña. La primera vez, o si se ha olvidado, se entra con un enlace que
 * llega por correo y vuelve a `redirectTo`.
 */
export function LoginForm({ redirectTo }: { redirectTo: string }) {
  const { t } = useTranslation()
  const [mode, setMode] = useState<Mode>('password')
  const [status, setStatus] = useState<Status>('idle')
  const withPassword = mode === 'password'

  const onFinish = async ({ email, password = '' }: LoginValues) => {
    setStatus('sending')
    try {
      if (withPassword) {
        // Si entra, la sesión cambia y esta pantalla desaparece sola.
        setStatus((await signIn(email.trim(), password)) ? 'idle' : 'wrong')
      } else {
        await requestLoginLink(email.trim(), redirectTo)
        setStatus('sent')
      }
    } catch {
      setStatus('error')
    }
  }

  const switchMode = () => {
    setMode(withPassword ? 'link' : 'password')
    setStatus('idle')
  }

  const submitLabel = withPassword
    ? 'auth.signIn'
    : status === 'sent'
      ? 'auth.resend'
      : 'auth.sendLink'

  return (
    <Form<LoginValues> layout="vertical" requiredMark={false} onFinish={onFinish}>
      <p style={{ marginBottom: 16 }}>{t(withPassword ? 'auth.lead' : 'auth.linkLead')}</p>
      <Form.Item
        label={t('auth.email')}
        name="email"
        rules={[
          { required: true, message: t('auth.emailRequired') },
          { type: 'email', transform: (value) => value?.trim(), message: t('auth.emailInvalid') },
        ]}
      >
        <Input type="email" autoComplete="username" inputMode="email" />
      </Form.Item>
      {withPassword && (
        <Form.Item
          label={t('auth.password')}
          name="password"
          rules={[{ required: true, message: t('auth.passwordRequired') }]}
        >
          <Input.Password autoComplete="current-password" />
        </Form.Item>
      )}
      <Button type="primary" htmlType="submit" block loading={status === 'sending'}>
        {t(submitLabel)}
      </Button>
      <Button type="link" block onClick={switchMode} style={{ marginTop: 8 }}>
        {t(withPassword ? 'auth.useLink' : 'auth.usePassword')}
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
      {(status === 'wrong' || status === 'error') && (
        <Alert
          type="error"
          showIcon
          role="alert"
          title={t(
            status === 'wrong'
              ? 'auth.wrongPassword'
              : withPassword
                ? 'auth.signInError'
                : 'auth.sendError',
          )}
          style={{ marginTop: 16 }}
        />
      )}
    </Form>
  )
}
