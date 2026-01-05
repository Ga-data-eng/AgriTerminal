
import { PricePoint, AssetMetrics, AssetClass, Asset } from '../types';

/**
 * Robust synthetic data generator to simulate realistic agribusiness market behavior
 */
export class MarketDataService {
  private static instance: MarketDataService;
  private cache: Map<string, PricePoint[]> = new Map();

  private constructor() {}

  static getInstance() {
    if (!MarketDataService.instance) {
      MarketDataService.instance = new MarketDataService();
    }
    return MarketDataService.instance;
  }

  generateHistoricalData(ticker: string, days: number = 252): PricePoint[] {
    if (this.cache.has(ticker)) return this.cache.get(ticker)!;

    const data: PricePoint[] = [];
    let currentPrice = 100 + Math.random() * 50;
    if (ticker.includes('USDBRL')) currentPrice = 5.0 + Math.random() * 0.5;
    if (ticker.includes('ZS=F')) currentPrice = 1400 + Math.random() * 200;

    const now = new Date();
    const volatility = 0.015 + Math.random() * 0.01;

    for (let i = days; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      
      // Skip weekends
      if (date.getDay() === 0 || date.getDay() === 6) continue;

      const change = currentPrice * volatility * (Math.random() - 0.48); // Slight upward bias
      const open = currentPrice;
      const close = currentPrice + change;
      const high = Math.max(open, close) + Math.random() * (currentPrice * 0.01);
      const low = Math.min(open, close) - Math.random() * (currentPrice * 0.01);
      const volume = 1000000 + Math.floor(Math.random() * 5000000);

      data.push({
        date: date.toISOString().split('T')[0],
        open,
        high,
        low,
        close,
        volume
      });

      currentPrice = close;
    }

    this.cache.set(ticker, data);
    return data;
  }

  getMetrics(ticker: string): AssetMetrics {
    const data = this.generateHistoricalData(ticker);
    const lastIdx = data.length - 1;
    const last = data[lastIdx];
    const prev = data[lastIdx - 1];
    
    const calculateReturn = (startIdx: number) => {
      const start = data[Math.max(0, startIdx)];
      return (last.close - start.close) / start.close;
    };

    const returns = data.slice(-20).map((p, i, arr) => i === 0 ? 0 : (p.close - arr[i-1].close) / arr[i-1].close);
    const avgReturn = returns.reduce((a, b) => a + b, 0) / returns.length;
    const variance = returns.reduce((a, b) => a + Math.pow(b - avgReturn, 2), 0) / returns.length;
    const vol = Math.sqrt(variance) * Math.sqrt(252);

    const prices = data.map(p => p.close);
    const maxPrice = Math.max(...prices);
    const dd = (maxPrice - last.close) / maxPrice;

    const ma = (windowSize: number) => {
      const subset = data.slice(-windowSize);
      return subset.reduce((acc, p) => acc + p.close, 0) / subset.length;
    };

    return {
      ticker,
      lastPrice: last.close,
      dailyReturn: (last.close - prev.close) / prev.close,
      weeklyReturn: calculateReturn(lastIdx - 5),
      monthlyReturn: calculateReturn(lastIdx - 20),
      ytdReturn: calculateReturn(0),
      volatility20d: vol,
      drawdown1y: dd,
      dist52wHigh: (maxPrice - last.close) / maxPrice,
      ma20: ma(20),
      ma50: ma(50),
      ma200: ma(200)
    };
  }

  getCorrelation(tickerA: string, tickerB: string): number {
    const dataA = this.generateHistoricalData(tickerA).slice(-60);
    const dataB = this.generateHistoricalData(tickerB).slice(-60);
    
    const returnsA = dataA.map((p, i, arr) => i === 0 ? 0 : (p.close - arr[i-1].close) / arr[i-1].close);
    const returnsB = dataB.map((p, i, arr) => i === 0 ? 0 : (p.close - arr[i-1].close) / arr[i-1].close);

    const meanA = returnsA.reduce((a, b) => a + b, 0) / returnsA.length;
    const meanB = returnsB.reduce((a, b) => a + b, 0) / returnsB.length;

    let num = 0, denA = 0, denB = 0;
    for (let i = 0; i < returnsA.length; i++) {
      num += (returnsA[i] - meanA) * (returnsB[i] - meanB);
      denA += Math.pow(returnsA[i] - meanA, 2);
      denB += Math.pow(returnsB[i] - meanB, 2);
    }

    return num / Math.sqrt(denA * denB);
  }
}
