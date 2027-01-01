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

export function Logo({ name, alt = '', className }: { name: string; alt?: string; className?: string }) {
  if (!Object.hasOwn(iconPaths, name))
    return (
      <span className="initial" aria-hidden>
        {name[0]}
      </span>
    )
  return <img data-logo={name} className={className} src={iconPaths[name]} alt={alt} draggable={false} />
}
