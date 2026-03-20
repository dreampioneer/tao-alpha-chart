'use client'

import { useState, useCallback } from 'react'
import type { TradeEvent, OHLCVBar } from '@/lib/types'
import { fetchSubnetChart } from '@/lib/api'
import dynamic from 'next/dynamic'
import EventInputPanel from '@/components/EventInputPanel'
import EventDetailsPanel from '@/components/EventDetailsPanel'
import PriceStatsBar from '@/components/PriceStatsBar'

const CandleChart = dynamic(() => import('@/components/CandleChart'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-7 h-7 border-2 rounded-full animate-spin"
          style={{ borderColor: 'var(--border)', borderTopColor: 'var(--accent-cyan)' }} />
        <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>Loading chart engine…</span>
      </div>
    </div>
  ),
})

const WINDOW_MINUTES = 20

export default function TaoChartPage() {
  const [event,   setEvent]   = useState<TradeEvent | null>(null)
  const [bars,    setBars]    = useState<OHLCVBar[]>([])
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')
  const [leftPanelOpen, setLeftPanelOpen] = useState(true)

  const handleLoad = useCallback(async (ev: TradeEvent) => {
    setLoading(true)
    setError('')
    setEvent(ev)
    try {
      const ts   = Math.floor(new Date(ev.timestamp).getTime() / 1000)
      const data = await fetchSubnetChart(ev.netuid, ts, WINDOW_MINUTES)
      setBars(data)
    } catch (e: any) {
      setError(e.message || 'Failed to fetch chart data')
      setBars([])
    } finally {
      setLoading(false)
    }
  }, [])

  const eventTimestamp = event ? Math.floor(new Date(event.timestamp).getTime() / 1000) : 0
  const eventPrice     = event ? parseFloat(event.alpha_price_in_tao) : 0

  return (
    <div className="flex flex-col h-screen overflow-hidden" style={{ background: 'var(--bg-deep)' }}>

      {/* ── Header ── */}
      <header className="flex items-center justify-between px-5 py-3 flex-shrink-0"
        style={{ background: 'var(--bg-panel)', borderBottom: '1px solid var(--border)' }}>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <svg width="22" height="22" viewBox="0 0 20 20" fill="none">
              <circle cx="10" cy="10" r="9" stroke="#00d4ff" strokeWidth="1.5" />
              <path d="M6 10h8M10 6v8" stroke="#00d4ff" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <span className="font-display font-800 tracking-tight" style={{ color: 'var(--text-primary)', fontSize: '16px', letterSpacing: '-0.01em' }}>
              TAO<span style={{ color: 'var(--accent-cyan)' }}>chart</span>
            </span>
          </div>
          <div className="w-px h-5" style={{ background: 'var(--border)' }} />
          <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>Subnet Alpha Analyzer</span>
        </div>

        <div className="flex items-center gap-3">
          {event && (
            <div className="flex items-center gap-2 px-3 py-2 rounded"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', fontSize: '13px' }}>
              <div className="w-2 h-2 rounded-full pulse-dot"
                style={{ background: event.action === 'UNDELEGATE' ? 'var(--accent-red)' : 'var(--accent-green)' }} />
              <span style={{ color: 'var(--text-secondary)' }}>Block</span>
              <span style={{ color: 'var(--tao-blue)' }}>{event.block_number.toLocaleString()}</span>
              <span style={{ color: 'var(--border-bright)' }}>|</span>
              <span style={{ color: 'var(--text-secondary)' }}>SN{event.netuid}</span>
              <span style={{ color: 'var(--border-bright)' }}>|</span>
              <span style={{ color: event.action === 'UNDELEGATE' ? 'var(--accent-red)' : 'var(--accent-green)' }}>
                {event.action}
              </span>
            </div>
          )}
          <div className="flex items-center gap-2 px-3 py-2 rounded"
            style={{ background: 'rgba(0,212,255,0.05)', border: '1px solid rgba(0,212,255,0.15)', fontSize: '13px' }}>
            <div className="w-2 h-2 rounded-full pulse-dot" style={{ background: 'var(--accent-cyan)' }} />
            <span style={{ color: 'var(--accent-cyan)' }}>LIVE</span>
          </div>
        </div>
      </header>

      {/* ── Stats bar ── */}
      {event && bars.length > 0 && (
        <PriceStatsBar bars={bars} event={event} windowMinutes={WINDOW_MINUTES} />
      )}

      {/* ── Main layout ── */}
      <div className="flex flex-1 overflow-hidden relative">

        {/* Left sidebar */}
        {leftPanelOpen && (
          <div className="w-80 flex-shrink-0 overflow-hidden" style={{ borderRight: '1px solid var(--border)' }}>
            <EventInputPanel onLoad={handleLoad} />
          </div>
        )}

        {/* Sidebar toggle */}
        <button
          onClick={() => setLeftPanelOpen(v => !v)}
          className="absolute z-20 flex items-center justify-center"
          style={{
            top: '50%',
            transform: 'translateY(-50%)',
            left: leftPanelOpen ? '320px' : '0',
            transition: 'left 0.2s',
            width: '16px',
            height: '52px',
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderLeft: 'none',
            color: 'var(--text-muted)',
            borderRadius: '0 4px 4px 0',
            fontSize: '14px',
          }}
        >
          {leftPanelOpen ? '‹' : '›'}
        </button>

        {/* Chart area */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

          {/* Chart toolbar */}
          <div className="flex items-center justify-between px-5 py-2 flex-shrink-0"
            style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg-panel)' }}>
            <div className="flex items-center gap-4" style={{ fontSize: '13px' }}>
              <span style={{ color: 'var(--text-muted)' }}>Timeframe</span>
              <span className="px-2 py-0.5 rounded" style={{
                background: 'rgba(0,212,255,0.1)',
                border: '1px solid rgba(0,212,255,0.3)',
                color: 'var(--accent-cyan)',
                fontSize: '13px',
              }}>1m</span>
              <span style={{ color: 'var(--border-bright)' }}>|</span>
              <span style={{ color: 'var(--text-muted)' }}>Window</span>
              <span style={{ color: 'var(--text-secondary)' }}>±{WINDOW_MINUTES}min</span>
              {event && (
                <>
                  <span style={{ color: 'var(--border-bright)' }}>|</span>
                  <span style={{ color: 'var(--text-muted)' }}>Event</span>
                  <span style={{ color: 'var(--accent-yellow)' }}>
                    {new Date(event.timestamp).toLocaleTimeString()}
                  </span>
                </>
              )}
            </div>
            <div className="flex items-center gap-4" style={{ fontSize: '13px' }}>
              <span className="flex items-center gap-1.5">
                <span style={{ color: '#ef5350' }}>▼</span>
                <span style={{ color: 'var(--text-muted)' }}>Undelegate</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span style={{ color: '#26a69a' }}>▲</span>
                <span style={{ color: 'var(--text-muted)' }}>Delegate</span>
              </span>
            </div>
          </div>

          {/* Chart */}
          <div className="flex-1 relative overflow-hidden">
            {loading && (
              <div className="absolute inset-0 z-10 flex items-center justify-center"
                style={{ background: 'rgba(8,12,18,0.85)' }}>
                <div className="flex flex-col items-center gap-3">
                  <div className="w-9 h-9 border-2 rounded-full animate-spin"
                    style={{ borderColor: 'var(--border)', borderTopColor: 'var(--accent-cyan)' }} />
                  <span style={{ color: 'var(--accent-cyan)', fontSize: '14px' }}>Fetching subnet data…</span>
                </div>
              </div>
            )}

            {error && (
              <div className="absolute inset-0 z-10 flex items-center justify-center p-8">
                <div className="max-w-md text-center p-6 rounded"
                  style={{ background: 'var(--bg-card)', border: '1px solid rgba(255,59,92,0.3)' }}>
                  <p className="mb-2" style={{ color: 'var(--accent-red)', fontSize: '15px' }}>⚠ Failed to load chart</p>
                  <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>{error}</p>
                </div>
              </div>
            )}

            {!event && !loading && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div style={{ fontSize: '48px', color: 'var(--border)', marginBottom: '12px' }}>⬡</div>
                  <p style={{ color: 'var(--text-muted)', fontSize: '15px' }}>Load an event to view chart</p>
                  <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginTop: '6px' }}>
                    Paste JSON in the left panel → Load &amp; Analyze
                  </p>
                </div>
              </div>
            )}

            {bars.length > 0 && event && !loading && (
              <CandleChart
                bars={bars}
                eventTime={eventTimestamp}
                eventPrice={eventPrice}
                action={event.action}
                windowMinutes={WINDOW_MINUTES}
              />
            )}
          </div>
        </div>

        {/* Right sidebar */}
        <div className="w-72 flex-shrink-0 overflow-hidden" style={{ borderLeft: '1px solid var(--border)' }}>
          <EventDetailsPanel event={event} />
        </div>
      </div>
    </div>
  )
}
