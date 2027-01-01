import { type Language, resources } from '../i18n'

const names = resources.en.catalog.names
const keys = new Map((Object.keys(names) as (keyof typeof names)[]).map(key => [names[key], key]))

export function localName(name: string, lang: Language) {
  const key = keys.get(name)
  return key ? resources[lang].catalog.names[key] : name
}
