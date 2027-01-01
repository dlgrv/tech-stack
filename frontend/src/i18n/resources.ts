import type { UiLabels } from '../ui'
import account from './locales/en/account.json'
import catalog from './locales/en/catalog.json'
import common from './locales/en/common.json'
import profile from './locales/en/profile.json'
import ui from './locales/en/ui.json'
import ruAccount from './locales/ru/account.json'
import ruCatalog from './locales/ru/catalog.json'
import ruCommon from './locales/ru/common.json'
import ruProfile from './locales/ru/profile.json'
import ruUi from './locales/ru/ui.json'

const en = { common, catalog, profile, account, ui: ui satisfies UiLabels }
type Bundle = { [N in keyof typeof en]: Omit<(typeof en)[N], `${string}_one`> }
export const resources = {
  en,
  ru: { common: ruCommon, catalog: ruCatalog, profile: ruProfile, account: ruAccount, ui: ruUi },
} satisfies Record<string, Bundle>

export type Language = keyof typeof resources
export const languages = Object.keys(resources) as Language[]
export const defaultLanguage: Language = 'en'

export function languageOf(value: string | null | undefined): Language {
  return languages.find(lang => lang === value) ?? defaultLanguage
}

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'common'
    resources: typeof en
    strictKeyChecks: true
  }
}
