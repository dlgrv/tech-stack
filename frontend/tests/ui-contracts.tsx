import { ActionMenu, ChoiceMenu, Tabs, toast } from '../src/ui'

const options = [
  { value: 'grid', label: 'Grid' },
  { value: 'list', label: 'List' },
] as const
const icon = <span />
const menu = { label: 'Layout', options, value: 'grid', onChange: () => {} } as const
const tabs = { 'aria-label': 'Layout', options }
const account = { label: 'Account', heading: 'Account', icon }
const action = { label: 'Retry', icon, onSelect: () => {} }

export function checkContracts() {
  toast.dismiss({ id: 'shared', scope: 'items' })

  return (
    <>
      <ChoiceMenu {...menu} compactIcon={icon} />
      <Tabs {...tabs} value={null} onValueChange={() => {}} />
      <ActionMenu {...account} actions={[{ ...action, id: 'retry' }]} />
    </>
  )
}
