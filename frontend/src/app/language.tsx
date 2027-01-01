import { type ReactNode, useLayoutEffect } from 'react'
import { useTranslation } from 'react-i18next'

import { changeLanguage, languages, resources, syncLanguage } from '../i18n'
import { languageOf } from '../i18n/resources'
import { ChoiceMenu, UiLabelsProvider } from '../ui'

export function useLanguage() {
  const { i18n } = useTranslation()
  return languageOf(i18n.resolvedLanguage)
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const lang = useLanguage()
  useLayoutEffect(syncLanguage, [])
  useLayoutEffect(() => {
    document.documentElement.lang = lang
  }, [lang])
  return <UiLabelsProvider labels={resources[lang].ui}>{children}</UiLabelsProvider>
}

const options = languages.map(lang => ({
  value: lang,
  lang,
  label: resources[lang].common.nativeName,
  icon: (
    <span aria-hidden="true" className="language-code" lang={lang}>
      {lang.split('-')[0].toUpperCase()}
    </span>
  ),
}))

export function LanguageMenu() {
  const { t } = useTranslation('common')
  return (
    <ChoiceMenu
      className="language"
      label={t('language')}
      options={options}
      value={useLanguage()}
      onChange={changeLanguage}
    />
  )
}
