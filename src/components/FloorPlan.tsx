import { useState } from 'react'

import type { Listing } from '../data'
import { Segmented } from './Segmented'

// A generated, illustrative floor plan. Each layout is drawn in metres; the
// labels are scaled to the listing's floor area. Replace with a real plan
// image (or your own room list) per listing.

type Side = 'top' | 'right' | 'bottom' | 'left'
type Room = {
  name: string
  x: number
  y: number
  w: number
  h: number
  door?: { side: Side; at: number; flip?: boolean }
  window?: { side: Side; at: number; len: number }
  stairs?: boolean
  outside?: boolean
  label?: boolean
}
type Floor = { name: string; rooms: Room[] }

function layout(listing: Listing): Floor[] {
  const b = listing.beds
  if (listing.plan === 'flat') {
    const rooms: Room[] = [
      { name: listing.receptions > 1 ? 'Reception' : 'Living / Dining', x: 0, y: 0, w: 6.8, h: 4.8, window: { side: 'top', at: 0.5, len: 3.6 }, door: { side: 'bottom', at: 0.62 } },
      { name: 'Kitchen', x: 0, y: 4.8, w: 3.4, h: 3.0, window: { side: 'left', at: 0.5, len: 1.4 }, door: { side: 'right', at: 0.3 } },
      { name: 'Hall', x: 3.4, y: 4.8, w: 1.6, h: 3.0, door: { side: 'bottom', at: 0.5 } },
      { name: 'Bathroom', x: 5.0, y: 4.8, w: 1.8, h: 3.0, door: { side: 'left', at: 0.7, flip: true } },
      { name: 'Bedroom 1', x: 6.8, y: 0, w: 4.0, h: 4.2, window: { side: 'top', at: 0.5, len: 2 }, door: { side: 'left', at: 0.8, flip: true } },
      { name: b >= 2 ? 'Bedroom 2' : 'Study', x: 6.8, y: 4.2, w: 4.0, h: 3.6, window: { side: 'right', at: 0.5, len: 1.6 }, door: { side: 'left', at: 0.3 } },
    ]
    if (b >= 3)
      rooms.push(
        { name: 'Bedroom 3', x: 10.8, y: 0, w: 3.4, h: 4.2, window: { side: 'top', at: 0.5, len: 1.8 }, door: { side: 'bottom', at: 0.3 } },
        { name: 'En-suite', x: 10.8, y: 4.2, w: 3.4, h: 3.6, window: { side: 'right', at: 0.5, len: 1 } },
      )
    return [{ name: 'Floor plan', rooms }]
  }
  if (listing.plan === 'cottage') {
    return [
      {
        name: 'Ground floor',
        rooms: [
          { name: 'Sitting room', x: 0, y: 0, w: 4.4, h: 4.2, window: { side: 'top', at: 0.5, len: 1.6 }, door: { side: 'bottom', at: 0.75 } },
          { name: 'Kitchen', x: 0, y: 4.2, w: 4.4, h: 3.0, window: { side: 'left', at: 0.5, len: 1.2 }, door: { side: 'right', at: 0.5 } },
          { name: 'Courtyard', x: 4.4, y: 3.2, w: 3.2, h: 4.0, outside: true },
          { name: 'Stairs', x: 4.4, y: 0, w: 1.2, h: 3.2, stairs: true, label: false },
        ],
      },
      {
        name: 'First floor',
        rooms: [
          { name: 'Bedroom 1', x: 0, y: 0, w: 4.4, h: 3.6, window: { side: 'top', at: 0.5, len: 1.6 }, door: { side: 'right', at: 0.75, flip: true } },
          { name: b >= 2 ? 'Bedroom 2' : 'Dressing room', x: 0, y: 3.6, w: 2.6, h: 3.6, window: { side: 'left', at: 0.5, len: 1.2 }, door: { side: 'top', at: 0.7 } },
          { name: 'Bathroom', x: 2.6, y: 3.6, w: 1.8, h: 3.6, window: { side: 'bottom', at: 0.5, len: 0.8 }, door: { side: 'top', at: 0.5, flip: true } },
          { name: 'Landing', x: 4.4, y: 0, w: 1.2, h: 3.2, stairs: true, label: false },
        ],
      },
    ]
  }
  const floors: Floor[] = [
    {
      name: 'Ground floor',
      rooms: [
        { name: 'Kitchen / Dining', x: 0, y: 0, w: 9, h: 4.6, window: { side: 'top', at: 0.5, len: 5 }, door: { side: 'bottom', at: 0.62 } },
        { name: 'Sitting room', x: 0, y: 4.6, w: 4.6, h: 4.8, window: { side: 'bottom', at: 0.5, len: 2.2 }, door: { side: 'right', at: 0.25, flip: true } },
        { name: 'Hall', x: 4.6, y: 4.6, w: 1.9, h: 4.8, stairs: true, door: { side: 'bottom', at: 0.5 } },
        { name: 'WC', x: 6.5, y: 4.6, w: 2.5, h: 1.6, door: { side: 'left', at: 0.5 } },
        { name: listing.receptions >= 2 ? 'Snug' : 'Utility', x: 6.5, y: 6.2, w: 2.5, h: 3.2, window: { side: 'right', at: 0.5, len: 1.4 }, door: { side: 'left', at: 0.35, flip: true } },
      ],
    },
    {
      name: 'First floor',
      rooms: [
        { name: 'Bedroom 1', x: 0, y: 0, w: 4.8, h: 4.6, window: { side: 'top', at: 0.5, len: 2.2 }, door: { side: 'bottom', at: 0.85 } },
        { name: b >= 2 ? 'Bedroom 2' : 'Study', x: 4.8, y: 0, w: 4.2, h: 4.6, window: { side: 'top', at: 0.5, len: 2 }, door: { side: 'bottom', at: 0.2, flip: true } },
        { name: b >= 3 ? 'Bedroom 3' : 'Dressing room', x: 0, y: 4.6, w: 3.6, h: 4.8, window: { side: 'bottom', at: 0.5, len: 1.8 }, door: { side: 'right', at: 0.3 } },
        { name: 'Landing', x: 3.6, y: 4.6, w: 2.0, h: 4.8, stairs: true, label: false },
        { name: 'Bathroom', x: 5.6, y: 4.6, w: 3.4, h: 2.4, window: { side: 'right', at: 0.5, len: 1 }, door: { side: 'left', at: 0.5 } },
        { name: b >= 4 ? 'Bedroom 4' : 'Box room', x: 5.6, y: 7.0, w: 3.4, h: 2.4, window: { side: 'bottom', at: 0.5, len: 1.4 }, door: { side: 'left', at: 0.5, flip: true } },
      ],
    },
  ]
  if (b >= 5)
    floors.push({
      name: 'Second floor',
      rooms: [
        { name: 'Bedroom 5', x: 0, y: 0, w: 5.2, h: 4.6, window: { side: 'top', at: 0.5, len: 2 }, door: { side: 'right', at: 0.8 } },
        { name: 'Landing', x: 5.2, y: 0, w: 1.8, h: 4.6, stairs: true, label: false },
        { name: 'Shower room', x: 7, y: 0, w: 2, h: 2.6, door: { side: 'left', at: 0.5 } },
        { name: 'Eaves store', x: 7, y: 2.6, w: 2, h: 2, door: { side: 'left', at: 0.5, flip: true } },
      ],
    })
  return floors
}

