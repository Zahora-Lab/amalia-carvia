import { reportError } from '@repo/shared'
import { changePassword, type PasswordProblem, useAuth } from '@repo/shared/auth'
import { App, Form } from 'antd'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Notice } from '../ui/feedback/Notice'
import { ActionButton } from '../ui/form/ActionButton'
import { FormShell } from '../ui/form/FormShell'
import { PasswordField } from '../ui/form/PasswordField'
import { Modal } from '../ui/overlay/Modal'

/** Lo mismo que exige Supabase (`minimum_password_length` y `password_requirements`). */
const STRONG = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{10,72}$/

interface Values {
  password: string
  repeat: string
}

/** Crear o cambiar la contraseña de la cuenta que ha entrado. */
export function PasswordDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useTranslation()
  const { message } = App.useApp()
  const { user } = useAuth()
  const [form] = Form.useForm<Values>()
  const [saving, setSaving] = useState(false)
  const [problem, setProblem] = useState<PasswordProblem | null>(null)

  const close = () => {
    setProblem(null)
    onClose()
  }

  const handleFinish = async ({ password }: Values) => {
    setSaving(true)
    try {
      const result = await changePassword(password)
      setProblem(result)
      if (result === null) {
        void message.success(t('auth.setPassword.saved'))
        close()
      }
    } catch (error) {
      reportError(error)
      setProblem('failed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal open={open} onClose={close} title={t('auth.setPassword.title')} width={480}>
      <FormShell<Values>
        form={form}
        name="contrasena"
        onFinish={(values) => void handleFinish(values)}
      >
        <p>{t('auth.setPassword.lead')}</p>
        {/* Oculto: así el gestor de contraseñas guarda la clave junto al correo. */}
        <input type="email" autoComplete="username" value={user?.email ?? ''} readOnly hidden />
        <PasswordField
          name="password"
          label={t('auth.setPassword.new')}
          rules={[{ required: true, pattern: STRONG, message: t('auth.setPassword.rule') }]}
        />
        <PasswordField
          name="repeat"
          label={t('auth.setPassword.repeat')}
          dependencies={['password']}
          rules={[
            ({ getFieldValue }) => ({
              validator: async (_, value?: string) => {
                if (value !== getFieldValue('password')) {
                  throw new Error(t('auth.setPassword.mismatch'))
                }
              },
            }),
          ]}
        />
        {problem && <Notice tone="error">{t(`auth.setPassword.${problem}`)}</Notice>}
        <ActionButton htmlType="submit" loading={saving}>
          {t('auth.setPassword.save')}
        </ActionButton>
      </FormShell>
    </Modal>
  )
}
