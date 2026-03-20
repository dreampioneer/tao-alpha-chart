'use client'

import type { OHLCVBar, TradeEvent } from '@/lib/types'

interface PriceStatsBarProps {
  bars: OHLCVBar[]
  event: TradeEvent | null
  windowMinutes: number
}

export default function PriceStatsBar({ bars, event, windowMinutes }: PriceStatsBarProps) {
  if (!bars.length || !event) return null

  const eventTs = Math.floor(new Date(event.timestamp).getTime() / 1000)
  const before = bars.filter(b => b.time < eventTs)
  const after = bars.filter(b => b.time >= eventTs)

  const eventBar = bars.find(b => b.time === eventTs) || after[0]

  const avg = (arr: number[]) => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0
  const avgBefore = avg(before.map(b => b.close))
  const avgAfter = avg(after.map(b => b.close))
  const priceDelta = avgBefore > 0 ? ((avgAfter - avgBefore) / avgBefore) * 100 : 0

  const totalVol = bars.reduce((s, b) => s + b.volume, 0)
  const volBefore = before.reduce((s, b) => s + b.volume, 0)
  const volAfter = after.reduce((s, b) => s + b.volume, 0)

  const eventPrice = parseFloat(event.alpha_price_in_tao)

  const Stat = ({ label, value, sub, color }: { label: string; value: string; sub?: string; color?: string }) => (
    <div className="flex flex-col gap-0.5">
      <span className="stat-label">{label}</span>
      <span className="mono font-medium" style={{ color: color || 'var(--text-primary)', fontSize: '13px' }}>{value}</span>
      {sub && <span className="mono text-xs" style={{ color: 'var(--text-muted)' }}>{sub}</span>}
    </div>
  )

  return (
    <div className="panel px-4 py-3 flex items-center gap-6 overflow-x-auto" style={{ borderRadius: 0, borderLeft: 0, borderRight: 0, borderTop: 0 }}>
      <div className="flex items-center gap-3 flex-shrink-0">
        <div className="flex flex-col">
          <span className="font-display text-sm font-700" style={{ color: 'var(--accent-cyan)', letterSpacing: '0.05em' }}>
            SN{event.netuid} / SUB-{event.netuid + 1}
          </span>
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{event.delegate_name}</span>
        </div>
        <div className="w-px h-8" style={{ background: 'var(--border)' }} />
      </div>

      <Stat
        label="Event Price"
        value={`${eventPrice.toFixed(8)} τ`}
        sub={`$${parseFloat(event.alpha_price_in_usd).toFixed(4)}`}
        color="var(--accent-cyan)"
      />
      <Stat
        label="Avg Before"
        value={avgBefore > 0 ? `${avgBefore.toFixed(8)} τ` : '—'}
        sub={`${before.length} bars`}
        color="var(--text-secondary)"
      />
      <Stat
        label="Avg After"
        value={avgAfter > 0 ? `${avgAfter.toFixed(8)} τ` : '—'}
        sub={`${after.length} bars`}
        color="var(--text-secondary)"
      />
      <Stat
        label="Price Impact"
        value={`${priceDelta >= 0 ? '+' : ''}${priceDelta.toFixed(4)}%`}
        sub="after vs before"
        color={priceDelta > 0 ? 'var(--accent-green)' : priceDelta < 0 ? 'var(--accent-red)' : 'var(--text-muted)'}
      />
      <div className="w-px h-8 flex-shrink-0" style={{ background: 'var(--border)' }} />
      <Stat
        label="Vol Before"
        value={volBefore.toFixed(2)}
        sub="α"
        color="var(--text-secondary)"
      />
      <Stat
        label="Vol After"
        value={volAfter.toFixed(2)}
        sub="α"
        color="var(--text-secondary)"
      />
      <Stat
        label="Total Vol"
        value={totalVol.toFixed(2)}
        sub={`±${windowMinutes}m`}
        color="var(--tao-blue)"
      />
      <div className="w-px h-8 flex-shrink-0" style={{ background: 'var(--border)' }} />
      <Stat
        label="Slippage"
        value={`${parseFloat(event.slippage).toFixed(3)}%`}
        sub="trade impact"
        color={parseFloat(event.slippage) > 3 ? 'var(--accent-red)' : 'var(--accent-yellow)'}
      />
    </div>
  )
}
