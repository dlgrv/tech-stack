import type { CSSProperties, ReactNode } from 'react'

export const visibleTech = 5
const tileSlots = visibleTech + 1
const rowStyle: CSSProperties & { '--tile-slots': number } = { '--tile-slots': tileSlots }

type TileRowProps =
  | { tech: readonly string[]; children: (name: string) => ReactNode }
  | { tech?: never; children?: never }

export function TileRow({ tech, children }: TileRowProps) {
  return (
    <div className="icons" style={rowStyle}>
      {tech
        ? tech.slice(0, visibleTech).map(children)
        : Array.from({ length: tileSlots }, (_, i) => <span key={i} className="tile" />)}
      {tech && tech.length > visibleTech && <span className="tile more">+{tech.length - visibleTech}</span>}
    </div>
  )
}