const PX = 56
const M = 34

function feet(m: number) {
  const totalIn = Math.round(m * 39.3701)
  return `${Math.floor(totalIn / 12)}′${totalIn % 12}″`
}

function Door({ r, door }: { r: Room; door: NonNullable<Room['door']> }) {
  const len = 0.8 * PX
  const horiz = door.side === 'top' || door.side === 'bottom'
  const x0 = r.x * PX + (horiz ? r.w * PX * door.at - len / 2 : door.side === 'right' ? r.w * PX : 0)
  const y0 = r.y * PX + (horiz ? (door.side === 'bottom' ? r.h * PX : 0) : r.h * PX * door.at - len / 2)
  // Swing into the room.
  const inward = door.side === 'top' || door.side === 'left' ? 1 : -1
  if (horiz) {
    const hingeX = door.flip ? x0 + len : x0
    const tipX = door.flip ? x0 : x0 + len
    const leafY = y0 + inward * len
    return (
      <g>
        <line x1={x0} y1={y0} x2={x0 + len} y2={y0} stroke="var(--color-surface)" strokeWidth="9" />
        <line x1={hingeX} y1={y0} x2={hingeX} y2={leafY} stroke="var(--color-ink)" strokeWidth="1.6" />
        <path d={`M${hingeX} ${leafY} A ${len} ${len} 0 0 ${(inward === 1) !== !!door.flip ? 0 : 1} ${tipX} ${y0}`} fill="none" stroke="var(--color-ink)" strokeWidth="0.8" strokeDasharray="3 3" />
      </g>
    )
  }
  const hingeY = door.flip ? y0 + len : y0
  const tipY = door.flip ? y0 : y0 + len
  const leafX = x0 + inward * len
  return (
    <g>
      <line x1={x0} y1={y0} x2={x0} y2={y0 + len} stroke="var(--color-surface)" strokeWidth="9" />
      <line x1={x0} y1={hingeY} x2={leafX} y2={hingeY} stroke="var(--color-ink)" strokeWidth="1.6" />
      <path d={`M${leafX} ${hingeY} A ${len} ${len} 0 0 ${(inward === 1) !== !!door.flip ? 1 : 0} ${x0} ${tipY}`} fill="none" stroke="var(--color-ink)" strokeWidth="0.8" strokeDasharray="3 3" />
    </g>
  )
}

