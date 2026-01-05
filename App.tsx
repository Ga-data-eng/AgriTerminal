
import React, { useState, useEffect, useMemo } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  AreaChart, Area, BarChart, Bar, ReferenceLine, ScatterChart, Scatter, ZAxis
} from 'recharts';
import Sidebar from './components/Sidebar';
import KPICard from './components/KPICard';
import { MarketDataService } from './services/marketDataService';
import { GeminiService } from './services/geminiService';
import { AGRI_UNIVERSE, CATEGORY_COLORS } from './constants';
import { Asset, AssetClass, AssetMetrics, PricePoint, ScenarioResult } from './types';

const App: React.FC = () => {
  const [view, setView] = useState<'overview' | 'screener' | 'commodities' | 'risk' | 'scenario' | 'health'>('overview');
  const [selectedAsset, setSelectedAsset] = useState<Asset>(AGRI_UNIVERSE[0]);
  const [metrics, setMetrics] = useState<Record<string, AssetMetrics>>({});
  const [outlook, setOutlook] = useState<string>('Loading market insights...');
  const [scenario, setScenario] = useState<ScenarioResult | null>(null);
  const [loadingScenario, setLoadingScenario] = useState(false);

  // Scenario inputs
  const [shockComm, setShockComm] = useState(5);
  const [shockFX, setShockFX] = useState(2);
  const [shockRates, setShockRates] = useState(50);

  const mds = MarketDataService.getInstance();
  const gemini = useMemo(() => new GeminiService(), []);

  useEffect(() => {
    const newMetrics: Record<string, AssetMetrics> = {};
    AGRI_UNIVERSE.forEach(asset => {
      newMetrics[asset.ticker] = mds.getMetrics(asset.ticker);
    });
    setMetrics(newMetrics);

    gemini.getMarketOutlook(AGRI_UNIVERSE.slice(0, 3).map(a => a.name))
      .then(setOutlook);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const runScenario = async () => {
    setLoadingScenario(true);
    const res = await gemini.analyzeScenario(shockComm, shockFX, shockRates);
    setScenario(res);
    setLoadingScenario(false);
  };

  const currentHistory = useMemo(() => mds.generateHistoricalData(selectedAsset.ticker), [selectedAsset]);

  const renderOverview = () => {
    const mainBenchmarks = ['USDBRL=X', 'ZS=F', 'SLCE3.SA', 'MOO'];
    return (
      <div className="space-y-6">
        <header className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-white">Market Overview</h1>
            <p className="text-slate-400 mt-1">Cross-asset agribusiness performance dashboard</p>
          </div>
          <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-xl max-w-md">
            <p className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-1">Gemini AI Outlook</p>
            <p className="text-sm text-slate-200 italic">"{outlook}"</p>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {mainBenchmarks.map(ticker => {
            const m = metrics[ticker];
            if (!m) return null;
            const asset = AGRI_UNIVERSE.find(a => a.ticker === ticker)!;
            return <KPICard key={ticker} label={asset.name} value={m.lastPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} change={m.dailyReturn} />;
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 p-6 rounded-2xl">
            <h3 className="text-lg font-semibold text-white mb-4">Relative Performance (YTD)</h3>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={currentHistory.slice(-100)}>
                  <defs>
                    <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="date" stroke="#64748b" fontSize={10} hide />
                  <YAxis stroke="#64748b" fontSize={10} domain={['auto', 'auto']} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#fff' }}
                    itemStyle={{ color: '#10b981' }}
                  />
                  <Area type="monotone" dataKey="close" stroke="#10b981" fillOpacity={1} fill="url(#colorPrice)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
            <h3 className="text-lg font-semibold text-white mb-4">Top Movers (Daily)</h3>
            <div className="space-y-4">
              {/* Fix: Explicitly cast Object.values to AssetMetrics[] to provide type safety for the sort and map callbacks */}
              {(Object.values(metrics) as AssetMetrics[])
                .sort((a, b) => Math.abs(b.dailyReturn) - Math.abs(a.dailyReturn))
                .slice(0, 6)
                .map(m => {
                  const asset = AGRI_UNIVERSE.find(a => a.ticker === m.ticker)!;
                  return (
                    <div key={m.ticker} className="flex items-center justify-between group cursor-pointer" onClick={() => { setSelectedAsset(asset); setView('screener'); }}>
                      <div>
                        <p className="text-sm font-medium text-white group-hover:text-emerald-400 transition-colors">{asset.name}</p>
                        <p className="text-xs text-slate-500">{m.ticker}</p>
                      </div>
                      <div className={`text-sm font-mono ${m.dailyReturn >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {m.dailyReturn >= 0 ? '+' : ''}{(m.dailyReturn * 100).toFixed(2)}%
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderScreener = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-white">Equities & ETFs</h1>
          <p className="text-slate-400 mt-1">Screener and performance metrics</p>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-800/50 text-slate-400 text-xs font-bold uppercase tracking-wider">
            <tr>
              <th className="px-6 py-4">Asset</th>
              <th className="px-6 py-4">Price</th>
              <th className="px-6 py-4">1D %</th>
              <th className="px-6 py-4">YTD %</th>
              <th className="px-6 py-4">Vol (20D)</th>
              <th className="px-6 py-4">52W Drawdown</th>
              <th className="px-6 py-4">MAs</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 text-sm">
            {AGRI_UNIVERSE
              .filter(a => a.assetClass === AssetClass.EQUITY || a.assetClass === AssetClass.ETF)
              .map(asset => {
                const m = metrics[asset.ticker];
                if (!m) return null;
                const trend = m.lastPrice > m.ma50 ? '▲' : '▼';
                return (
                  <tr 
                    key={asset.ticker} 
                    onClick={() => setSelectedAsset(asset)}
                    className={`hover:bg-slate-800/40 cursor-pointer transition-colors ${selectedAsset.ticker === asset.ticker ? 'bg-slate-800/60' : ''}`}
                  >
                    <td className="px-6 py-4">
                      <div className="font-bold text-white">{asset.ticker}</div>
                      <div className="text-xs text-slate-500">{asset.name}</div>
                    </td>
                    <td className="px-6 py-4 font-mono">{m.lastPrice.toFixed(2)}</td>
                    <td className={`px-6 py-4 font-mono ${m.dailyReturn >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {(m.dailyReturn * 100).toFixed(2)}%
                    </td>
                    <td className={`px-6 py-4 font-mono ${m.ytdReturn >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {(m.ytdReturn * 100).toFixed(1)}%
                    </td>
                    <td className="px-6 py-4 text-slate-300 font-mono">{(m.volatility20d * 100).toFixed(1)}%</td>
                    <td className="px-6 py-4 text-rose-400/80 font-mono">{(m.drawdown1y * 100).toFixed(1)}%</td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${m.lastPrice > m.ma20 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>20</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${m.lastPrice > m.ma50 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>50</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${m.lastPrice > m.ma200 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>200</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h3 className="text-xl font-bold text-white">{selectedAsset.name} ({selectedAsset.ticker})</h3>
              <p className="text-sm text-slate-400">{selectedAsset.description}</p>
            </div>
            <div className={`px-3 py-1 rounded-full text-xs font-bold ${CATEGORY_COLORS[selectedAsset.assetClass] || 'text-white'} bg-white/5`}>
              {selectedAsset.assetClass}
            </div>
          </div>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={currentHistory}>
                <XAxis dataKey="date" hide />
                <YAxis domain={['auto', 'auto']} hide />
                <Tooltip />
                <Area type="monotone" dataKey="close" stroke="#10b981" fill="#10b981" fillOpacity={0.1} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col justify-center">
          <h3 className="text-lg font-semibold text-white mb-6">Technical Signal</h3>
          <div className="flex items-center gap-12">
            <div className="text-center">
              <div className="text-4xl mb-2">{metrics[selectedAsset.ticker]?.lastPrice > metrics[selectedAsset.ticker]?.ma50 ? '🐂' : '🐻'}</div>
              <p className="text-xs text-slate-500 uppercase font-bold tracking-widest">Sentiment</p>
            </div>
            <div className="space-y-4 flex-1">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-400">RSI (14)</span>
                  <span className="text-white font-mono">58.4</span>
                </div>
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500" style={{ width: '58%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-400">Volatility</span>
                  <span className="text-white font-mono">High</span>
                </div>
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-500" style={{ width: '80%' }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderScenario = () => (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold text-white">Scenario Analysis</h1>
        <p className="text-slate-400 mt-1">Stress test your exposure using Gemini AI Quantitative reasoning</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-8">
          <h3 className="text-lg font-semibold text-white mb-4">Input Shocks</h3>
          
          <div className="space-y-4">
            <label className="block">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-300">Commodity Prices (Avg)</span>
                <span className={`font-mono ${shockComm >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>{shockComm > 0 ? '+' : ''}{shockComm}%</span>
              </div>
              <input type="range" min="-30" max="30" value={shockComm} onChange={(e) => setShockComm(parseInt(e.target.value))} className="w-full accent-emerald-500" />
            </label>

            <label className="block">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-300">USD/BRL (FX Shift)</span>
                <span className={`font-mono ${shockFX >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>{shockFX > 0 ? '+' : ''}{shockFX}%</span>
              </div>
              <input type="range" min="-20" max="20" value={shockFX} onChange={(e) => setShockFX(parseInt(e.target.value))} className="w-full accent-blue-500" />
            </label>

            <label className="block">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-300">Interest Rates (Selic)</span>
                <span className="font-mono text-slate-300">{shockRates > 0 ? '+' : ''}{shockRates} bps</span>
              </div>
              <input type="range" min="-200" max="400" step="25" value={shockRates} onChange={(e) => setShockRates(parseInt(e.target.value))} className="w-full accent-rose-500" />
            </label>
          </div>

          <button 
            onClick={runScenario}
            disabled={loadingScenario}
            className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-emerald-900/20"
          >
            {loadingScenario ? 'Analyzing Mechanisms...' : 'Run Simulation'}
          </button>
        </div>

        <div className="lg:col-span-2 space-y-6">
          {scenario ? (
            <div className="bg-slate-900 border border-slate-800 p-8 rounded-2xl animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-start justify-between mb-8">
                <div>
                  <h3 className="text-2xl font-bold text-white mb-2">Impact Result</h3>
                  <div className={`text-5xl font-mono font-bold ${scenario.totalImpact >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {scenario.totalImpact >= 0 ? '+' : ''}{scenario.totalImpact.toFixed(2)}%
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-500 font-bold uppercase tracking-widest mb-1">Confidence Score</div>
                  <div className="text-xl text-white font-mono">{(scenario.confidence * 100).toFixed(0)}%</div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                {scenario.breakdown.map((item, i) => (
                  <div key={i} className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50">
                    <p className="text-xs text-slate-400 mb-1">{item.factor}</p>
                    <div className={`text-lg font-mono font-bold ${item.estimatedImpact >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {item.estimatedImpact >= 0 ? '+' : ''}{item.estimatedImpact.toFixed(2)}%
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-slate-800 pt-6">
                <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-3">Analysis Narrative</h4>
                <p className="text-slate-300 leading-relaxed text-sm">
                  {scenario.reasoning}
                </p>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center bg-slate-900/30 border border-dashed border-slate-800 rounded-2xl p-12 text-center">
              <div className="text-4xl mb-4">🧪</div>
              <p className="text-slate-400">Select shocks on the left and run simulation to see the estimated portfolio impact based on linear factor modeling and Gemini intelligence.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (view) {
      case 'overview': return renderOverview();
      case 'screener': return renderScreener();
      case 'scenario': return renderScenario();
      default: return (
        <div className="flex flex-col items-center justify-center h-[60vh] text-slate-500">
          <span className="text-4xl mb-4">🚧</span>
          <p>Module currently under development for high-precision data ingestion.</p>
        </div>
      );
    }
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar currentView={view} setView={setView} />
      <main className="flex-1 bg-slate-950 p-8 overflow-y-auto">
        <div className="max-w-7xl mx-auto">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;
