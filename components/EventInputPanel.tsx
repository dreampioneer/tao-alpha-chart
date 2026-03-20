'use client'

import { useState } from 'react'
import type { TradeEvent } from '@/lib/types'

const DEFAULT_EVENT: TradeEvent = {
  id: 'finney-63-0x56a9aee6291bd03ab6d36d4d13e2bebae7cd403518066c72fba1b417d6ddd748-0xdc33b0fd5d2ef4647db921764da8787a2b9f27efff6755b1007eb35e55eaf709-7782625-22',
  block_number: 7782625,
  timestamp: '2026-03-19T22:41:00Z',
  action: 'UNDELEGATE',
  nominator: { ss58: '5H3RkJJNc97S7HPHkKvXVi16wNMxLKSuEmfYoatMXxswkYnT', hex: '0xdc33b0fd5d2ef4647db921764da8787a2b9f27efff6755b1007eb35e55eaf709' },
  delegate: { ss58: '5E2LP6EnZ54m3wS8s1yPvD5c3xo71kQroBw7aUVK32TKeZ5u', hex: '0x56a9aee6291bd03ab6d36d4d13e2bebae7cd403518066c72fba1b417d6ddd748' },
  delegate_name: 'tao.bot',
  amount: '801721710757',
  alpha: '88128497791364',
  usd: '215986.18',
  alpha_price_in_tao: '0.00909719024889090229',
  alpha_price_in_usd: '2.45',
  slippage: '5.427852145522494485',
  fee: '44376904358',
  netuid: 63,
  extrinsic_id: '7782625-0006',
  is_transfer: null,
  transfer_address: null,
}

interface EventInputPanelProps {
  onLoad: (event: TradeEvent) => void
}

export default function EventInputPanel({ onLoad }: EventInputPanelProps) {
  const [raw, setRaw] = useState(JSON.stringify(DEFAULT_EVENT, null, 2))
  const [error, setError] = useState('')

  const handleLoad = () => {
    try {
      const parsed = JSON.parse(raw)
      if (!parsed.timestamp || !parsed.netuid || !parsed.alpha_price_in_tao) {
        throw new Error('Missing required fields: timestamp, netuid, alpha_price_in_tao')
      }
      setError('')
      onLoad(parsed)
    } catch (e: any) {
      setError(e.message)
    }
  }

  return (
    <div className="panel h-full flex flex-col">
      <div className="px-4 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full pulse-dot" style={{ background: 'var(--accent-cyan)' }} />
          <span className="font-display font-700 tracking-wider text-xs uppercase" style={{ color: 'var(--accent-cyan)', letterSpacing: '0.1em' }}>
            Event Input
          </span>
        </div>
        <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
          Paste a delegate/undelegate JSON event
        </p>
      </div>

      <div className="flex-1 p-3 flex flex-col gap-3 overflow-hidden">
        <textarea
          value={raw}
          onChange={e => setRaw(e.target.value)}
          className="flex-1 w-full resize-none rounded text-xs p-3 outline-none focus:ring-1"
          style={{
            background: 'var(--bg-deep)',
            border: '1px solid var(--border)',
            color: 'var(--text-secondary)',
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: '11px',
            lineHeight: '1.6',
            minHeight: 0,
          }}
          spellCheck={false}
        />

        {error && (
          <div className="text-xs px-3 py-2 rounded" style={{ background: 'rgba(255,59,92,0.1)', border: '1px solid rgba(255,59,92,0.3)', color: 'var(--accent-red)' }}>
            ⚠ {error}
          </div>
        )}

        <button
          onClick={handleLoad}
          className="w-full py-2.5 rounded font-display font-600 text-xs uppercase tracking-widest transition-all duration-150 hover:opacity-90 active:scale-[0.98]"
          style={{
            background: 'linear-gradient(135deg, #004466, #006688)',
            border: '1px solid var(--accent-cyan)',
            color: 'var(--accent-cyan)',
            letterSpacing: '0.12em',
          }}
        >
          → Load &amp; Analyze
        </button>
      </div>
    </div>
  )
}
