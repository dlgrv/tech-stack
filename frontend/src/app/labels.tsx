import {
  AppWindow,
  BrainCircuit,
  Cloud,
  CodeXml,
  Database,
  Film,
  Layers,
  Monitor,
  Server,
  Workflow,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'

import icons from './icons.json'
import { useLanguage } from './language'
import { localName } from './text'

const iconPaths: Record<string, string> = { ...icons, TechStack: '/stack.svg' }
const categoryIcons: Record<string, typeof Monitor> = {
  Frontend: Monitor,
  Backend: Server,
  'DB & storage': Database,
  Infrastructure: Cloud,
  'AI & ML': BrainCircuit,
  'Native apps & OS': AppWindow,
  'Data pipelines': Workflow,
  'Developer tools': CodeXml,
  'Media & graphics': Film,
}

export const knownCategories = Object.keys(categoryIcons)

export function CategoryLabel({ name }: { name: string }) {
  const Icon = Object.hasOwn(categoryIcons, name) ? categoryIcons[name] : Layers
  return (
    <>
      <Icon size="var(--icon-md)" />
      {localName(name, useLanguage())}
    </>
  )
}

export function TechnologySearchStatus({
  count,
  searching,
  className,
}: {
  count: number
  searching: boolean
  className?: string
}) {
  const { t } = useTranslation('catalog')
  return (
    <output className={count ? 'sr-only' : className}>
      {!count ? t('noTechnology') : searching ? t('technologyCount', { count }) : null}
    </output>
  )
}

export const eagerCards = 3

export function Logo({
  name,
  alt = '',
  className,
  lazy,
}: {
  name: string
  alt?: string
  className?: string
  lazy?: boolean
}) {
  if (!Object.hasOwn(iconPaths, name))
    return (
      <span className="initial" aria-hidden>
        {name[0]}
      </span>
    )
  return (
    <img
      data-logo={name}
      className={className}
      loading={lazy ? 'lazy' : undefined}
      src={iconPaths[name]}
      alt={alt}
      draggable={false}
    />
  )
}
