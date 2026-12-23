import { App, Form, Spin, Tag } from 'antd'
import { useTranslation } from 'react-i18next'
import { type Admin, useAddAdmin, useAdmins, useRemoveAdmin } from '../../cms/api'
import { Notice } from '../ui/feedback/Notice'
import { ActionButton } from '../ui/form/ActionButton'
import { FormShell } from '../ui/form/FormShell'
import { TextField } from '../ui/form/TextField'
import styles from './Admin.module.css'
import { formatDate } from './content'
import { useRules } from './rules'

/** Correos con acceso al CMS (solo superadmin). */
export function AdminsPanel() {
  const { t } = useTranslation()
  const { message, modal } = App.useApp()
  const rules = useRules()
  const [form] = Form.useForm<{ email: string }>()
  const admins = useAdmins()
  const add = useAddAdmin()
  const remove = useRemoveAdmin()

  const handleAdd = ({ email }: { email: string }) =>
    add.mutate(email.trim(), {
      onSuccess: (admin) => {
        form.resetFields()
        void message.success(t('cms.admins.added', { email: admin.email }), 8)
      },
      onError: () => void message.error(t('cms.admins.error')),
    })

  const confirmRemove = ({ id, email }: Admin) =>
    modal.confirm({
      title: t('cms.admins.removeTitle', { email }),
      content: t('cms.admins.removeText'),
      okText: t('cms.admins.remove'),
      okButtonProps: { danger: true },
      cancelText: t('common.cancel'),
      onOk: () =>
        remove
          .mutateAsync(id)
          .then(() => void message.success(t('cms.admins.removed', { email })))
          .catch(() => void message.error(t('cms.admins.error'))),
    })

  return (
    <section className={styles.editor}>
      <h2 className={styles.title}>{t('cms.admins.title')}</h2>
      <p className={styles.muted}>{t('cms.admins.lead')}</p>

      <FormShell form={form} name="accesos" onFinish={handleAdd} className={styles.addAdmin}>
        <TextField
          name="email"
          type="email"
          label={t('cms.admins.email')}
          validateOnBlur
          rules={rules({ type: 'email', required: true })}
        />
        <ActionButton htmlType="submit" loading={add.isPending}>
          {t('cms.admins.add')}
        </ActionButton>
      </FormShell>

      {admins.isPending && <Spin />}
      {admins.isError && <Notice tone="error">{t('cms.admins.error')}</Notice>}
      <ul className={styles.admins}>
        {admins.data?.map((admin) => (
          <li key={admin.id}>
            <div>
              <strong>{admin.email}</strong>{' '}
              <Tag color={admin.role === 'superadmin' ? 'purple' : undefined}>
                {t(`cms.admins.role.${admin.role}`)}
              </Tag>
              <p className={styles.muted}>
                {admin.last_sign_in_at
                  ? t('cms.admins.lastSignIn', { date: formatDate(admin.last_sign_in_at) })
                  : t('cms.admins.never')}
              </p>
            </div>
            {admin.role === 'admin' && (
              <ActionButton variant="text" onClick={() => confirmRemove(admin)}>
                {t('cms.admins.remove')}
              </ActionButton>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
