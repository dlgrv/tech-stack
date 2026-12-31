import { memo, useLayoutEffect } from 'react'
import { createColorScheme, createLocalStorage } from '@ui-sdk/core'
import { usePreference } from '@ui-sdk/react/preferences'
import { Monitor, Moon, Sun } from 'lucide-react'
import { ChoiceMenu } from './controls'

const themes = [
  { value: 'light', label: 'Light', icon: <Sun /> },
  { value: 'dark', label: 'Dark', icon: <Moon /> },
  { value: 'system', label: 'System', icon: <Monitor /> },
] as const

const theme = createColorScheme({ storage: createLocalStorage('techstack.theme') })

export const ThemeMenu = memo(function ThemeMenu() {
  const { value, resolved } = usePreference(theme)
  // Match the pre-paint palette and the class watched by Liquid Glass.
  useLayoutEffect(() => {
    const root = document.documentElement
    root.dataset.preference = value
    root.classList.toggle('dark', resolved === 'dark')
  }, [value, resolved])
  return <ChoiceMenu label="Theme" options={themes} value={value} onChange={theme.set} />
})
