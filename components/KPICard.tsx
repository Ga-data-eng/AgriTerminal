
import React from 'react';

interface KPICardProps {
  label: string;
  value: string | number;
  change?: number;
  isPercent?: boolean;
}

const KPICard: React.FC<KPICardProps> = ({ label, value, change, isPercent }) => {
  const isPositive = change !== undefined && change >= 0;
  
  return (
    <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl hover:border-slate-700 transition-colors">
      <p className="text-sm text-slate-400 mb-1">{label}</p>
      <div className="flex items-end justify-between">
        <h3 className="text-2xl font-bold font-mono text-white">{value}</h3>
        {change !== undefined && (
          <span className={`text-sm font-medium ${isPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
            {isPositive ? '▲' : '▼'} {(change * 100).toFixed(2)}%
          </span>
        )}
      </div>
    </div>
  );
};

export default KPICard;
