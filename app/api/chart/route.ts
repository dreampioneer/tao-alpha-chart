import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'  // ensure Node.js runtime, not Edge

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const symbol     = searchParams.get('symbol')
  const from       = searchParams.get('from')
  const to         = searchParams.get('to')
  const resolution = searchParams.get('resolution') || '1'
  const countback  = searchParams.get('countback')  || '200'

  if (!symbol || !from || !to) {
    return NextResponse.json(
      { error: 'Missing required params: symbol, from, to' },
      { status: 400 }
    )
  }

  const upstream = `https://taostats.io/api/dtao/udf/history?symbol=${symbol}&resolution=${resolution}&from=${from}&to=${to}&countback=${countback}`

  try {
    const res = await fetch(upstream, {
      method: 'GET',
      headers: {
        'Accept':          'application/json, text/plain, */*',
        'Accept-Language': 'en-US,en;q=0.9',
        'Cache-Control':   'no-cache',
        'Pragma':          'no-cache',
        'Referer':         'https://taostats.io/',
        'Origin':          'https://taostats.io',
        // Mimic a real browser user-agent so the server doesn't block us
        'User-Agent':      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36',
      },
      // No Next.js cache — always fresh data
      cache: 'no-store',
    })

    if (!res.ok) {
      const text = await res.text().catch(() => '')
      console.error('[chart proxy] upstream error', res.status, text.slice(0, 200))
      return NextResponse.json(
        { error: `Upstream returned ${res.status}`, detail: text.slice(0, 200) },
        { status: res.status }
      )
    }

    const data = await res.json()

    return NextResponse.json(data, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60',
      },
    })
  } catch (e: any) {
    console.error('[chart proxy] fetch error', e)
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
