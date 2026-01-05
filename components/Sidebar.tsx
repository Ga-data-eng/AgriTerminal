
import React from 'react';

type View = 'overview' | 'screener' | 'commodities' | 'risk' | 'scenario' | 'health';

interface SidebarProps {
  currentView: View;
  setView: (view: View) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView }) => {
  const navItems = [
    { id: 'overview', label: 'Market Overview', icon: '📊' },
    { id: 'screener', label: 'Equities & ETFs', icon: '📈' },
    { id: 'commodities', label: 'Commodities', icon: '🌾' },
    { id: 'risk', label: 'Risk & Correlation', icon: '⚖️' },
    { id: 'scenario', label: 'Scenario Builder', icon: '🏗️' },
    { id: 'health', label: 'Data Health', icon: '🏥' },
  ];

  return (
    <div className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col shrink-0 h-screen sticky top-0">
      <div className="p-6">
        <div className="flex items-center gap-2 mb-8">
          <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center font-bold text-slate-950">A</div>
          <span className="font-bold text-xl tracking-tight text-white">AgriTerminal</span>
        </div>
        
        <nav className="space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setView(item.id as View)}
              className={`w-full text-left px-4 py-3 rounded-xl transition-all flex items-center gap-3 ${
                currentView === item.id 
                  ? 'bg-emerald-500/10 text-emerald-400 font-medium' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </div>

      <div className="mt-auto p-6 border-t border-slate-800 bg-slate-900/50">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
          <span className="text-xs text-slate-400 font-mono">LIVE FEED CONNECTED</span>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
