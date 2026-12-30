import { GlassToaster, type GlassToasterProps } from '../vendor/liquid-glass/glass-toast'

export { toast } from '../vendor/liquid-glass/glass-toast'

export function Toaster(props: GlassToasterProps) {
  return <GlassToaster side="bottom" align="center" offset={24} gather={false} {...props} />
}
