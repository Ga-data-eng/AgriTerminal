
import React from 'react';
import { Asset, AssetClass, Region } from './types';

export const AGRI_UNIVERSE: Asset[] = [
  // Brazil Equities
  { ticker: 'SLCE3.SA', name: 'SLC Agrícola', assetClass: AssetClass.EQUITY, region: Region.BRAZIL, currency: 'BRL', sector: 'Farming', description: 'One of the largest grain producers in Brazil.' },
  { ticker: 'AGRO3.SA', name: 'BrasilAgro', assetClass: AssetClass.EQUITY, region: Region.BRAZIL, currency: 'BRL', sector: 'Real Estate/Agri', description: 'Acquisition and development of agricultural land.' },
  { ticker: 'SMTO3.SA', name: 'São Martinho', assetClass: AssetClass.EQUITY, region: Region.BRAZIL, currency: 'BRL', sector: 'Sugar & Ethanol', description: 'Leading producer of sugar and ethanol.' },
  { ticker: 'JBSS3.SA', name: 'JBS', assetClass: AssetClass.EQUITY, region: Region.BRAZIL, currency: 'BRL', sector: 'Protein', description: 'Global leader in animal protein processing.' },
  { ticker: 'RAIZ4.SA', name: 'Raízen', assetClass: AssetClass.EQUITY, region: Region.BRAZIL, currency: 'BRL', sector: 'Sugar & Ethanol', description: 'Joint venture for sugar, ethanol and fuel distribution.' },
  
  // Global ETFs
  { ticker: 'MOO', name: 'VanEck Agribusiness', assetClass: AssetClass.ETF, region: Region.GLOBAL, currency: 'USD', description: 'Broad agribusiness equity exposure.' },
  { ticker: 'VEGI', name: 'iShares Agribusiness', assetClass: AssetClass.ETF, region: Region.GLOBAL, currency: 'USD', description: 'Global agriculture sector index tracker.' },
  
  // Commodities (Proxies)
  { ticker: 'ZS=F', name: 'Soybeans', assetClass: AssetClass.COMMODITY, region: Region.GLOBAL, currency: 'USD', description: 'CBOT Soybeans Futures.' },
  { ticker: 'ZC=F', name: 'Corn', assetClass: AssetClass.COMMODITY, region: Region.GLOBAL, currency: 'USD', description: 'CBOT Corn Futures.' },
  { ticker: 'KC=F', name: 'Coffee', assetClass: AssetClass.COMMODITY, region: Region.GLOBAL, currency: 'USD', description: 'ICE Coffee C Futures.' },
  { ticker: 'SB=F', name: 'Sugar', assetClass: AssetClass.COMMODITY, region: Region.GLOBAL, currency: 'USD', description: 'ICE Sugar No. 11 Futures.' },
  
  // FX
  { ticker: 'USDBRL=X', name: 'USD/BRL', assetClass: AssetClass.FX, region: Region.BRAZIL, currency: 'BRL', description: 'US Dollar vs Brazilian Real.' },
  { ticker: 'DX-Y.NYB', name: 'DXY Index', assetClass: AssetClass.FX, region: Region.GLOBAL, currency: 'USD', description: 'US Dollar Index.' },
];

export const CATEGORY_COLORS: Record<string, string> = {
  [AssetClass.EQUITY]: 'text-emerald-400',
  [AssetClass.ETF]: 'text-blue-400',
  [AssetClass.COMMODITY]: 'text-amber-400',
  [AssetClass.FX]: 'text-purple-400',
  [AssetClass.RATE]: 'text-rose-400',
};
