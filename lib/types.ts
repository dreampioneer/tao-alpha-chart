export interface TradeEvent {
  id: string
  block_number: number
  timestamp: string
  action: 'DELEGATE' | 'UNDELEGATE'
  nominator: { ss58: string; hex: string }
  delegate: { ss58: string; hex: string }
  delegate_name: string
  amount: string
  alpha: string
  usd: string
  alpha_price_in_tao: string
  alpha_price_in_usd: string
  slippage: string
  fee: string
  netuid: number
  extrinsic_id: string
  is_transfer: null | boolean
  transfer_address: null | string
}

export interface OHLCVBar {
  time: number
  open: number
  high: number
  low: number
  close: number
  volume: number
}

export interface TaoStatsResponse {
  s: string
  t: number[]
  o: number[]
  h: number[]
  l: number[]
  c: number[]
  v: number[]
}

export interface ChartAnnotation {
  time: number
  price: number
  type: 'event'
  action: 'DELEGATE' | 'UNDELEGATE'
  label: string
}
