import { Col, Form, type FormInstance, Row } from 'antd'
import { Trans, useTranslation } from 'react-i18next'
import { formatIban, normalizeDocument } from '../../lib/validators'
import { Notice } from '../ui/feedback/Notice'
import { CheckboxField } from '../ui/form/CheckboxField'
import { ChoiceGroup } from '../ui/form/ChoiceGroup'
import { FormSection } from '../ui/form/FormSection'
import { FormShell } from '../ui/form/FormShell'
import { TextField } from '../ui/form/TextField'
import { MaterialIcon } from '../ui/icons/MaterialIcon'
import { SectionSteps } from '../ui/navigation/SectionSteps'
import { sectionProgress } from './progress'
import { useMembershipRules } from './rules'
import { ContactDataIcon, PersonalDataIcon } from './SectionIcons'
import { INITIAL_VALUES, type MembershipValues, QUOTAS, SECTIONS, type SectionKey } from './types'

interface MembershipFormProps {
  form: FormInstance<MembershipValues>
  showErrorSummary: boolean
  onFinish: (values: MembershipValues) => void
  onFinishFailed: () => void
  onValuesChange: () => void
}

const sectionId = (key: SectionKey) => `alta-${key}`

/** Formulario de alta de socia en cuatro secciones, con índice que marca las completas. */
export function MembershipForm({
  form,
  showErrorSummary,
  onFinish,
  onFinishFailed,
  onValuesChange,
}: MembershipFormProps) {
  const { t } = useTranslation()
  const rules = useMembershipRules()
  const values = Form.useWatch([], form) ?? INITIAL_VALUES
  const progress = sectionProgress(values)

  return (
    <FormShell<MembershipValues>
      form={form}
      name="alta-socia"
      initialValues={INITIAL_VALUES}
      onFinish={onFinish}
      onFinishFailed={onFinishFailed}
      onValuesChange={onValuesChange}
    >
      <SectionSteps
        ariaLabel={t('membership.stepsAria')}
        steps={SECTIONS.map((key) => ({
          key,
          title: t(`membership.steps.${key}`),
          done: progress[key],
        }))}
        onSelect={(key) =>
          document
            .getElementById(sectionId(key as SectionKey))
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      />

      <FormSection
        id={sectionId('identity')}
        title={t('membership.sections.identity')}
        icon={<PersonalDataIcon />}
      >
        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <TextField
              name="firstName"
              label={`${t('membership.fields.firstName.label')} *`}
              placeholder={t('membership.fields.firstName.placeholder')}
              autoComplete="given-name"
              rules={rules.firstName}
            />
          </Col>
          <Col xs={24} sm={12}>
            <TextField
              name="lastName"
              label={`${t('membership.fields.lastName.label')} *`}
              placeholder={t('membership.fields.lastName.placeholder')}
              autoComplete="family-name"
              rules={rules.lastName}
            />
          </Col>
          <Col span={24}>
            <TextField
              name="document"
              label={`${t('membership.fields.document.label')} *`}
              placeholder={t('membership.fields.document.placeholder')}
              maxLength={12}
              normalize={normalizeDocument}
              validateOnBlur
              rules={rules.document}
            />
          </Col>
        </Row>
      </FormSection>

      <FormSection
        id={sectionId('contact')}
        title={t('membership.sections.contact')}
        icon={<ContactDataIcon />}
      >
        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <TextField
              name="email"
              type="email"
              label={`${t('membership.fields.email.label')} *`}
              placeholder={t('membership.fields.email.placeholder')}
              autoComplete="email"
              validateOnBlur
              rules={rules.email}
            />
          </Col>
          <Col xs={24} sm={12}>
            <TextField
              name="phone"
              type="tel"
              label={`${t('membership.fields.phone.label')} *`}
              placeholder={t('membership.fields.phone.placeholder')}
              autoComplete="tel"
              rules={rules.phone}
            />
          </Col>
          <Col span={24}>
            <TextField
              name="address"
              label={`${t('membership.fields.address.label')} *`}
              placeholder={t('membership.fields.address.placeholder')}
              autoComplete="street-address"
              rules={rules.address}
            />
          </Col>
        </Row>
      </FormSection>

      <FormSection
        id={sectionId('quota')}
        title={t('membership.sections.quota')}
        icon={<MaterialIcon name="payments" />}
        description={t('membership.quota.intro')}
      >
        <ChoiceGroup
          name="quota"
          ariaLabel={t('membership.quota.aria')}
          options={QUOTAS.map((quota) => ({
            value: quota,
            title: t(`membership.quota.options.${quota}.title`),
            description: t(`membership.quota.options.${quota}.description`),
          }))}
        />
        <TextField
          name="iban"
          label={`${t('membership.fields.iban.label')} *`}
          placeholder={t('membership.fields.iban.placeholder')}
          autoComplete="off"
          normalize={formatIban}
          validateOnBlur
          monospace
          rules={rules.iban}
        />
        <Notice tone="info" icon={<MaterialIcon name="verified_user" />}>
          {t('membership.quota.note')}
        </Notice>
      </FormSection>

      <FormSection
        id={sectionId('commitment')}
        title={t('membership.sections.commitment')}
        icon={<MaterialIcon name="verified" />}
      >
        <CheckboxField
          name="acceptDecalogo"
          requiredMessage={t('membership.consents.decalogoRequired')}
        >
          <Trans i18nKey="membership.consents.decalogo" /> *
        </CheckboxField>
        <CheckboxField name="acceptRgpd" requiredMessage={t('membership.consents.rgpdRequired')}>
          {t('membership.consents.rgpd')} *
        </CheckboxField>
        <CheckboxField name="acceptNewsletter">{t('membership.consents.newsletter')}</CheckboxField>
      </FormSection>

      {showErrorSummary && <Notice tone="error">{t('membership.errors.summary')}</Notice>}
    </FormShell>
  )
}
