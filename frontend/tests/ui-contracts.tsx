// Compile-only checks for the public API, run by tsc during build.
import { ActionMenu, ChoiceMenu, Tabs, toast } from '../src/ui'

const options = [{ value: 'grid', label: 'Grid' }, { value: 'list', label: 'List' }] as const
const icon = <span />
const menu = { label: 'Layout', options, value: 'grid', onChange: () => {} } as const
const tabs = { 'aria-label': 'Layout', options }
const account = { label: 'Account', heading: 'Account', icon }
const action = { label: 'Retry', icon, onSelect: () => {} }

export function checkContracts() {
  toast.dismiss({ id: 'shared', scope: 'items' })
  // @ts-expect-error Cleanup must identify the owner.
  toast.dismiss({ id: 'shared' })
  // @ts-expect-error Cleanup must identify the notice slot.
  toast.dismiss({ scope: 'items' })

  return [
    <ChoiceMenu {...menu} compactIcon={icon} />,
    <Tabs {...tabs} value={null} onValueChange={() => {}} />,
    <ActionMenu {...account} actions={[{ ...action, id: 'retry' }]} />,
    // @ts-expect-error Without a compact icon, all options must have icons.
    <ChoiceMenu {...menu} />,
    // @ts-expect-error Only options determine the allowed values.
    <ChoiceMenu {...menu} compactIcon={icon} value="table" />,
    // @ts-expect-error Only options determine the allowed values.
    <Tabs {...tabs} value="table" onValueChange={() => {}} />,
    // @ts-expect-error A callback must handle every option.
    <Tabs {...tabs} value="grid" onValueChange={(_next: 'grid') => {}} />,
    // @ts-expect-error Localized labels cannot replace a stable action id.
    <ActionMenu {...account} actions={[action]} />,
  ]
}
