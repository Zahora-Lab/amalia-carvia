import { t } from '../i18n'
import type { BlockId } from './catalog'

/** Textos del panel que se buscan por id. `labels.test.ts` comprueba que existen todos. */
export const blockTitle = (id: BlockId) => t(`cms.blocks.${id}.title`)
export const blockHelp = (id: BlockId) => t(`cms.blocks.${id}.help`)
export const fieldLabel = (name: string) => t(`cms.fields.${name}` as 'cms.fields.title')
export const optionLabel = (value: string) => t(`cms.options.${value}` as 'cms.options.taller')
