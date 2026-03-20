import { TaoStatsResponse, OHLCVBar } from './types'

export async function fetchSubnetChart(
  netuid: number,
  timestampSeconds: number,
  windowMinutes = 20
): Promise<OHLCVBar[]> {
  const from = timestampSeconds - windowMinutes * 60
  const to = timestampSeconds + windowMinutes * 60
  const symbol = `SUB-${netuid + 1}` // netuid 63 → SUB-64

  // Always use the local proxy — never call TaoStats directly from the browser
  const params = new URLSearchParams({
    symbol,
    resolution: '1',
    from: String(from),
    to: String(to),
    countback: '200',
  })

  const res = await fetch(`/api/chart?${params}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  })

  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error || `API error: ${res.status}`)
  }

  const data: TaoStatsResponse = await res.json()
  if (data.s !== 'ok' || !data.t?.length) return []

  return data.t.map((t, i) => ({
    time: t,
    open:   data.o[i],
    high:   data.h[i],
    low:    data.l[i],
    close:  data.c[i],
    volume: data.v[i],
  }))
}

export function formatTao(raw: string, decimals = 9): number {
  return parseInt(raw) / Math.pow(10, decimals)
}

export function formatAlpha(raw: string, decimals = 9): number {
  return parseInt(raw) / Math.pow(10, decimals)
}

export function truncateAddress(addr: string, chars = 6): string {
  return `${addr.slice(0, chars)}…${addr.slice(-chars)}`
}

export function formatUSD(val: string | number): string {
  const n = typeof val === 'string' ? parseFloat(val) : val
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(n)
}

export function formatNumber(val: number, decimals = 4): string {
  return val.toLocaleString('en-US', { maximumFractionDigits: decimals })
}
