
export enum AssetClass {
  EQUITY = 'Equity',
  ETF = 'ETF',
  COMMODITY = 'Commodity',
  FX = 'FX',
  RATE = 'Rate'
}

export enum Region {
  BRAZIL = 'Brazil',
  GLOBAL = 'Global',
  US = 'US'
}

export interface Asset {
  ticker: string;
  name: string;
  assetClass: AssetClass;
  region: Region;
  currency: string;
  sector?: string;
  description: string;
}

export interface PricePoint {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface AssetMetrics {
  ticker: string;
  lastPrice: number;
  dailyReturn: number;
  weeklyReturn: number;
  monthlyReturn: number;
  ytdReturn: number;
  volatility20d: number;
  drawdown1y: number;
  dist52wHigh: number;
  ma20: number;
  ma50: number;
  ma200: number;
}

export interface ScenarioImpact {
  factor: string;
  change: number;
  estimatedImpact: number;
}

export interface ScenarioResult {
  totalImpact: number;
  breakdown: ScenarioImpact[];
  confidence: number;
  reasoning: string;
}