function Window({ r, w }: { r: Room; w: NonNullable<Room['window']> }) {
  const len = w.len * PX
  const horiz = w.side === 'top' || w.side === 'bottom'
  const x = r.x * PX + (horiz ? r.w * PX * w.at - len / 2 : w.side === 'right' ? r.w * PX - 3 : -3)
  const y = r.y * PX + (horiz ? (w.side === 'bottom' ? r.h * PX - 3 : -3) : r.h * PX * w.at - len / 2)
  return <rect x={x} y={y} width={horiz ? len : 6} height={horiz ? 6 : len} fill="var(--color-surface)" stroke="var(--color-ink)" strokeWidth="1" />
}

function Stairs({ r }: { r: Room }) {
  const steps = 9
  const x = r.x * PX + 6
  const w = r.w * PX - 12
  const top = r.y * PX + (r.h * PX) * 0.08
  const h = Math.min(r.h * PX * 0.6, steps * 14)
  return (
    <g stroke="var(--color-ink)" strokeWidth="0.9" opacity="0.7">
      <rect x={x} y={top} width={w} height={h} fill="none" />
      {Array.from({ length: steps - 1 }, (_, i) => (
        <line key={i} x1={x} x2={x + w} y1={top + ((i + 1) * h) / steps} y2={top + ((i + 1) * h) / steps} />
      ))}
      <path d={`M${x + w / 2} ${top + h - 6} L ${x + w / 2} ${top + 8} M ${x + w / 2 - 5} ${top + 14} L ${x + w / 2} ${top + 8} L ${x + w / 2 + 5} ${top + 14}`} fill="none" strokeWidth="1.2" />
    </g>
  )
}

