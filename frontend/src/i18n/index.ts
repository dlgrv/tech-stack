import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import { defaultLanguage, type Language, languageOf, languages, resources } from './resources'

export { type Language, languages, resources }
const storageKey = 'techstack.language'

function readLanguage() {
  try {
    return languageOf(localStorage.getItem(storageKey))
  } catch {
    return defaultLanguage
  }
}

void i18n.use(initReactI18next).init({
  resources,
  lng: readLanguage(),
  fallbackLng: defaultLanguage,
  supportedLngs: languages,
  ns: Object.keys(resources.en),
  defaultNS: 'common',
  initAsync: false,
  interpolation: { escapeValue: false },
  returnEmptyString: false,
})

export function changeLanguage(next: Language) {
  void i18n.changeLanguage(next)
  try {
    localStorage.setItem(storageKey, next)
  } catch {}
}

export function syncLanguage() {
  function sync(event?: StorageEvent) {
    if (event && event.key !== storageKey && event.key !== null) return
    const next = readLanguage()
    if (i18n.language !== next) void i18n.changeLanguage(next)
  }
  window.addEventListener('storage', sync)
  sync()
  return () => window.removeEventListener('storage', sync)
}
