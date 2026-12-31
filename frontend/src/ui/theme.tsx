import { memo, useLayoutEffect } from 'react'
import { createColorScheme, createLocalStorage } from '@ui-sdk/core'
import { usePreference } from '@ui-sdk/react/preferences'
import { Monitor, Moon, Sun } from 'lucide-react'
import { ChoiceMenu } from './controls'
import { useUiLabels } from './labels'

const theme = createColorScheme({ storage: createLocalStorage('techstack.theme') })

export const ThemeMenu = memo(function ThemeMenu() {
  const { value, resolved } = usePreference(theme)
  useLayoutEffect(() => {
    const root = document.documentElement
    root.dataset.preference = value
    root.classList.toggle('dark', resolved === 'dark')
  }, [value, resolved])
  const labels = useUiLabels()
  const themes = [
    { value: 'light', label: labels.light, icon: <Sun /> },
    { value: 'dark', label: labels.dark, icon: <Moon /> },
    { value: 'system', label: labels.system, icon: <Monitor /> },
  ] as const
  return <ChoiceMenu label={labels.theme} options={themes} value={value} onChange={theme.set} />
})
