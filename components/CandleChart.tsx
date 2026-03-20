'use client'

import { useEffect, useRef, useState } from 'react'
import type { OHLCVBar } from '@/lib/types'

interface CandleChartProps {
  bars: OHLCVBar[]
  eventTime: number
  eventPrice: number
  action: 'DELEGATE' | 'UNDELEGATE'
  windowMinutes: number
}

const VOL_THRESHOLD = 0.05

export default function CandleChart({ bars, eventTime, eventPrice, action, windowMinutes }: CandleChartProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [hovered, setHovered] = useState<(OHLCVBar & { x?: number; y?: number }) | null>(null)

  useEffect(() => {
    if (!containerRef.current || !bars.length) return
    let chart: any = null
    let ro: ResizeObserver | null = null

    const initChart = async () => {
      const { createChart, CrosshairMode, LineStyle, ColorType } = await import('lightweight-charts')
      const el = containerRef.current!
      const BG = '#131722'

      chart = createChart(el, {
        width: el.clientWidth,
        height: el.clientHeight,
        layout: {
          background: { type: ColorType.Solid, color: BG },
          textColor: '#5a7a9a',
          fontFamily: 'Trebuchet MS, sans-serif',
          fontSize: 13,
        },
        grid: {
          vertLines: { color: '#1c2537', style: LineStyle.Solid },
          horzLines: { color: '#1c2537', style: LineStyle.Solid },
        },
        crosshair: {
          mode: CrosshairMode.Normal,
          vertLine: { color: '#3a5578', width: 1, style: LineStyle.Dashed, labelBackgroundColor: '#1e3048' },
          horzLine: { color: '#3a5578', width: 1, style: LineStyle.Dashed, labelBackgroundColor: '#c0392b' },
        },
        rightPriceScale: {
          borderColor: '#1c2537',
          textColor: '#5a7a9a',
          scaleMargins: { top: 0.06, bottom: 0.20 },
        },
        timeScale: {
          borderColor: '#1c2537',
          timeVisible: true,
          secondsVisible: false,
          rightOffset: 10,
          barSpacing: 12,
        },
        handleScale: true,
        handleScroll: true,
      })

      // Layer 1: dashed teal line with circle dots
      const lineSeries = chart.addLineSeries({
        color: '#26a69a',
        lineWidth: 1,
        lineStyle: LineStyle.Dashed,
        pointMarkersVisible: true,
        pointMarkersRadius: 3,
        lastValueVisible: false,
        priceLineVisible: false,
        crosshairMarkerVisible: true,
        crosshairMarkerRadius: 5,
        crosshairMarkerBorderColor: '#26a69a',
        crosshairMarkerBackgroundColor: BG,
        crosshairMarkerBorderWidth: 2,
      })
      lineSeries.setData(bars.map(b => ({ time: b.time as any, value: b.close })))

      // Layer 2: candlestick — transparent on zero-vol bars
      const candleSeries = chart.addCandlestickSeries({
        upColor:         '#26a69a',
        downColor:       '#ef5350',
        borderUpColor:   '#26a69a',
        borderDownColor: '#ef5350',
        wickUpColor:     '#26a69a',
        wickDownColor:   '#ef5350',
        lastValueVisible: true,
        priceLineVisible: false,
      })
      candleSeries.setData(
        bars.map(b => ({
          time: b.time as any,
          open: b.open, high: b.high, low: b.low, close: b.close,
          ...(b.volume > VOL_THRESHOLD ? {} : {
            color: 'transparent', borderColor: 'transparent', wickColor: 'transparent',
          }),
        }))
      )

      // Layer 3: volume histogram
      const volSeries = chart.addHistogramSeries({
        priceFormat: { type: 'volume' as const },
        priceScaleId: 'vol',
        lastValueVisible: false,
        priceLineVisible: false,
      })
      chart.priceScale('vol').applyOptions({ scaleMargins: { top: 0.84, bottom: 0 } })
      volSeries.setData(
        bars.map(b => ({
          time: b.time as any,
          value: b.volume,
          color: b.volume <= VOL_THRESHOLD ? 'transparent'
            : b.close >= b.open ? 'rgba(38,166,154,0.4)' : 'rgba(239,83,80,0.4)',
        }))
      )

      // Layer 4: event price dashed line
      const eventColor = action === 'UNDELEGATE' ? '#ef5350' : '#26a69a'
      candleSeries.createPriceLine({
        price: eventPrice,
        color: eventColor,
        lineWidth: 1,
        lineStyle: LineStyle.Dashed,
        axisLabelVisible: true,
        title: '',
      })

      // Layer 5: event marker
      candleSeries.setMarkers([{
        time: eventTime as any,
        position: action === 'UNDELEGATE' ? 'aboveBar' : 'belowBar',
        color: eventColor,
        shape: action === 'UNDELEGATE' ? 'arrowDown' : 'arrowUp',
        text: action === 'UNDELEGATE' ? 'UNSTAKE' : 'STAKE',
        size: 2,
      }])

      chart.subscribeCrosshairMove((param: any) => {
        if (!param.point || !param.time || !param.seriesData) { setHovered(null); return }
        const candle = param.seriesData.get(candleSeries)
        const vol    = param.seriesData.get(volSeries)
        const line   = param.seriesData.get(lineSeries)
        const close  = candle?.close ?? line?.value ?? null
        if (close == null) { setHovered(null); return }
        setHovered({
          time: param.time, open: candle?.open ?? close,
          high: candle?.high ?? close, low: candle?.low ?? close,
          close, volume: vol?.value ?? 0, x: param.point.x, y: param.point.y,
        })
      })

      chart.timeScale().fitContent()
      ro = new ResizeObserver(() => {
        if (el && chart) chart.applyOptions({ width: el.clientWidth, height: el.clientHeight })
      })
      ro.observe(el)
    }

    initChart()
    return () => { ro?.disconnect(); chart?.remove() }
  }, [bars, eventTime, eventPrice, action, windowMinutes])

  const isUp   = hovered ? hovered.close >= hovered.open : false
  const pct    = hovered && hovered.open > 0 ? ((hovered.close - hovered.open) / hovered.open) * 100 : 0
  const hasVol = (hovered?.volume ?? 0) > VOL_THRESHOLD

  return (
    <div className="relative w-full h-full" style={{ background: '#131722' }}>
      {/* OHLCV legend — bigger font */}
      <div
        className="absolute top-3 left-4 z-10 flex flex-wrap items-center gap-x-4 gap-y-1 pointer-events-none select-none"
        style={{ fontFamily: 'Trebuchet MS, sans-serif', fontSize: '13px' }}
      >
        <span style={{ color: '#26a69a', fontWeight: 700 }}>ω</span>
        <span style={{ color: '#5a7a9a' }}>· 1 · Bittensor</span>
        <span style={{ color: '#1c2f47' }}>│</span>

        {hovered ? (
          <>
            <span style={{ color: '#5a7a9a' }}>O</span>
            <span style={{ color: hasVol ? (isUp ? '#26a69a' : '#ef5350') : '#5a7a9a' }}>
              {hovered.open.toFixed(6)}
            </span>
            <span style={{ color: '#5a7a9a' }}>H</span>
            <span style={{ color: '#26a69a' }}>{hovered.high.toFixed(6)}</span>
            <span style={{ color: '#5a7a9a' }}>L</span>
            <span style={{ color: '#ef5350' }}>{hovered.low.toFixed(6)}</span>
            <span style={{ color: '#5a7a9a' }}>C</span>
            <span style={{ color: isUp ? '#26a69a' : '#ef5350' }}>{hovered.close.toFixed(6)}</span>
            <span style={{ color: isUp ? '#26a69a' : '#ef5350' }}>
              {isUp ? '+' : ''}{pct.toFixed(4)}%
            </span>
            {hasVol && (
              <>
                <span style={{ color: '#1c2f47' }}>│</span>
                <span style={{ color: '#5a7a9a' }}>Vol</span>
                <span style={{ color: '#4a90c4' }}>{hovered.volume.toFixed(4)}</span>
              </>
            )}
          </>
        ) : (
          <span style={{ color: '#2a4060' }}>Volume  SMA  0</span>
        )}
      </div>
      <div ref={containerRef} className="w-full h-full" />
    </div>
  )
}
