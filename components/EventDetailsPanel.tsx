'use client'

import type { TradeEvent } from '@/lib/types'
import { formatTao, formatAlpha, formatUSD, truncateAddress } from '@/lib/api'

interface EventDetailsPanelProps {
  event: TradeEvent | null
}

function Row({ label, value, highlight }: { label: string; value: React.ReactNode; highlight?: string }) {
  return (
    <div className="flex items-start justify-between gap-2 py-2" style={{ borderBottom: '1px solid var(--border)' }}>
      <span className="stat-label flex-shrink-0">{label}</span>
      <span className="mono text-right" style={{ color: highlight || 'var(--text-primary)', fontSize: '13px' }}>{value}</span>
    </div>
  )
}

export default function EventDetailsPanel({ event }: EventDetailsPanelProps) {
  if (!event) {
    return (
      <div className="panel h-full flex items-center justify-center">
        <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>No event loaded</p>
      </div>
    )
  }

  const taoAmount   = formatTao(event.amount)
  const alphaAmount = formatAlpha(event.alpha)
  const alphaInTao  = parseFloat(event.alpha_price_in_tao)
  const alphaInUsd  = parseFloat(event.alpha_price_in_usd)
  const slippage    = parseFloat(event.slippage)
  const fee         = formatTao(event.fee)
  const isUndelegate = event.action === 'UNDELEGATE'
  const actionColor  = isUndelegate ? 'var(--accent-red)' : 'var(--accent-green)'

  const theoreticalPrice = taoAmount / alphaAmount

  const ts      = new Date(event.timestamp)
  const timeStr = ts.toLocaleString('en-US', {
    month: 'short', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
  })

  return (
    <div className="panel h-full flex flex-col overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b flex items-center justify-between" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ background: actionColor }} />
          <span className="font-display font-700 uppercase tracking-widest" style={{ color: actionColor, letterSpacing: '0.1em', fontSize: '13px' }}>
            {event.action}
          </span>
        </div>
        <div className="tag" style={{
          background: isUndelegate ? 'rgba(255,59,92,0.1)' : 'rgba(0,255,136,0.1)',
          border: `1px solid ${actionColor}40`,
          color: actionColor,
        }}>
          SN{event.netuid}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-2">
        {/* Block info */}
        <div className="py-2" style={{ borderBottom: '1px solid var(--border)' }}>
          <p className="stat-label mb-1">Block / Extrinsic</p>
          <p style={{ color: 'var(--tao-blue)', fontSize: '13px' }}>{event.extrinsic_id}</p>
          <p style={{ color: 'var(--text-muted)', fontSize: '12px' }}>{timeStr}</p>
        </div>

        <Row label="Delegate" value={
          <span>
            <span style={{ color: 'var(--accent-yellow)' }}>{event.delegate_name}</span>
            {' '}
            <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>({truncateAddress(event.delegate.ss58)})</span>
          </span>
        } />
        <Row label="Nominator" value={
          <span style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>{truncateAddress(event.nominator.ss58)}</span>
        } />

        <div className="h-2" />
        <p className="stat-label pb-1">Transaction</p>
        <Row label="TAO Amount"   value={`${taoAmount.toFixed(4)} τ`}   highlight="var(--tao-blue)" />
        <Row label="Alpha Amount" value={`${alphaAmount.toFixed(2)} α`} highlight="var(--accent-cyan)" />
        <Row label="USD Value"    value={formatUSD(event.usd)}          highlight="var(--accent-green)" />
        <Row label="Fee"          value={`${fee.toFixed(6)} τ`}         highlight="var(--text-secondary)" />

        <div className="h-2" />
        <p className="stat-label pb-1">Alpha Pricing</p>
        <Row label="α Price (TAO)"    value={`${alphaInTao.toFixed(8)} τ`}      highlight="var(--accent-cyan)" />
        <Row label="α Price (USD)"    value={`$${alphaInUsd.toFixed(4)}`}        highlight="var(--accent-green)" />
        <Row label="Theoretical"      value={`${theoreticalPrice.toFixed(8)} τ`} highlight="var(--text-secondary)" />
        <Row
          label="Slippage"
          value={`${slippage.toFixed(4)}%`}
          highlight={slippage > 3 ? 'var(--accent-red)' : slippage > 1 ? 'var(--accent-yellow)' : 'var(--accent-green)'}
        />

        {/* Explanation box */}
        <div className="mt-3 p-3 rounded" style={{ background: 'var(--bg-deep)', border: '1px solid var(--border)' }}>
          <p className="stat-label mb-2">How Alpha Price Is Calculated</p>
          <p style={{ color: 'var(--text-secondary)', fontSize: '12px', lineHeight: '1.75' }}>
            Alpha price = TAO out ÷ Alpha burned via AMM curve.<br />
            Larger trades move the bonding curve = higher slippage.<br />
            <span style={{ color: 'var(--accent-yellow)' }}>
              {taoAmount.toFixed(2)}τ ÷ {alphaAmount.toFixed(0)}α = {theoreticalPrice.toFixed(8)}τ
            </span>
            {' '}(pre-fee), effective:{' '}
            <span style={{ color: 'var(--accent-cyan)' }}>{alphaInTao.toFixed(8)}τ</span>
            {' '}with{' '}
            <span style={{ color: slippage > 3 ? 'var(--accent-red)' : 'var(--accent-yellow)' }}>
              {slippage.toFixed(2)}% slippage
            </span>.
          </p>
        </div>
      </div>
    </div>
  )
}