function FloorSvg({ floor, scale, title }: { floor: Floor; scale: number; title: string }) {
  const maxX = Math.max(...floor.rooms.map((r) => r.x + r.w))
  const maxY = Math.max(...floor.rooms.map((r) => r.y + r.h))
  const W = maxX * PX + M * 2
  const H = maxY * PX + M * 2 + 30
  const inside = floor.rooms.filter((r) => !r.outside)
  const area = inside.reduce((s, r) => s + r.w * r.h, 0) * scale * scale
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${title}: ${floor.rooms.filter((r) => r.label !== false).map((r) => r.name).join(', ')}`} className="mx-auto h-auto max-h-[560px] w-full">
      <g transform={`translate(${M} ${M})`}>
        {floor.rooms.map((r) => (
          <rect
            key={r.name + r.x}
            x={r.x * PX}
            y={r.y * PX}
            width={r.w * PX}
            height={r.h * PX}
            fill={r.outside ? 'transparent' : 'var(--color-surface)'}
            stroke="var(--color-ink)"
            strokeWidth={r.outside ? 1.2 : 5}
            strokeDasharray={r.outside ? '6 5' : undefined}
          />
        ))}
        {floor.rooms.map((r) => r.outside && (
          <g key={`t-${r.name}`} opacity="0.5">
            {Array.from({ length: 5 }, (_, i) => (
              <circle key={i} cx={r.x * PX + 20 + ((i * 47) % (r.w * PX - 40))} cy={r.y * PX + 26 + ((i * 61) % (r.h * PX - 52))} r="7" fill="none" stroke="var(--color-ink)" strokeWidth="0.8" />
            ))}
          </g>
        ))}
        {floor.rooms.map((r) => r.stairs && <Stairs key={`s-${r.name}`} r={r} />)}
        {floor.rooms.map((r) => r.window && <Window key={`w-${r.name}`} r={r} w={r.window} />)}
        {floor.rooms.map((r) => r.door && <Door key={`d-${r.name}`} r={r} door={r.door} />)}
        {floor.rooms
          .filter((r) => r.label !== false)
          .map((r) => {
            const cx = (r.x + r.w / 2) * PX
            const cy = (r.y + r.h / 2) * PX + (r.stairs ? r.h * PX * 0.3 : 0)
            const small = r.w < 2.2 || r.h < 2
            const w = r.w * scale
            const h = r.h * scale
            return (
              <g key={`l-${r.name}`} textAnchor="middle" fontFamily="var(--font-sans)" fill="var(--color-ink)">
                <text x={cx} y={cy - (small ? 0 : 8)} fontSize={small ? 10 : 12} fontWeight="500" letterSpacing="1.4">
                  {r.name.toUpperCase()}
                </text>
                {!small && !r.outside && (
                  <>
                    <text x={cx} y={cy + 10} fontSize="11" fill="var(--color-muted)">
                      {w.toFixed(2)} × {h.toFixed(2)} m
                    </text>
                    <text x={cx} y={cy + 24} fontSize="11" fill="var(--color-muted)">
                      {feet(w)} × {feet(h)}
                    </text>
                  </>
                )}
              </g>
            )
          })}
      </g>
      <text x={M} y={H - 14} fontFamily="var(--font-sans)" fontSize="12" fill="var(--color-muted)">
        {floor.name} · approx. {area.toFixed(0)} m² ({Math.round(area * 10.764)} sq ft)
      </text>
    </svg>
  )
}

export function FloorPlan({ listing }: { listing: Listing }) {
  const floors = layout(listing)
  const [active, setActive] = useState(floors[0].name)
  const nominal = floors.reduce((s, f) => s + f.rooms.filter((r) => !r.outside).reduce((a, r) => a + r.w * r.h, 0), 0) * 10.764
  const scale = Math.min(1.3, Math.max(0.8, Math.sqrt(listing.sqft / nominal)))
  const floor = floors.find((f) => f.name === active) ?? floors[0]

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        {floors.length > 1 ? (
          <Segmented label="Floor" value={floor.name} onChange={setActive} options={floors.map((f) => ({ value: f.name, label: f.name }))} />
        ) : (
          <span />
        )}
        <div className="flex items-center gap-3 text-[13px] text-muted">
          <svg viewBox="-14 -18 28 34" className="size-8" aria-hidden>
            <circle r="12" fill="none" stroke="currentColor" strokeWidth="1" />
            <path d="M0 -9 L 3.5 0 L 0 9 L -3.5 0 Z" fill="var(--color-ink)" />
            <text y="-13.5" textAnchor="middle" fontSize="6" fill="currentColor">
              N
            </text>
          </svg>
          Not to scale. For illustration only.
        </div>
      </div>
      <div className="rounded-[var(--radius-sm)] border border-line bg-surface p-3 sm:p-6">
        <FloorSvg key={floor.name} floor={floor} scale={scale} title={`${listing.address}, ${floor.name}`} />
      </div>
    </div>
  )
}
