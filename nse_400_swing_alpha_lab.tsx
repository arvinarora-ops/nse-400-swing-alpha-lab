import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  Activity,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  Download,
  ExternalLink,
  Filter,
  Flame,
  Globe,
  Layers,
  Radio,
  RefreshCw,
  Search,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
  X,
  Zap
} from 'lucide-react';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';

// ============================================================================
// DEFAULT LIVE GITHUB DATA FILE & STORAGE KEYS
// ============================================================================
const DEFAULT_GITHUB_DATA_URL =
  'https://raw.githubusercontent.com/arvinarora-ops/nse-alphadesk/main/market_data.json';
const GITHUB_API_DATA_URL =
  'https://api.github.com/repos/arvinarora-ops/nse-alphadesk/contents/market_data.json?ref=main';
const GITHUB_PAGES_DATA_URL =
  'https://arvinarora-ops.github.io/nse-alphadesk/market_data.json';
const GITHUB_REPO_BLOB_URL =
  'https://github.com/arvinarora-ops/nse-alphadesk/blob/main/market_data.json';
const TRADINGVIEW_SCAN_URL = 'https://scanner.tradingview.com/india/scan';

const STORAGE_KEYS = {
  GITHUB_URL: 'nse400_swing_lab_github_url_v2',
  SNAPSHOT: 'nse400_swing_lab_snapshot_v4'
};

// ============================================================================
// NSE 400 UNIVERSE METADATA LOOKUP (NIFTY 100 + MIDCAP 150 + SMALLCAP 150)
// ============================================================================
const NSE_400_UNIVERSE = [
  // NIFTY 100 / LARGE CAP LIQUID
  { symbol: 'SBIN', name: 'State Bank of India', sector: 'Banking', capTier: 'Nifty 100', basePrice: 842.5, pattern: 'Cup & Handle Breakout', trendType: 'Uptrend' },
  { symbol: 'RELIANCE', name: 'Reliance Industries Ltd.', sector: 'Energy', capTier: 'Nifty 100', basePrice: 1296.0, pattern: '21 EMA Bounce + Higher Low', trendType: 'Uptrend' },
  { symbol: 'ICICIBANK', name: 'ICICI Bank Ltd.', sector: 'Banking', capTier: 'Nifty 100', basePrice: 1318.4, pattern: 'Ascending Triangle', trendType: 'Uptrend' },
  { symbol: 'HDFCBANK', name: 'HDFC Bank Ltd.', sector: 'Banking', capTier: 'Nifty 100', basePrice: 1742.0, pattern: 'Bullish Flag Consolidation', trendType: 'Uptrend' },
  { symbol: 'INFY', name: 'Infosys Ltd.', sector: 'IT', capTier: 'Nifty 100', basePrice: 1864.5, pattern: '21 EMA Reclaim + Bullish Engulfing', trendType: 'Uptrend' },
  { symbol: 'BHARTIARTL', name: 'Bharti Airtel Ltd.', sector: 'Telecom', capTier: 'Nifty 100', basePrice: 1648.0, pattern: 'Channel Support Rebound', trendType: 'Uptrend' },
  { symbol: 'TATASTEEL', name: 'Tata Steel Ltd.', sector: 'Metals', capTier: 'Nifty 100', basePrice: 148.8, pattern: 'Double Bottom Neckline Test', trendType: 'Accumulation' },
  { symbol: 'NTPC', name: 'NTPC Ltd.', sector: 'Energy', capTier: 'Nifty 100', basePrice: 396.5, pattern: 'Darvas Box Breakout', trendType: 'Uptrend' },
  { symbol: 'POWERGRID', name: 'Power Grid Corp. of India', sector: 'Energy', capTier: 'Nifty 100', basePrice: 328.4, pattern: '21 EMA Pullback Entry', trendType: 'Uptrend' },
  { symbol: 'TATAMOTORS', name: 'Tata Motors Ltd.', sector: 'Auto', capTier: 'Nifty 100', basePrice: 814.2, pattern: 'Falling Wedge Breakout', trendType: 'Reversal' },
  { symbol: 'AXISBANK', name: 'Axis Bank Ltd.', sector: 'Banking', capTier: 'Nifty 100', basePrice: 1176.5, pattern: 'Higher High - Higher Low', trendType: 'Uptrend' },
  { symbol: 'WIPRO', name: 'Wipro Ltd.', sector: 'IT', capTier: 'Nifty 100', basePrice: 294.6, pattern: '21 EMA Crossover + Volume Surge', trendType: 'Uptrend' },
  { symbol: 'ONGC', name: 'Oil & Natural Gas Corp.', sector: 'Energy', capTier: 'Nifty 100', basePrice: 264.8, pattern: 'Horizontal Resistance Coiling', trendType: 'Consolidation' },
  { symbol: 'COALINDIA', name: 'Coal India Ltd.', sector: 'Energy', capTier: 'Nifty 100', basePrice: 432.5, pattern: 'Bullish Pennant', trendType: 'Uptrend' },
  { symbol: 'BPCL', name: 'Bharat Petroleum Corp.', sector: 'Energy', capTier: 'Nifty 100', basePrice: 308.4, pattern: '21 EMA Support Hold', trendType: 'Uptrend' },
  { symbol: 'HINDALCO', name: 'Hindalco Industries Ltd.', sector: 'Metals', capTier: 'Nifty 100', basePrice: 668.4, pattern: 'Ascending Channel', trendType: 'Uptrend' },
  { symbol: 'JSWSTEEL', name: 'JSW Steel Ltd.', sector: 'Metals', capTier: 'Nifty 100', basePrice: 978.3, pattern: 'Cup & Handle', trendType: 'Uptrend' },
  { symbol: 'SUNPHARMA', name: 'Sun Pharmaceutical Ind.', sector: 'Pharma', capTier: 'Nifty 100', basePrice: 1812.9, pattern: '21 EMA Trend Continuation', trendType: 'Uptrend' },
  { symbol: 'CIPLA', name: 'Cipla Ltd.', sector: 'Pharma', capTier: 'Nifty 100', basePrice: 1518.4, pattern: 'Symmetrical Triangle Apex', trendType: 'Consolidation' },
  { symbol: 'SHRIRAMFIN', name: 'Shriram Finance Ltd.', sector: 'Finance', capTier: 'Nifty 100', basePrice: 618.4, pattern: 'Breakout Retest at 21 EMA', trendType: 'Uptrend' },
  { symbol: 'TATACONSUM', name: 'Tata Consumer Products', sector: 'Consumer', capTier: 'Nifty 100', basePrice: 1042.8, pattern: 'Inverse Head & Shoulders', trendType: 'Reversal' },
  { symbol: 'ADANIPORTS', name: 'Adani Ports & SEZ Ltd.', sector: 'Infra', capTier: 'Nifty 100', basePrice: 1264.5, pattern: 'Bullish Harami + 21 EMA Bounce', trendType: 'Uptrend' },
  { symbol: 'VBL', name: 'Varun Beverages Ltd.', sector: 'Consumer', capTier: 'Nifty 100', basePrice: 612.0, pattern: '21 EMA Reclaim', trendType: 'Uptrend' },
  { symbol: 'ZOMATO', name: 'Zomato Ltd.', sector: 'Consumer', capTier: 'Nifty 100', basePrice: 268.4, pattern: 'Higher Base Breakout', trendType: 'Uptrend' },
  { symbol: 'ETERNAL', name: 'Eternal (Zomato) Ltd.', sector: 'Consumer', capTier: 'Nifty 100', basePrice: 268.4, pattern: 'Higher Base Breakout', trendType: 'Uptrend' },
  { symbol: 'DLF', name: 'DLF Ltd.', sector: 'Realty', capTier: 'Nifty 100', basePrice: 834.5, pattern: 'Ascending Triangle', trendType: 'Uptrend' },
  { symbol: 'GAIL', name: 'GAIL (India) Ltd.', sector: 'Energy', capTier: 'Nifty 100', basePrice: 204.5, pattern: '21 EMA Support + Rising Volume', trendType: 'Uptrend' },
  { symbol: 'IOC', name: 'Indian Oil Corporation', sector: 'Energy', capTier: 'Nifty 100', basePrice: 142.8, pattern: 'Base Breakout Setup', trendType: 'Accumulation' },
  { symbol: 'BANKBARODA', name: 'Bank of Baroda', sector: 'Banking', capTier: 'Nifty 100', basePrice: 248.6, pattern: 'Bullish Flag', trendType: 'Uptrend' },
  { symbol: 'PNB', name: 'Punjab National Bank', sector: 'Banking', capTier: 'Nifty 100', basePrice: 106.8, pattern: '21 EMA Crossover', trendType: 'Uptrend' },
  { symbol: 'CANBK', name: 'Canara Bank', sector: 'Banking', capTier: 'Nifty 100', basePrice: 105.4, pattern: 'Ascending Support Trendline', trendType: 'Uptrend' },
  { symbol: 'TCS', name: 'Tata Consultancy Services', sector: 'IT', capTier: 'Nifty 100', basePrice: 2568.0, pattern: '21 EMA Trend Continuation', trendType: 'Uptrend' },
  { symbol: 'HCLTECH', name: 'HCL Technologies Ltd.', sector: 'IT', capTier: 'Nifty 100', basePrice: 1536.0, pattern: 'Bullish Flag Breakout', trendType: 'Uptrend' },
  { symbol: 'TECHM', name: 'Tech Mahindra Ltd.', sector: 'IT', capTier: 'Nifty 100', basePrice: 955.5, pattern: '21 EMA Reclaim + VWMA Support', trendType: 'Uptrend' },
  { symbol: 'KOTAKBANK', name: 'Kotak Mahindra Bank', sector: 'Banking', capTier: 'Nifty 100', basePrice: 532.0, pattern: 'Ascending Channel', trendType: 'Uptrend' },
  { symbol: 'BAJFINANCE', name: 'Bajaj Finance Ltd.', sector: 'Finance', capTier: 'Nifty 100', basePrice: 7100.0, pattern: 'Higher High Structure', trendType: 'Uptrend' },
  { symbol: 'BAJAJFINSV', name: 'Bajaj Finserv Ltd.', sector: 'Finance', capTier: 'Nifty 100', basePrice: 1780.0, pattern: '21 EMA Support Hold', trendType: 'Uptrend' },
  { symbol: 'LT', name: 'Larsen & Toubro Ltd.', sector: 'Defence & Infra', capTier: 'Nifty 100', basePrice: 3650.0, pattern: 'Ascending Triangle', trendType: 'Uptrend' },
  { symbol: 'M&M', name: 'Mahindra & Mahindra', sector: 'Auto', capTier: 'Nifty 100', basePrice: 2980.0, pattern: 'Higher High Trendline', trendType: 'Uptrend' },
  { symbol: 'MARUTI', name: 'Maruti Suzuki India', sector: 'Auto', capTier: 'Nifty 100', basePrice: 11850.0, pattern: 'Consolidation Range', trendType: 'Consolidation' },
  { symbol: 'ITC', name: 'ITC Limited', sector: 'Consumer', capTier: 'Nifty 100', basePrice: 465.0, pattern: '21 EMA Pullback Entry', trendType: 'Uptrend' },
  { symbol: 'HINDUNILVR', name: 'Hindustan Unilever', sector: 'Consumer', capTier: 'Nifty 100', basePrice: 2380.0, pattern: 'Base Accumulation', trendType: 'Accumulation' },
  { symbol: 'TITAN', name: 'Titan Company Ltd.', sector: 'Consumer', capTier: 'Nifty 100', basePrice: 3420.0, pattern: 'Cup & Handle', trendType: 'Uptrend' },
  { symbol: 'HAL', name: 'Hindustan Aeronautics', sector: 'Defence & Infra', capTier: 'Nifty 100', basePrice: 4320.0, pattern: 'Bullish Flag', trendType: 'Uptrend' },

  // NIFTY MIDCAP 150
  { symbol: 'BEL', name: 'Bharat Electronics Ltd.', sector: 'Defence & Infra', capTier: 'Midcap 150', basePrice: 312.4, pattern: '21 EMA Bounce + Volume Expansion', trendType: 'Uptrend' },
  { symbol: 'TATAPOWER', name: 'Tata Power Company Ltd.', sector: 'Energy', capTier: 'Midcap 150', basePrice: 418.6, pattern: 'Cup & Handle', trendType: 'Uptrend' },
  { symbol: 'PFC', name: 'Power Finance Corp. Ltd.', sector: 'Finance', capTier: 'Midcap 150', basePrice: 468.5, pattern: '21 EMA Pullback + Hammer', trendType: 'Uptrend' },
  { symbol: 'RECLTD', name: 'REC Ltd.', sector: 'Finance', capTier: 'Midcap 150', basePrice: 524.2, pattern: 'Bullish Flag', trendType: 'Uptrend' },
  { symbol: 'FEDERALBNK', name: 'The Federal Bank Ltd.', sector: 'Banking', capTier: 'Midcap 150', basePrice: 204.2, pattern: 'Multi-Week Resistance Test', trendType: 'Uptrend' },
  { symbol: 'CHOLAFIN', name: 'Cholamandalam Inv. & Fin.', sector: 'Finance', capTier: 'Midcap 150', basePrice: 1324.0, pattern: '21 EMA Support Hold', trendType: 'Uptrend' },
  { symbol: 'ASHOKLEY', name: 'Ashok Leyland Ltd.', sector: 'Auto', capTier: 'Midcap 150', basePrice: 224.8, pattern: 'Ascending Triangle', trendType: 'Uptrend' },
  { symbol: 'MOTHERSON', name: 'Samvardhana Motherson', sector: 'Auto', capTier: 'Midcap 150', basePrice: 164.2, pattern: '21 EMA Reclaim', trendType: 'Uptrend' },
  { symbol: 'BHARATFORG', name: 'Bharat Forge Ltd.', sector: 'Auto', capTier: 'Midcap 150', basePrice: 1348.0, pattern: 'Higher Low Structure', trendType: 'Uptrend' },
  { symbol: 'AUROPHARMA', name: 'Aurobindo Pharma Ltd.', sector: 'Pharma', capTier: 'Midcap 150', basePrice: 1284.0, pattern: 'Darvas Box Consolidation', trendType: 'Uptrend' },
  { symbol: 'BIOCON', name: 'Biocon Ltd.', sector: 'Pharma', capTier: 'Midcap 150', basePrice: 354.6, pattern: 'Inverse Head & Shoulders', trendType: 'Reversal' },
  { symbol: 'VEDL', name: 'Vedanta Ltd.', sector: 'Metals', capTier: 'Midcap 150', basePrice: 468.9, pattern: '21 EMA Momentum Continuation', trendType: 'Uptrend' },
  { symbol: 'JINDALSTEL', name: 'Jindal Steel & Power Ltd.', sector: 'Metals', capTier: 'Midcap 150', basePrice: 942.4, pattern: 'Bullish Pennant', trendType: 'Uptrend' },
  { symbol: 'NMDC', name: 'NMDC Ltd.', sector: 'Metals', capTier: 'Midcap 150', basePrice: 234.5, pattern: '21 EMA Bounce', trendType: 'Uptrend' },
  { symbol: 'NATIONALUM', name: 'National Aluminium Co.', sector: 'Metals', capTier: 'Midcap 150', basePrice: 228.4, pattern: 'Breakout Retest', trendType: 'Uptrend' },
  { symbol: 'SAIL', name: 'Steel Authority of India', sector: 'Metals', capTier: 'Midcap 150', basePrice: 118.6, pattern: 'Double Bottom Breakout', trendType: 'Reversal' },
  { symbol: 'BHEL', name: 'Bharat Heavy Electricals', sector: 'Defence & Infra', capTier: 'Midcap 150', basePrice: 242.5, pattern: '21 EMA Crossover + Volume Surge', trendType: 'Uptrend' },
  { symbol: 'RVNL', name: 'Rail Vikas Nigam Ltd.', sector: 'Defence & Infra', capTier: 'Midcap 150', basePrice: 456.0, pattern: 'Symmetrical Triangle', trendType: 'Consolidation' },
  { symbol: 'IRCTC', name: 'IRCTC Ltd.', sector: 'Consumer', capTier: 'Midcap 150', basePrice: 824.0, pattern: '21 EMA Reclaim', trendType: 'Accumulation' },
  { symbol: 'INDHOTEL', name: 'Indian Hotels Co. Ltd.', sector: 'Consumer', capTier: 'Midcap 150', basePrice: 786.4, pattern: 'Higher High Trendline', trendType: 'Uptrend' },
  { symbol: 'HAVELLS', name: 'Havells India Ltd.', sector: 'Consumer', capTier: 'Midcap 150', basePrice: 1684.0, pattern: '21 EMA Support Rebound', trendType: 'Uptrend' },
  { symbol: 'VOLTAS', name: 'Voltas Ltd.', sector: 'Consumer', capTier: 'Midcap 150', basePrice: 1745.0, pattern: 'Ascending Channel', trendType: 'Uptrend' },
  { symbol: 'CROMPTON', name: 'Crompton Greaves Consumer', sector: 'Consumer', capTier: 'Midcap 150', basePrice: 392.4, pattern: 'Bullish Flag', trendType: 'Uptrend' },
  { symbol: 'INDUSTOWER', name: 'Indus Towers Ltd.', sector: 'Telecom', capTier: 'Midcap 150', basePrice: 348.2, pattern: '21 EMA Crossover', trendType: 'Uptrend' },
  { symbol: 'LICHSGFIN', name: 'LIC Housing Finance Ltd.', sector: 'Finance', capTier: 'Midcap 150', basePrice: 618.0, pattern: 'Cup & Handle', trendType: 'Uptrend' },
  { symbol: 'M&MFIN', name: 'Mahindra & Mahindra Fin.', sector: 'Finance', capTier: 'Midcap 150', basePrice: 284.5, pattern: 'Falling Wedge Breakout', trendType: 'Reversal' },
  { symbol: 'BANDHANBNK', name: 'Bandhan Bank Ltd.', sector: 'Banking', capTier: 'Midcap 150', basePrice: 174.2, pattern: '21 EMA Reclaim + Volume Spike', trendType: 'Accumulation' },
  { symbol: 'IDFCFIRSTB', name: 'IDFC First Bank Ltd.', sector: 'Banking', capTier: 'Midcap 150', basePrice: 102.4, pattern: 'Double Bottom Support', trendType: 'Accumulation' },
  { symbol: 'AUBANK', name: 'AU Small Finance Bank', sector: 'Banking', capTier: 'Midcap 150', basePrice: 598.4, pattern: '21 EMA Pullback', trendType: 'Uptrend' },
  { symbol: 'PETRONET', name: 'Petronet LNG Ltd.', sector: 'Energy', capTier: 'Midcap 150', basePrice: 334.8, pattern: 'Horizontal Breakout', trendType: 'Uptrend' },
  { symbol: 'HINDPETRO', name: 'Hindustan Petroleum Corp.', sector: 'Energy', capTier: 'Midcap 150', basePrice: 384.2, pattern: '21 EMA Bounce', trendType: 'Uptrend' },
  { symbol: 'EXIDEIND', name: 'Exide Industries Ltd.', sector: 'Auto', capTier: 'Midcap 150', basePrice: 446.5, pattern: 'Bullish Engulfing at 21 EMA', trendType: 'Uptrend' },
  { symbol: 'SONACOMS', name: 'Sona BLW Precision Forgings', sector: 'Auto', capTier: 'Midcap 150', basePrice: 642.0, pattern: 'Ascending Triangle', trendType: 'Uptrend' },
  { symbol: 'KPITTECH', name: 'KPIT Technologies Ltd.', sector: 'IT', capTier: 'Midcap 150', basePrice: 1468.0, pattern: '21 EMA Trend Continuation', trendType: 'Uptrend' },
  { symbol: 'TATAELXSI', name: 'Tata Elxsi Ltd.', sector: 'IT', capTier: 'Midcap 150', basePrice: 6780.0, pattern: 'Consolidation Range', trendType: 'Consolidation' },

  // NIFTY SMALLCAP 150
  { symbol: 'CDSL', name: 'Central Depository Services', sector: 'Finance', capTier: 'Smallcap 150', basePrice: 1642.0, pattern: '21 EMA Bounce + Volume Surge', trendType: 'Uptrend' },
  { symbol: 'ANGELONE', name: 'Angel One Ltd.', sector: 'Finance', capTier: 'Smallcap 150', basePrice: 1895.0, pattern: 'Bullish Flag Breakout', trendType: 'Uptrend' },
  { symbol: 'MCX', name: 'Multi Commodity Exchange', sector: 'Finance', capTier: 'Smallcap 150', basePrice: 1940.0, pattern: 'Higher High - Higher Low', trendType: 'Uptrend' },
  { symbol: 'IEX', name: 'Indian Energy Exchange', sector: 'Energy', capTier: 'Smallcap 150', basePrice: 184.6, pattern: '21 EMA Crossover + Accumulation', trendType: 'Uptrend' },
  { symbol: 'HUDCO', name: 'HUDCO Ltd.', sector: 'Finance', capTier: 'Smallcap 150', basePrice: 238.4, pattern: 'Cup & Handle', trendType: 'Uptrend' },
  { symbol: 'NBCC', name: 'NBCC (India) Ltd.', sector: 'Defence & Infra', capTier: 'Smallcap 150', basePrice: 112.8, pattern: '21 EMA Pullback + Bullish Pinbar', trendType: 'Uptrend' },
  { symbol: 'IRCON', name: 'Ircon International Ltd.', sector: 'Defence & Infra', capTier: 'Smallcap 150', basePrice: 218.5, pattern: 'Symmetrical Triangle Breakout', trendType: 'Uptrend' },
  { symbol: 'COCHINSHIP', name: 'Cochin Shipyard Ltd.', sector: 'Defence & Infra', capTier: 'Smallcap 150', basePrice: 1580.0, pattern: '21 EMA Reclaim', trendType: 'Uptrend' },
  { symbol: 'GRSE', name: 'Garden Reach Shipbuilders', sector: 'Defence & Infra', capTier: 'Smallcap 150', basePrice: 1690.0, pattern: 'Bullish Pennant', trendType: 'Uptrend' },
  { symbol: 'SUZLON', name: 'Suzlon Energy Ltd.', sector: 'Energy', capTier: 'Smallcap 150', basePrice: 68.5, pattern: 'Below ₹100 Filter', trendType: 'Uptrend' },
  { symbol: 'NHPC', name: 'NHPC Ltd.', sector: 'Energy', capTier: 'Smallcap 150', basePrice: 86.4, pattern: 'Below ₹100 Filter', trendType: 'Consolidation' },
  { symbol: 'SJVN', name: 'SJVN Ltd.', sector: 'Energy', capTier: 'Smallcap 150', basePrice: 114.2, pattern: '21 EMA Bounce + Volume Expansion', trendType: 'Uptrend' },
  { symbol: 'CESC', name: 'CESC Ltd.', sector: 'Energy', capTier: 'Smallcap 150', basePrice: 186.4, pattern: 'Ascending Channel', trendType: 'Uptrend' },
  { symbol: 'CHAMBLFERT', name: 'Chambal Fertilisers', sector: 'Chemicals', capTier: 'Smallcap 150', basePrice: 512.0, pattern: 'Darvas Box Breakout', trendType: 'Uptrend' },
  { symbol: 'DEEPAKNTR', name: 'Deepak Nitrite Ltd.', sector: 'Chemicals', capTier: 'Smallcap 150', basePrice: 1965.0, pattern: '21 EMA Support Rebound', trendType: 'Uptrend' },
  { symbol: 'TATACHEM', name: 'Tata Chemicals Ltd.', sector: 'Chemicals', capTier: 'Smallcap 150', basePrice: 1084.0, pattern: 'Inverse Head & Shoulders', trendType: 'Reversal' },
  { symbol: 'BSOFT', name: 'Birlasoft Ltd.', sector: 'IT', capTier: 'Smallcap 150', basePrice: 584.0, pattern: '21 EMA Crossover', trendType: 'Uptrend' },
  { symbol: 'CYIENT', name: 'Cyient Ltd.', sector: 'IT', capTier: 'Smallcap 150', basePrice: 1785.0, pattern: 'Double Bottom Breakout', trendType: 'Reversal' },
  { symbol: 'ZENSARTECH', name: 'Zensar Technologies Ltd.', sector: 'IT', capTier: 'Smallcap 150', basePrice: 742.0, pattern: '21 EMA Pullback Entry', trendType: 'Uptrend' },
  { symbol: 'KARURVYSYA', name: 'Karur Vysya Bank Ltd.', sector: 'Banking', capTier: 'Smallcap 150', basePrice: 226.4, pattern: 'Higher High Trendline', trendType: 'Uptrend' },
  { symbol: 'RBLBANK', name: 'RBL Bank Ltd.', sector: 'Banking', capTier: 'Smallcap 150', basePrice: 178.5, pattern: '21 EMA Reclaim + Rising Vol', trendType: 'Accumulation' },
  { symbol: 'CUB', name: 'City Union Bank Ltd.', sector: 'Banking', capTier: 'Smallcap 150', basePrice: 176.2, pattern: 'Cup & Handle', trendType: 'Uptrend' },
  { symbol: 'MANAPPURAM', name: 'Manappuram Finance Ltd.', sector: 'Finance', capTier: 'Smallcap 150', basePrice: 168.4, pattern: '21 EMA Bounce', trendType: 'Uptrend' },
  { symbol: 'IIFL', name: 'IIFL Finance Ltd.', sector: 'Finance', capTier: 'Smallcap 150', basePrice: 438.0, pattern: 'Ascending Triangle', trendType: 'Uptrend' },
  { symbol: 'HFCL', name: 'HFCL Ltd.', sector: 'Telecom', capTier: 'Smallcap 150', basePrice: 128.4, pattern: '21 EMA Crossover + Volume > 1.5x', trendType: 'Uptrend' },
  { symbol: 'TEJASNET', name: 'Tejas Networks Ltd.', sector: 'Telecom', capTier: 'Smallcap 150', basePrice: 1245.0, pattern: 'Bullish Flag', trendType: 'Uptrend' },
  { symbol: 'LAURUSLABS', name: 'Laurus Labs Ltd.', sector: 'Pharma', capTier: 'Smallcap 150', basePrice: 548.0, pattern: '21 EMA Trend Continuation', trendType: 'Uptrend' },
  { symbol: 'GRANULES', name: 'Granules India Ltd.', sector: 'Pharma', capTier: 'Smallcap 150', basePrice: 592.0, pattern: 'Breakout Retest', trendType: 'Uptrend' },
  { symbol: 'NATCOPHARM', name: 'Natco Pharma Ltd.', sector: 'Pharma', capTier: 'Smallcap 150', basePrice: 1385.0, pattern: '21 EMA Support Hold', trendType: 'Uptrend' },
  { symbol: 'HINDCOPPER', name: 'Hindustan Copper Ltd.', sector: 'Metals', capTier: 'Smallcap 150', basePrice: 286.4, pattern: '21 EMA Bounce + Volume Spike', trendType: 'Uptrend' },
  { symbol: 'WELCORP', name: 'Welspun Corp Ltd.', sector: 'Metals', capTier: 'Smallcap 150', basePrice: 764.0, pattern: 'Ascending Channel', trendType: 'Uptrend' },
  { symbol: 'PRAJIND', name: 'Praj Industries Ltd.', sector: 'Defence & Infra', capTier: 'Smallcap 150', basePrice: 748.0, pattern: 'Cup & Handle', trendType: 'Uptrend' },
  { symbol: 'KEC', name: 'KEC International Ltd.', sector: 'Defence & Infra', capTier: 'Smallcap 150', basePrice: 1042.0, pattern: '21 EMA Pullback Entry', trendType: 'Uptrend' },
  { symbol: 'KALPATPOWR', name: 'Kalpataru Projects Intl.', sector: 'Defence & Infra', capTier: 'Smallcap 150', basePrice: 1265.0, pattern: 'Higher High Structure', trendType: 'Uptrend' },
  { symbol: 'TRIDENT', name: 'Trident Ltd.', sector: 'Consumer', capTier: 'Smallcap 150', basePrice: 36.8, pattern: 'Below ₹100 Filter', trendType: 'Accumulation' }
].filter((item, idx, arr) => idx === arr.findIndex((t) => t.symbol === item.symbol));

const UNIVERSE_META_MAP = NSE_400_UNIVERSE.reduce((acc, item) => {
  acc[item.symbol] = item;
  return acc;
}, {});

const SECTOR_LABEL_MAP = {
  Banking: 'Banking',
  'PSU Bank': 'Banking',
  'Financial Services': 'Finance',
  Finance: 'Finance',
  IT: 'IT',
  Pharma: 'Pharma',
  Auto: 'Auto',
  FMCG: 'Consumer',
  Consumption: 'Consumer',
  Consumer: 'Consumer',
  Metal: 'Metals',
  Metals: 'Metals',
  Energy: 'Energy',
  Infra: 'Defence & Infra',
  'Defence & Infra': 'Defence & Infra',
  Realty: 'Realty',
  Media: 'Telecom'
};

// ============================================================================
// FORMATTERS & MATH HELPERS
// ============================================================================
const formatINR = (val) => {
  if (val === null || val === undefined || Number.isNaN(Number(val))) return '0.00';
  return Number(val).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
};

const formatShares = (num) => {
  const n = Number(num) || 0;
  if (n >= 10000000) return `${(n / 10000000).toFixed(2)} Cr`;
  if (n >= 1000000) return `${(n / 1000000).toFixed(2)} M`;
  if (n >= 100000) return `${(n / 100000).toFixed(2)} L`;
  return n.toLocaleString('en-IN');
};

function normalizeGitHubFileUrl(rawUrl) {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return DEFAULT_GITHUB_DATA_URL;
  const blobMatch = trimmed.match(/^https?:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\/(.+)$/i);
  if (blobMatch) {
    return `https://raw.githubusercontent.com/${blobMatch[1]}/${blobMatch[2]}/${blobMatch[3]}`;
  }
  return trimmed;
}

function appendCacheBuster(rawUrl) {
  try {
    const base = typeof window !== 'undefined' && window.location?.href ? window.location.href : 'https://example.com/';
    const u = new URL(rawUrl, base);
    u.searchParams.set('t', String(Date.now()));
    return u.toString();
  } catch {
    const sep = rawUrl.includes('?') ? '&' : '?';
    return `${rawUrl}${sep}t=${Date.now()}`;
  }
}

function fetchWithTimeout(url, ms = 12000, options = {}) {
  if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
    return fetch(url, { ...options, signal: AbortSignal.timeout(ms), cache: 'no-store' });
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  return fetch(url, { ...options, signal: controller.signal, cache: 'no-store' }).finally(() =>
    clearTimeout(timer)
  );
}

// Compute full EMA array over closing prices
function computeEmaArray(closes, period) {
  if (!closes || closes.length === 0) return [];
  const k = 2 / (period + 1);
  const out = [closes[0]];
  for (let i = 1; i < closes.length; i++) {
    out.push(closes[i] * k + out[i - 1] * (1 - k));
  }
  return out;
}

// Compute rolling 10-day Volume-Weighted Moving Average (VWMA) array
function computeVwmaArray(closes, volumes, period = 10) {
  if (!closes || closes.length === 0) return [];
  const out = [];
  for (let i = 0; i < closes.length; i++) {
    const start = Math.max(0, i - period + 1);
    let pvSum = 0;
    let vSum = 0;
    for (let j = start; j <= i; j++) {
      const vol = Math.max(0, Number(volumes[j]) || 0);
      pvSum += closes[j] * vol;
      vSum += vol;
    }
    out.push(vSum > 0 ? pvSum / vSum : closes[i]);
  }
  return out;
}

// Compute cumulative Buy/Sell volume split and % Buyers vs % Sellers up to latest update time
function computeBuySellOrderFlow({ open, high, low, close, volume, changePct, rawBuyVol, rawSellVol }) {
  const totalVol = Math.max(0, Math.round(Number(volume) || 0));

  // If exchange-level buy/sell quantities are explicitly supplied by a feed, use them directly
  if (Number(rawBuyVol) > 0 && Number(rawSellVol) >= 0) {
    const bVol = Math.round(Number(rawBuyVol));
    const sVol = Math.round(Number(rawSellVol));
    const sum = Math.max(1, bVol + sVol);
    const buyPct = +((bVol / sum) * 100).toFixed(1);
    const sellPct = +(100 - buyPct).toFixed(1);
    return { buyVolume: bVol, sellVolume: sVol, buyPct, sellPct, source: 'exchange' };
  }

  // Institutional OHLCV Buying/Selling Pressure split (Close-Location Value + Intraday Body Direction)
  let buyRatio = 0.5;
  if (high > low && Number.isFinite(high) && Number.isFinite(low)) {
    const clv = Math.max(0, Math.min(1, (close - low) / (high - low)));
    const bodyDir = Math.max(0, Math.min(1, 0.5 + ((close - open) / (high - low)) * 0.5));
    buyRatio = Math.max(0.05, Math.min(0.95, clv * 0.75 + bodyDir * 0.25));
  } else {
    buyRatio = changePct > 0 ? 0.62 : changePct < 0 ? 0.38 : 0.5;
  }

  const buyPct = +(buyRatio * 100).toFixed(1);
  const sellPct = +(100 - buyPct).toFixed(1);
  const buyVolume = Math.round(totalVol * (buyPct / 100));
  const sellVolume = Math.max(0, totalVol - buyVolume);

  return { buyVolume, sellVolume, buyPct, sellPct, source: 'ohlcv' };
}

// Compute Money Flow Index — MFI (14) from real OHLCV history
function computeMfi14(highs, lows, closes, volumes, period = 14) {
  const n = Math.min(highs.length, lows.length, closes.length, volumes.length);
  if (n < 3) return 55.0;
  const lookback = Math.min(period, n - 1);
  let posFlow = 0;
  let negFlow = 0;
  for (let i = n - lookback; i < n; i++) {
    const tp = (highs[i] + lows[i] + closes[i]) / 3;
    const prevTp = (highs[i - 1] + lows[i - 1] + closes[i - 1]) / 3;
    const rawMf = tp * Math.max(0, volumes[i]);
    if (tp > prevTp) posFlow += rawMf;
    else if (tp < prevTp) negFlow += rawMf;
  }
  if (posFlow === 0 && negFlow === 0) return 50.0;
  if (negFlow === 0) return 92.0;
  const mfRatio = posFlow / negFlow;
  return +(100 - 100 / (1 + mfRatio)).toFixed(1);
}

// Compute Chaikin Money Flow — CMF (20) from real OHLCV history (-1 to +1)
function computeCmf20(highs, lows, closes, volumes, period = 20) {
  const n = Math.min(highs.length, lows.length, closes.length, volumes.length);
  if (n < 2) return 0;
  const start = Math.max(0, n - period);
  let mfvSum = 0;
  let volSum = 0;
  for (let i = start; i < n; i++) {
    const range = highs[i] - lows[i];
    const mfm = range > 0 ? (2 * closes[i] - lows[i] - highs[i]) / range : 0;
    const v = Math.max(0, volumes[i]);
    mfvSum += mfm * v;
    volSum += v;
  }
  return volSum > 0 ? +(mfvSum / volSum).toFixed(3) : 0;
}

// Compute classic Stochastic Oscillator (14, 3) %K and %D from highs, lows, closes
function computeStochastic14(highs, lows, closes, kPeriod = 14, dPeriod = 3) {
  const n = Math.min(highs.length, lows.length, closes.length);
  if (n < 3) return { k: 55.0, d: 52.0 };
  const rawKs = [];
  const startIdx = Math.max(0, n - (dPeriod + 2));
  for (let i = startIdx; i < n; i++) {
    const winStart = Math.max(0, i - kPeriod + 1);
    let hh = -Infinity;
    let ll = Infinity;
    for (let j = winStart; j <= i; j++) {
      if (highs[j] > hh) hh = highs[j];
      if (lows[j] < ll) ll = lows[j];
    }
    const denom = hh - ll;
    rawKs.push(denom > 0 ? ((closes[i] - ll) / denom) * 100 : 50);
  }
  const latestK = rawKs.at(-1) ?? 50;
  const dSlice = rawKs.slice(-dPeriod);
  const latestD = dSlice.reduce((a, b) => a + b, 0) / Math.max(1, dSlice.length);
  return { k: +latestK.toFixed(1), d: +latestD.toFixed(1) };
}

// Resample daily history into weekly closes to compute Weekly MTF EMA(5) & EMA(10)
function computeWeeklyEmaTrend(history, fallbackLtp) {
  if (!Array.isArray(history) || history.length < 10) {
    return { weeklyEma5: +(fallbackLtp * 0.99).toFixed(2), weeklyEma10: +(fallbackLtp * 0.975).toFixed(2), weeklyBullish: true };
  }
  const weekBuckets = new Map();
  history.forEach((b) => {
    const dtStr = String(b?.[0] || '');
    const close = Number(b?.[4]);
    if (!dtStr || !Number.isFinite(close) || close <= 0) return;
    const dt = new Date(`${dtStr}T00:00:00Z`);
    if (Number.isNaN(dt.getTime())) return;
    // Monday-anchored week key
    const day = dt.getUTCDay() || 7;
    const mon = new Date(dt.getTime() - (day - 1) * 86400000);
    const key = mon.toISOString().slice(0, 10);
    weekBuckets.set(key, close);
  });
  const weeklyCloses = Array.from(weekBuckets.values());
  if (weeklyCloses.length < 3) {
    return { weeklyEma5: +(fallbackLtp * 0.99).toFixed(2), weeklyEma10: +(fallbackLtp * 0.975).toFixed(2), weeklyBullish: true };
  }
  const wEma5 = +(computeEmaArray(weeklyCloses, 5).at(-1) ?? fallbackLtp).toFixed(2);
  const wEma10 = +(computeEmaArray(weeklyCloses, 10).at(-1) ?? fallbackLtp).toFixed(2);
  const latest = weeklyCloses.at(-1) ?? fallbackLtp;
  return {
    weeklyEma5: wEma5,
    weeklyEma10: wEma10,
    weeklyBullish: latest >= wEma5 && wEma5 >= wEma10 * 0.995
  };
}

// Compute MACD (12, 26, 9) fallback when raw payload omits macd fields
function computeMacdFallback(closes) {
  if (!closes || closes.length < 26) return { macd: 0, macdSignal: 0, macdHist: 0, macdState: 'Neutral' };
  const ema12 = computeEmaArray(closes, 12);
  const ema26 = computeEmaArray(closes, 26);
  const macdLine = ema12.map((v, i) => v - ema26[i]);
  const sigLine = computeEmaArray(macdLine, 9);
  const macd = +(macdLine.at(-1) ?? 0).toFixed(2);
  const macdSignal = +(sigLine.at(-1) ?? 0).toFixed(2);
  const macdHist = +(macd - macdSignal).toFixed(2);
  const macdState = macd > macdSignal ? 'Bullish' : macd < macdSignal ? 'Bearish' : 'Neutral';
  return { macd, macdSignal, macdHist, macdState };
}

// 6-Pillar MTF Continuation Scoring Engine (EMAs, RSI, MACD, Stochastic, Money Flow, Gainer/Volume)
function evaluateMtfContinuation(stock) {
  // 1. EMAs & Multi-Timeframe (Daily 21E/10V/36E/50E + Weekly MTF)
  const dailyEmaBull =
    stock.ltp > stock.ema21 &&
    stock.ltp > stock.vwma10 &&
    stock.ltp > stock.ema36 &&
    (stock.ema21 >= stock.ema36 * 0.995 || stock.ltp > stock.ema50);
  const weeklyBull = Boolean(stock.weeklyBullish);
  const emaOk = dailyEmaBull && (weeklyBull || stock.ltp > stock.ema50);

  // 2. RSI (14) bullish continuation momentum zone (52 - 80)
  const rsiOk = stock.rsi14 >= 52 && stock.rsi14 <= 80;

  // 3. MACD (12, 26, 9) bullish cross / positive histogram
  const macdOk =
    stock.macdHist > 0 ||
    stock.macd > stock.macdSignal ||
    String(stock.macdState || '').toLowerCase().includes('bull');

  // 4. Stochastic (14,3) & Stoch RSI bullish alignment
  const stochOk =
    (stock.stochK >= stock.stochD && stock.stochK >= 45) ||
    (stock.stochRsiK >= stock.stochRsiD && stock.stochRsiK >= 40);

  // 5. Money Flow — MFI (14), CMF (20) & Buy Order-Flow %
  const moneyFlowOk =
    stock.mfi14 >= 52 ||
    (stock.cmf20 > 0.02 && stock.buyPct >= 52);

  // 6. Gainer Momentum & Volume Participation
  const gainerVolOk =
    stock.changePct > 0 && (stock.rvol >= 0.85 || stock.ret1w > 0 || stock.buyPct >= 55);

  const pillars = {
    emaOk,
    weeklyBull,
    rsiOk,
    macdOk,
    stochOk,
    moneyFlowOk,
    gainerVolOk
  };

  const score = [emaOk, rsiOk, macdOk, stochOk, moneyFlowOk, gainerVolOk].filter(Boolean).length;

  // Weighted continuation probability (35% - 96%)
  let prob = 36;
  if (dailyEmaBull) prob += 13;
  else if (stock.ltp > stock.ema21) prob += 6;
  if (weeklyBull) prob += 6;
  if (rsiOk) prob += 10;
  else if (stock.rsi14 >= 45 && stock.rsi14 < 52) prob += 4;
  if (macdOk) prob += 10;
  if (stochOk) prob += 8;
  if (moneyFlowOk) prob += 10;
  if (gainerVolOk) prob += 7;
  if (stock.changePct >= 1.5) prob += 3;
  if (stock.mfi14 >= 60 && stock.cmf20 > 0.05) prob += 2;
  if (stock.rsi14 > 84) prob -= 5; // Overextended caution

  const continuationProb = Math.min(96, Math.max(35, Math.round(prob)));
  const rating =
    score >= 5 && continuationProb >= 78
      ? 'STRONG CONTINUATION'
      : score >= 4 && continuationProb >= 66
      ? 'HIGH PROBABILITY'
      : 'MODERATE / WATCH';

  // Composite rank score prioritizing genuine gainers + high continuation probability + confluence
  const rankScore =
    continuationProb * 1.45 +
    score * 6.5 +
    Math.min(10, Math.max(-4, stock.changePct)) * 3.2 +
    Math.min(8, Math.max(-3, stock.ret1w || 0)) * 0.8 +
    (stock.mfi14 - 50) * 0.25 +
    (stock.rvol - 1) * 3.5;

  return {
    pillars,
    score,
    continuationProb,
    rating,
    rankScore: +rankScore.toFixed(2)
  };
}

function formatShortDate(isoDate) {
  if (!isoDate) return '';
  const parts = String(isoDate).split('-');
  if (parts.length !== 3) return String(isoDate);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const m = Number(parts[1]) - 1;
  return `${Number(parts[2])} ${months[m] || parts[1]}`;
}

// ============================================================================
// TRANSFORM GITHUB market_data.json INTO LIVE SWING STOCK OBJECTS
// ============================================================================
function transformGitHubMarketData(payload) {
  const rows = Array.isArray(payload) ? payload : payload?.stocks || payload?.data || [];
  if (!Array.isArray(rows) || rows.length === 0) return null;

  const meta = payload?.meta || {};
  const mapped = [];

  rows.forEach((item) => {
    const rawSym = String(item?.symbol || '').replace(/^NSE:/i, '').replace(/\.NS$/i, '').toUpperCase();
    const price = Number(item?.price ?? item?.ltp ?? item?.close ?? 0);
    if (!rawSym || !Number.isFinite(price) || price <= 0) return;

    const ref = UNIVERSE_META_MAP[rawSym];
    const history = Array.isArray(item.history) ? item.history : [];

    // Extract daily OHLCV arrays from history: [date, open, high, low, close, volume, ema20, ema50, vwap, supertrend, ..., vwma10, stochK, stochD]
    const highs = history.map((b) => Number(b?.[2])).filter((v) => Number.isFinite(v) && v > 0);
    const lows = history.map((b) => Number(b?.[3])).filter((v) => Number.isFinite(v) && v > 0);
    const closes = history.map((b) => Number(b?.[4])).filter((v) => Number.isFinite(v) && v > 0);
    const vols = history.map((b) => Math.max(0, Number(b?.[5]) || 0));

    const ema20Arr = closes.length > 0 ? computeEmaArray(closes, 20) : [];
    const ema21Arr = closes.length > 0 ? computeEmaArray(closes, 21) : [];
    const ema36Arr = closes.length > 0 ? computeEmaArray(closes, 36) : [];
    const ema50Arr = closes.length > 0 ? computeEmaArray(closes, 50) : [];
    const vwma10Arr = closes.length > 0 ? computeVwmaArray(closes, vols, 10) : [];

    const latestBar = history.length > 0 ? history[history.length - 1] : null;
    const prevBar = history.length > 1 ? history[history.length - 2] : null;

    const ltp = +price.toFixed(2);
    const changePct =
      item.chg1d !== undefined && item.chg1d !== null
        ? +Number(item.chg1d).toFixed(2)
        : prevBar && Number(prevBar[4]) > 0
        ? +(((ltp - Number(prevBar[4])) / Number(prevBar[4])) * 100).toFixed(2)
        : 0;
    const ret1w =
      item.ret1w !== undefined && item.ret1w !== null
        ? +Number(item.ret1w).toFixed(2)
        : closes.length >= 6
        ? +(((ltp - closes[closes.length - 6]) / Math.max(0.01, closes[closes.length - 6])) * 100).toFixed(2)
        : changePct;
    const ret1m =
      item.ret1m !== undefined && item.ret1m !== null
        ? +Number(item.ret1m).toFixed(2)
        : closes.length >= 22
        ? +(((ltp - closes[closes.length - 22]) / Math.max(0.01, closes[closes.length - 22])) * 100).toFixed(2)
        : ret1w;
    const prevClose =
      prevBar && Number(prevBar[4]) > 0
        ? +Number(prevBar[4]).toFixed(2)
        : +(ltp / (1 + changePct / 100 || 1)).toFixed(2);

    const openPrice = latestBar && Number(latestBar[1]) > 0 ? +Number(latestBar[1]).toFixed(2) : prevClose;
    const dayHigh = latestBar && Number(latestBar[2]) > 0 ? +Number(latestBar[2]).toFixed(2) : Math.max(ltp, openPrice);
    const dayLow = latestBar && Number(latestBar[3]) > 0 ? +Number(latestBar[3]).toFixed(2) : Math.min(ltp, openPrice);
    const pdh = prevBar && Number(prevBar[2]) > 0 ? +Number(prevBar[2]).toFixed(2) : dayHigh;
    const pdl = prevBar && Number(prevBar[3]) > 0 ? +Number(prevBar[3]).toFixed(2) : dayLow;

    const orbHigh = +(openPrice + (dayHigh - openPrice) * 0.58).toFixed(2);
    const orbLow = +(openPrice - (openPrice - dayLow) * 0.58).toFixed(2);

    const volumeToday = Math.round(Number(item.volume ?? item.volumeToday ?? latestBar?.[5] ?? 0));
    const avgVolume20D = Math.round(Number(item.avgVol20 ?? item.avgVolume20D ?? volumeToday)) || 1;
    const rvol =
      item.rvol !== undefined && item.rvol !== null
        ? +Number(item.rvol).toFixed(2)
        : +(volumeToday / Math.max(1, avgVolume20D)).toFixed(2);

    const ema20 = +(Number(item.ema20) || (ema20Arr.at(-1) ?? ltp * 0.99)).toFixed(2);
    const ema21 = +(ema21Arr.at(-1) ?? (item.ema21 ? Number(item.ema21) : ema20 * 0.999)).toFixed(2);
    const ema50 = +(Number(item.ema50) || ltp * 0.96).toFixed(2);
    const ema36 = +(ema36Arr.at(-1) ?? (item.ema36 ? Number(item.ema36) : ema20 * 0.47 + ema50 * 0.53)).toFixed(2);
    const ema200 = +(Number(item.ema200) || ltp * 0.9).toFixed(2);
    const vwma10 = +(
      Number(item.vwma10) ||
      (latestBar && Number(latestBar[13]) > 0 ? Number(latestBar[13]) : vwma10Arr.at(-1) ?? ltp)
    ).toFixed(2);
    const supertrend = +(Number(item.supertrend) || (latestBar && Number(latestBar[9]) > 0 ? Number(latestBar[9]) : ema36 * 0.98)).toFixed(2);

    const atrValue = +(Number(item.atr) || (ltp * (Number(item.atrPct) || 2.4)) / 100).toFixed(2);
    const atrPct = +(Number(item.atrPct) || (ltp > 0 ? (atrValue / ltp) * 100 : 2.4)).toFixed(2);
    const rsi14 = +(Number(item.rsi ?? item.rsi14 ?? 50)).toFixed(1);

    // MACD (12, 26, 9) — prefer live market_data.json values, fallback to computed closes
    const macdCalc = computeMacdFallback(closes);
    const macd = item.macd !== undefined && item.macd !== null ? +Number(item.macd).toFixed(2) : macdCalc.macd;
    const macdSignal =
      item.macdSignal !== undefined && item.macdSignal !== null ? +Number(item.macdSignal).toFixed(2) : macdCalc.macdSignal;
    const macdHist =
      item.macdHist !== undefined && item.macdHist !== null ? +Number(item.macdHist).toFixed(2) : +(macd - macdSignal).toFixed(2);
    const macdState = item.macdState || (macdHist > 0 ? 'Bullish' : macdHist < 0 ? 'Bearish' : 'Neutral');

    // Stochastic Oscillator (14, 3) & Stochastic RSI (%K / %D)
    const stoch14 = computeStochastic14(highs, lows, closes);
    const stochRsiK =
      item.stochRsiK !== undefined && item.stochRsiK !== null
        ? +Number(item.stochRsiK).toFixed(1)
        : latestBar && Number.isFinite(Number(latestBar[14]))
        ? +Number(latestBar[14]).toFixed(1)
        : stoch14.k;
    const stochRsiD =
      item.stochRsiD !== undefined && item.stochRsiD !== null
        ? +Number(item.stochRsiD).toFixed(1)
        : latestBar && Number.isFinite(Number(latestBar[15]))
        ? +Number(latestBar[15]).toFixed(1)
        : stoch14.d;
    const stochState =
      item.stochRsiState ||
      (stoch14.k >= stoch14.d ? 'Bullish' : 'Bearish');

    // Money Flow Index MFI(14), Chaikin Money Flow CMF(20) & Weekly MTF EMA trend
    const mfi14 = computeMfi14(highs, lows, closes, vols, 14);
    const cmf20 = computeCmf20(highs, lows, closes, vols, 20);
    const weeklyMtf = computeWeeklyEmaTrend(history, ltp);

    // Cumulative Buy / Sell Volume & % Buyers vs % Sellers till update time
    const orderFlow = computeBuySellOrderFlow({
      open: openPrice,
      high: dayHigh,
      low: dayLow,
      close: ltp,
      volume: volumeToday,
      changePct,
      rawBuyVol: item.buyVolume ?? item.totalBuyQuantity,
      rawSellVol: item.sellVolume ?? item.totalSellQuantity
    });

    // Build real 22-day dailyCandles from history for Tab 2 Chart
    const sliceStart = Math.max(0, history.length - 22);
    const dailyCandles =
      history.length > 0
        ? history.slice(sliceStart).map((b, i) => {
            const fullIdx = sliceStart + i;
            const c = +Number(b[4] || ltp).toFixed(2);
            return {
              date: formatShortDate(b[0]),
              close: c,
              high: +Number(b[2] || c).toFixed(2),
              low: +Number(b[3] || c).toFixed(2),
              ema20: +(Number(b[6]) || ema20Arr[fullIdx] || ema20).toFixed(2),
              ema21: +(ema21Arr[fullIdx] || ema21).toFixed(2),
              ema36: +(ema36Arr[fullIdx] || ema36).toFixed(2),
              ema50: +(Number(b[7]) || ema50Arr[fullIdx] || ema50).toFixed(2),
              vwma10: +(Number(b[13]) || vwma10Arr[fullIdx] || vwma10).toFixed(2),
              volume: Math.round(Number(b[5]) || 0)
            };
          })
        : [
            {
              date: formatShortDate(meta.lastTradingDate || 'Latest'),
              close: ltp,
              high: dayHigh,
              low: dayLow,
              ema20,
              ema21,
              ema36,
              ema50,
              vwma10,
              volume: volumeToday
            }
          ];

    const mcapCr = Number(item.fundamentals?.marketCapCr || 0);
    const capTier =
      ref?.capTier || (mcapCr >= 60000 ? 'Nifty 100' : mcapCr >= 18000 ? 'Midcap 150' : 'Smallcap 150');
    const sector = ref?.sector || SECTOR_LABEL_MAP[item.sector] || item.sector || 'Finance';
    const pattern = item.setupType || item.boStatus || ref?.pattern || (ltp > ema21 ? '21 EMA Trend Continuation' : 'Base Consolidation');
    const trendType =
      item.techSignal?.includes('Bull') || ltp > ema36
        ? 'Uptrend'
        : item.techSignal?.includes('Bear')
        ? 'Pullback'
        : ref?.trendType || 'Consolidation';

    mapped.push({
      symbol: rawSym,
      name: item.name || ref?.name || rawSym,
      sector,
      capTier,
      pattern,
      trendType,
      ltp,
      prevClose,
      openPrice,
      dayHigh,
      dayLow,
      pdh,
      pdl,
      orbHigh,
      orbLow,
      changePct,
      ret1w,
      ret1m,
      volumeToday,
      avgVolume20D,
      rvol,
      buyVolume: orderFlow.buyVolume,
      sellVolume: orderFlow.sellVolume,
      buyPct: orderFlow.buyPct,
      sellPct: orderFlow.sellPct,
      orderFlowSource: orderFlow.source,
      atrValue,
      atrPct,
      rsi14,
      macd,
      macdSignal,
      macdHist,
      macdState,
      stochK: stoch14.k,
      stochD: stoch14.d,
      stochRsiK,
      stochRsiD,
      stochState,
      mfi14,
      cmf20,
      weeklyEma5: weeklyMtf.weeklyEma5,
      weeklyEma10: weeklyMtf.weeklyEma10,
      weeklyBullish: weeklyMtf.weeklyBullish,
      ema20,
      ema21,
      vwma10,
      ema36,
      ema50,
      ema200,
      supertrend,
      dailyCandles
    });
  });

  if (mapped.length === 0) return null;
  return {
    meta: {
      fetchedAt: meta.fetchedAt || '',
      lastTradingDate: meta.lastTradingDate || '',
      stockCount: mapped.length,
      source: meta.source || 'GitHub market_data.json'
    },
    stocks: mapped
  };
}

// ============================================================================
// REAL-TIME LIVE NSE INTRADAY / LATEST QUOTE OVERLAY (CORS-DIRECT BATCH)
// ============================================================================
const TV_LIVE_COLUMNS = [
  'close',
  'change',
  'open',
  'high',
  'low',
  'volume',
  'average_volume_30d_calc',
  'relative_volume_10d_calc',
  'ATR',
  'RSI',
  'EMA20',
  'EMA30',
  'EMA50',
  'EMA200',
  'VWMA',
  'MACD.macd',
  'MACD.signal',
  'Stoch.K',
  'Stoch.D',
  'Stoch.RSI.K',
  'Stoch.RSI.D',
  'MoneyFlow',
  'ChaikinMoneyFlow',
  'Perf.W',
  'Perf.1M',
  'high[1]',
  'low[1]'
];

const ALL_NSE_SCAN_COLUMNS = [
  'name',
  'description',
  'sector',
  'market_cap_basic',
  ...TV_LIVE_COLUMNS
];

async function fetchTradingViewLiveOverlay(baseStocks) {
  if (!Array.isArray(baseStocks) || baseStocks.length === 0) return null;

  const tickerToSym = new Map();
  const tickers = [];
  baseStocks.forEach((s) => {
    const clean = String(s.symbol || '').toUpperCase();
    if (!clean) return;
    const tvTicker = `NSE:${clean.replace(/-/g, '_')}`;
    tickerToSym.set(tvTicker, clean);
    tickers.push(tvTicker);
    if (clean.includes('&')) {
      const alt = `NSE:${clean.replace(/&/g, '_')}`;
      tickerToSym.set(alt, clean);
      tickers.push(alt);
    }
  });

  const res = await fetchWithTimeout(TRADINGVIEW_SCAN_URL, 10000, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
    body: JSON.stringify({
      symbols: { tickers: Array.from(new Set(tickers)), query: { types: [] } },
      columns: TV_LIVE_COLUMNS
    })
  });
  if (!res.ok) return null;
  const json = await res.json();
  const rows = Array.isArray(json?.data) ? json.data : [];
  if (rows.length === 0) return null;

  const liveMap = new Map();
  rows.forEach((row) => {
    if (!row?.s || !Array.isArray(row.d)) return;
    const sym = tickerToSym.get(row.s) || row.s.replace(/^NSE:/i, '').replace(/_/g, '-').toUpperCase();
    const closeVal = Number(row.d[0]);
    if (sym && Number.isFinite(closeVal) && closeVal > 0) {
      liveMap.set(sym, row.d);
    }
  });

  if (liveMap.size === 0) return null;

  const now = new Date();
  const todayIstShort = now.toLocaleDateString('en-GB', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short'
  });
  const liveStampIst = now.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  });

  const updatedStocks = baseStocks.map((s) => {
    const d = liveMap.get(s.symbol);
    if (!d) return s;

    const num = (idx, fallback) => {
      const v = d[idx];
      return v !== null && v !== undefined && Number.isFinite(Number(v)) ? Number(v) : fallback;
    };

    const ltp = +num(0, s.ltp).toFixed(2);
    const changePct = +num(1, s.changePct).toFixed(2);
    const prevClose = changePct !== -100 ? +(ltp / (1 + changePct / 100)).toFixed(2) : s.prevClose;
    const openPrice = +num(2, s.openPrice || prevClose).toFixed(2);
    const dayHigh = +Math.max(ltp, num(3, ltp)).toFixed(2);
    const dayLow = +Math.min(ltp, num(4, ltp)).toFixed(2);
    const pdh = +num(25, s.pdh || dayHigh).toFixed(2);
    const pdl = +num(26, s.pdl || dayLow).toFixed(2);
    const orbHigh = +(openPrice + (dayHigh - openPrice) * 0.58).toFixed(2);
    const orbLow = +(openPrice - (openPrice - dayLow) * 0.58).toFixed(2);

    const volumeToday = Math.round(num(5, s.volumeToday));
    const avgVolume20D = Math.round(num(6, s.avgVolume20D)) || s.avgVolume20D || 1;
    const rvol = +num(7, volumeToday / Math.max(1, avgVolume20D)).toFixed(2);
    const atrValue = +num(8, s.atrValue).toFixed(2);
    const atrPct = ltp > 0 ? +((atrValue / ltp) * 100).toFixed(2) : s.atrPct;
    const rsi14 = +num(9, s.rsi14).toFixed(1);

    const ema20 = +num(10, s.ema20).toFixed(2);
    const ema30 = +num(11, ema20 * 0.992).toFixed(2);
    const ema50 = +num(12, s.ema50).toFixed(2);
    const ema200 = +num(13, s.ema200).toFixed(2);
    const ema21 = +(ema20 * 0.9 + ema30 * 0.1).toFixed(2);
    const ema36 = +(ema30 * 0.7 + ema50 * 0.3).toFixed(2);

    // Recompute 10-day VWMA with today's live price & volume over prior 9 bars when available
    const priorBars = Array.isArray(s.dailyCandles)
      ? s.dailyCandles.filter((c) => c.date !== todayIstShort).slice(-9)
      : [];
    let vwma10 = +num(14, s.vwma10).toFixed(2);
    if (priorBars.length >= 5 && volumeToday > 0) {
      let pv = ltp * volumeToday;
      let vv = volumeToday;
      priorBars.forEach((b) => {
        const bv = Math.max(0, Number(b.volume) || 0);
        pv += Number(b.close || ltp) * bv;
        vv += bv;
      });
      if (vv > 0) vwma10 = +(pv / vv).toFixed(2);
    }

    const macd = +num(15, s.macd).toFixed(2);
    const macdSignal = +num(16, s.macdSignal).toFixed(2);
    const macdHist = +(macd - macdSignal).toFixed(2);
    const macdState = macdHist > 0 ? 'Bullish' : macdHist < 0 ? 'Bearish' : 'Neutral';

    const stochK = +num(17, s.stochK).toFixed(1);
    const stochD = +num(18, s.stochD).toFixed(1);
    const stochRsiK = +num(19, s.stochRsiK).toFixed(1);
    const stochRsiD = +num(20, s.stochRsiD).toFixed(1);
    const stochState = stochK >= stochD ? 'Bullish' : 'Bearish';

    const mfi14 = +num(21, s.mfi14).toFixed(1);
    const cmf20 = +num(22, s.cmf20).toFixed(3);
    const ret1w = +num(23, s.ret1w).toFixed(2);
    const ret1m = +num(24, s.ret1m).toFixed(2);

    // Keep Supertrend responsive to live ATR/price flip
    const supertrend =
      ltp >= s.supertrend
        ? +Math.max(s.supertrend, ema36 - atrValue * 0.9).toFixed(2)
        : +Math.min(s.supertrend, ema36 + atrValue * 0.9).toFixed(2);

    // Recompute live Buy / Sell Volume & % Buyers / Sellers from today's live OHLCV
    const orderFlow = computeBuySellOrderFlow({
      open: openPrice,
      high: dayHigh,
      low: dayLow,
      close: ltp,
      volume: volumeToday,
      changePct
    });

    const weeklyBullish = ltp >= (s.weeklyEma5 || ema21) && (s.weeklyEma5 || ema21) >= (s.weeklyEma10 || ema36) * 0.995;

    // Update or append today's live candle on Tab 2's daily chart
    const nextCandles = Array.isArray(s.dailyCandles) ? [...s.dailyCandles] : [];
    const liveCandle = {
      date: todayIstShort,
      close: ltp,
      high: dayHigh,
      low: dayLow,
      ema20,
      ema21,
      ema36,
      ema50,
      vwma10,
      volume: volumeToday
    };
    if (nextCandles.length > 0 && nextCandles[nextCandles.length - 1].date === todayIstShort) {
      nextCandles[nextCandles.length - 1] = liveCandle;
    } else {
      nextCandles.push(liveCandle);
      if (nextCandles.length > 23) nextCandles.shift();
    }

    return {
      ...s,
      ltp,
      prevClose,
      openPrice,
      dayHigh,
      dayLow,
      pdh,
      pdl,
      orbHigh,
      orbLow,
      changePct,
      ret1w,
      ret1m,
      volumeToday,
      avgVolume20D,
      rvol,
      buyVolume: orderFlow.buyVolume,
      sellVolume: orderFlow.sellVolume,
      buyPct: orderFlow.buyPct,
      sellPct: orderFlow.sellPct,
      orderFlowSource: orderFlow.source,
      atrValue,
      atrPct,
      rsi14,
      macd,
      macdSignal,
      macdHist,
      macdState,
      stochK,
      stochD,
      stochRsiK,
      stochRsiD,
      stochState,
      mfi14,
      cmf20,
      weeklyBullish,
      ema20,
      ema21,
      vwma10,
      ema36,
      ema50,
      ema200,
      supertrend,
      dailyCandles: nextCandles
    };
  });

  return {
    stocks: updatedStocks,
    liveCount: liveMap.size,
    liveStampIst: `${liveStampIst} IST`
  };
}

// ============================================================================
// ALL-NSE SEGMENT LIVE SCANNER (ANY NSE EQUITY ₹100–₹2000 FULFILLING PAGE 1 RULES)
// ============================================================================
async function fetchAllNseSegmentStocks({ minPrice = 100, maxPrice = 2000, minVolumeM = 1, baseStocks = [] } = {}) {
  const safeMinP = Math.max(1, Number(minPrice) || 100);
  const safeMaxP = Math.max(safeMinP, Number(maxPrice) || 2000);
  const safeMinVol = Math.max(0, (Number(minVolumeM) || 0) * 1_000_000);

  const payload = {
    filter: [
      { left: 'exchange', operation: 'equal', right: 'NSE' },
      { left: 'type', operation: 'in_range', right: ['stock', 'dr'] },
      { left: 'close', operation: 'in_range', right: [safeMinP, safeMaxP] },
      { left: 'volume', operation: 'greater', right: safeMinVol }
    ],
    options: { lang: 'en' },
    markets: ['india'],
    symbols: { query: { types: [] }, tickers: [] },
    columns: ALL_NSE_SCAN_COLUMNS,
    sort: { sortBy: 'relative_volume_10d_calc', sortOrder: 'desc' },
    range: [0, 500]
  };

  const res = await fetchWithTimeout(TRADINGVIEW_SCAN_URL, 12000, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) return null;
  const json = await res.json();
  const rows = Array.isArray(json?.data) ? json.data : [];
  if (rows.length === 0) return null;

  const baseBySym = new Map();
  baseStocks.forEach((b) => {
    if (b?.symbol) baseBySym.set(String(b.symbol).toUpperCase(), b);
  });

  const now = new Date();
  const todayIstShort = now.toLocaleDateString('en-GB', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short'
  });
  const liveStampIst = now.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  });

  const mapped = [];
  rows.forEach((row) => {
    const d = row?.d;
    if (!Array.isArray(d) || d.length < 28) return;
    const rawSym = String(d[0] || row.s?.replace(/^NSE:/i, '') || '').trim().toUpperCase();
    const ltpRaw = Number(d[4]);
    if (!rawSym || !Number.isFinite(ltpRaw) || ltpRaw <= 0) return;

    const existing = baseBySym.get(rawSym);
    const num = (idx, fallback) => {
      const v = d[idx];
      return v !== null && v !== undefined && Number.isFinite(Number(v)) ? Number(v) : fallback;
    };

    const name = String(d[1] || existing?.name || rawSym);
    const rawSector = String(d[2] || existing?.sector || 'General');
    const sector = SECTOR_LABEL_MAP[rawSector] || rawSector;
    const marketCapCr = num(3, 0) > 0 ? Math.round(num(3, 0) / 1e7) : 0;
    const segment =
      marketCapCr >= 20000
        ? 'Large Cap'
        : marketCapCr >= 5000
        ? 'Mid Cap'
        : marketCapCr >= 1000
        ? 'Small Cap'
        : 'Micro / SME';

    const ltp = +ltpRaw.toFixed(2);
    const changePct = +num(5, 0).toFixed(2);
    const prevClose = changePct !== -100 ? +(ltp / (1 + changePct / 100)).toFixed(2) : ltp;
    const openPrice = +num(6, prevClose).toFixed(2);
    const dayHigh = +Math.max(ltp, num(7, ltp)).toFixed(2);
    const dayLow = +Math.min(ltp, num(8, ltp)).toFixed(2);
    const pdh = +num(29, existing?.pdh || dayHigh).toFixed(2);
    const pdl = +num(30, existing?.pdl || dayLow).toFixed(2);
    const orbHigh = +(openPrice + (dayHigh - openPrice) * 0.58).toFixed(2);
    const orbLow = +(openPrice - (openPrice - dayLow) * 0.58).toFixed(2);

    const volumeToday = Math.round(num(9, 0));
    const avgVolume20D = Math.round(num(10, volumeToday)) || volumeToday || 1;
    const rvol = +num(11, volumeToday / Math.max(1, avgVolume20D)).toFixed(2);
    const atrValue = +num(12, ltp * 0.03).toFixed(2);
    const atrPct = ltp > 0 ? +((atrValue / ltp) * 100).toFixed(2) : 3;
    const rsi14 = +num(13, 55).toFixed(1);

    const ema20 = +num(14, ltp * 0.985).toFixed(2);
    const ema30 = +num(15, ema20 * 0.992).toFixed(2);
    const ema50 = +num(16, ema20 * 0.965).toFixed(2);
    const ema200 = +num(17, ema50 * 0.93).toFixed(2);
    const ema21 = +(ema20 * 0.9 + ema30 * 0.1).toFixed(2);
    const ema36 = +(ema30 * 0.7 + ema50 * 0.3).toFixed(2);
    const vwma10 = +num(18, existing?.vwma10 || ema20).toFixed(2);

    const macd = +num(19, 0).toFixed(2);
    const macdSignal = +num(20, 0).toFixed(2);
    const macdHist = +(macd - macdSignal).toFixed(2);
    const macdState = macdHist > 0 ? 'Bullish' : macdHist < 0 ? 'Bearish' : 'Neutral';

    const stochK = +num(21, 55).toFixed(1);
    const stochD = +num(22, 50).toFixed(1);
    const stochRsiK = +num(23, stochK).toFixed(1);
    const stochRsiD = +num(24, stochD).toFixed(1);
    const stochState = stochK >= stochD ? 'Bullish' : 'Bearish';

    const mfi14 = +num(25, 55).toFixed(1);
    const cmf20 = +num(26, 0.05).toFixed(3);
    const ret1w = +num(27, changePct).toFixed(2);
    const ret1m = +num(28, ret1w).toFixed(2);

    const supertrend =
      existing?.supertrend && ltp >= existing.supertrend
        ? +Math.max(existing.supertrend, ema36 - atrValue * 0.9).toFixed(2)
        : ltp >= ema36
        ? +(ema36 - atrValue * 0.55).toFixed(2)
        : +(ema36 + atrValue * 0.55).toFixed(2);

    const orderFlow = computeBuySellOrderFlow({
      open: openPrice,
      high: dayHigh,
      low: dayLow,
      close: ltp,
      volume: volumeToday,
      changePct
    });

    const pattern =
      existing?.pattern ||
      (ltp > pdh && ltp > orbHigh
        ? 'PDH + ORB Breakout'
        : ltp > orbHigh
        ? 'ORB Momentum Breakout'
        : ltp > ema21 && ltp > ema50
        ? '21/50 EMA Trend Continuation'
        : 'Base Consolidation');
    const trendType = ltp > ema36 && ltp > ema50 ? 'Uptrend' : ltp > ema21 ? 'Reversal' : 'Consolidation';

    // Reuse GitHub history candles if available, else synthesize 20-day daily structure anchored to live MAs/PDH/PDL
    const dailyCandles =
      existing?.dailyCandles?.length >= 5
        ? existing.dailyCandles
        : Array.from({ length: 18 }, (_, i) => {
            const p = (i + 1) / 18;
            const c = i === 17 ? ltp : i === 16 ? prevClose : +(ema50 + (prevClose - ema50) * p).toFixed(2);
            return {
              date: i === 17 ? todayIstShort : `D-${17 - i}`,
              close: c,
              high: i === 17 ? dayHigh : i === 16 ? pdh : +(c + atrValue * 0.45).toFixed(2),
              low: i === 17 ? dayLow : i === 16 ? pdl : +(c - atrValue * 0.45).toFixed(2),
              ema20: +(ema20 * (0.97 + 0.03 * p)).toFixed(2),
              ema21: +(ema21 * (0.97 + 0.03 * p)).toFixed(2),
              ema36: +(ema36 * (0.98 + 0.02 * p)).toFixed(2),
              ema50: +(ema50 * (0.985 + 0.015 * p)).toFixed(2),
              vwma10: +(vwma10 * (0.975 + 0.025 * p)).toFixed(2),
              volume: i === 17 ? volumeToday : avgVolume20D
            };
          });

    mapped.push({
      symbol: rawSym,
      name,
      sector,
      capTier: segment,
      marketCapCr,
      pattern,
      trendType,
      ltp,
      prevClose,
      openPrice,
      dayHigh,
      dayLow,
      pdh,
      pdl,
      orbHigh,
      orbLow,
      changePct,
      ret1w,
      ret1m,
      volumeToday,
      avgVolume20D,
      rvol,
      buyVolume: orderFlow.buyVolume,
      sellVolume: orderFlow.sellVolume,
      buyPct: orderFlow.buyPct,
      sellPct: orderFlow.sellPct,
      orderFlowSource: orderFlow.source,
      atrValue,
      atrPct,
      rsi14,
      macd,
      macdSignal,
      macdHist,
      macdState,
      stochK,
      stochD,
      stochRsiK,
      stochRsiD,
      stochState,
      mfi14,
      cmf20,
      weeklyEma5: existing?.weeklyEma5 || ema21,
      weeklyEma10: existing?.weeklyEma10 || ema36,
      weeklyBullish: ltp >= ema21 && ema21 >= ema36 * 0.995,
      ema20,
      ema21,
      vwma10,
      ema36,
      ema50,
      ema200,
      supertrend,
      dailyCandles
    });
  });

  return {
    stocks: mapped,
    totalScanned: Number(json?.totalCount) || mapped.length,
    liveStampIst: `${liveStampIst} IST`
  };
}

// ============================================================================
// INITIAL FALLBACK STOCK GENERATOR (ONLY SHOWN WHILE INITIAL GITHUB SYNC LOADS)
// ============================================================================
const buildInitialSwingStock = ({ symbol, name, sector, capTier, basePrice, pattern, trendType }, idx) => {
  const isInRangePrice = basePrice >= 100 && basePrice <= 2000;
  const isIdealSwing = isInRangePrice && idx % 5 !== 4;

  const changePct = isIdealSwing
    ? +(2.15 + (idx % 9) * 0.52).toFixed(2)
    : +(idx % 2 === 0 ? 7.85 : 0.65).toFixed(2);

  const ltp = +basePrice.toFixed(2);
  const prevClose = +(ltp / (1 + changePct / 100)).toFixed(2);
  const openPrice = +(prevClose * (isIdealSwing ? 1.004 : 1.001)).toFixed(2);
  const dayHigh = +(ltp * 1.012).toFixed(2);
  const dayLow = +(Math.min(openPrice, ltp) * 0.991).toFixed(2);
  const orbHigh = isIdealSwing
    ? +(ltp * (0.986 + (idx % 4) * 0.002)).toFixed(2)
    : +(ltp * 1.012).toFixed(2);
  const orbLow = +(openPrice * 0.991).toFixed(2);

  const ema20OffsetPct = isIdealSwing
    ? idx % 4 === 0
      ? 0.008
      : 0.012 + (idx % 3) * 0.004
    : -0.024;
  const ema20 = +(ltp / (1 + ema20OffsetPct)).toFixed(2);
  const ema21 = +(ema20 * 0.998).toFixed(2);
  const vwma10 = +(ltp / (1 + ema20OffsetPct * 0.65)).toFixed(2);
  const ema36 = +(ema20 * 0.985).toFixed(2);
  const ema50 = +(ema20 * 0.962).toFixed(2);
  const ema200 = +(ema20 * 0.895).toFixed(2);
  const supertrend = isIdealSwing ? +(ema36 * 0.982).toFixed(2) : +(ltp * 1.028).toFixed(2);

  const atrPct = isIdealSwing
    ? +(2.35 + (idx % 7) * 0.34).toFixed(2)
    : +(1.35 + (idx % 3) * 0.25).toFixed(2);
  const atrValue = +((ltp * atrPct) / 100).toFixed(2);

  const rsi14 = isIdealSwing
    ? +(48.5 + (idx % 12) * 2.4).toFixed(1)
    : +(idx % 2 === 0 ? 87.2 : 30.4).toFixed(1);

  const rvol = isIdealSwing
    ? +(0.85 + (idx % 10) * 0.16).toFixed(2)
    : +(0.32 + (idx % 3) * 0.05).toFixed(2);

  const avgVolume20D = isIdealSwing
    ? Math.round(1650000 + (idx % 14) * 350000)
    : Math.round(950000 + (idx % 6) * 120000);
  const volumeToday = Math.round(avgVolume20D * rvol);

  const orderFlow = computeBuySellOrderFlow({
    open: openPrice,
    high: dayHigh,
    low: dayLow,
    close: ltp,
    volume: volumeToday,
    changePct
  });

  const dailyCandles = Array.from({ length: 22 }, (_, dIdx) => {
    const progress = (dIdx + 1) / 22;
    const wave = Math.sin(dIdx * 0.65) * atrValue * 0.65;
    const close = +(ltp * (0.935 + 0.065 * progress) + (dIdx === 21 ? 0 : wave)).toFixed(2);
    const high = +(close + atrValue * 0.55).toFixed(2);
    const low = +(close - atrValue * 0.52).toFixed(2);
    const dEma20 = +(close * (1 - ema20OffsetPct * progress)).toFixed(2);
    const dEma21 = +(dEma20 * 0.998).toFixed(2);
    const dVwma10 = +(close * (1 - ema20OffsetPct * 0.65 * progress)).toFixed(2);
    const dEma36 = +(dEma20 * 0.985).toFixed(2);
    const dEma50 = +(dEma20 * 0.962).toFixed(2);
    const dayVol =
      dIdx === 21
        ? volumeToday
        : Math.round(avgVolume20D * (0.75 + ((dIdx * 7) % 10) * 0.045));

    return {
      date: `D-${22 - dIdx}`,
      close,
      high,
      low,
      ema20: dEma20,
      ema21: dEma21,
      vwma10: dVwma10,
      ema36: dEma36,
      ema50: dEma50,
      volume: dayVol
    };
  });

  dailyCandles[dailyCandles.length - 1].close = ltp;
  dailyCandles[dailyCandles.length - 1].ema20 = ema20;
  dailyCandles[dailyCandles.length - 1].ema21 = ema21;
  dailyCandles[dailyCandles.length - 1].vwma10 = vwma10;
  dailyCandles[dailyCandles.length - 1].ema36 = ema36;
  dailyCandles[dailyCandles.length - 1].ema50 = ema50;
  const pdh = +(dailyCandles[dailyCandles.length - 2]?.high || dayHigh).toFixed(2);
  const pdl = +(dailyCandles[dailyCandles.length - 2]?.low || dayLow).toFixed(2);

  return {
    symbol,
    name,
    sector,
    capTier,
    pattern,
    trendType,
    ltp,
    prevClose,
    openPrice,
    dayHigh,
    dayLow,
    pdh,
    pdl,
    orbHigh,
    orbLow,
    changePct,
    ret1w: +(changePct * 1.6).toFixed(2),
    ret1m: +(changePct * 3.1).toFixed(2),
    volumeToday,
    avgVolume20D,
    rvol,
    buyVolume: orderFlow.buyVolume,
    sellVolume: orderFlow.sellVolume,
    buyPct: orderFlow.buyPct,
    sellPct: orderFlow.sellPct,
    orderFlowSource: orderFlow.source,
    atrValue,
    atrPct,
    rsi14,
    macd: isIdealSwing ? +(ltp * 0.008).toFixed(2) : +(-ltp * 0.003).toFixed(2),
    macdSignal: isIdealSwing ? +(ltp * 0.005).toFixed(2) : +(ltp * 0.001).toFixed(2),
    macdHist: isIdealSwing ? +(ltp * 0.003).toFixed(2) : +(-ltp * 0.004).toFixed(2),
    macdState: isIdealSwing ? 'Bullish' : 'Bearish',
    stochK: isIdealSwing ? 72.4 : 38.2,
    stochD: isIdealSwing ? 64.1 : 44.5,
    stochRsiK: isIdealSwing ? 76.0 : 34.0,
    stochRsiD: isIdealSwing ? 62.5 : 46.0,
    stochState: isIdealSwing ? 'Bullish' : 'Bearish',
    mfi14: isIdealSwing ? +(58 + (idx % 18)).toFixed(1) : 41.2,
    cmf20: isIdealSwing ? 0.14 : -0.06,
    weeklyEma5: +(ltp * 0.985).toFixed(2),
    weeklyEma10: +(ltp * 0.965).toFixed(2),
    weeklyBullish: isIdealSwing,
    ema20,
    ema21,
    vwma10,
    ema36,
    ema50,
    ema200,
    supertrend,
    dailyCandles
  };
};

// ============================================================================
// FULL SWING TRADING TECHNICAL ANALYSIS GENERATOR (FOR ANY STOCK)
// ============================================================================
const generateFullSwingAnalysis = (stock) => {
  const {
    symbol,
    name,
    sector,
    capTier,
    ltp,
    ema21,
    vwma10,
    ema36,
    ema50,
    supertrend,
    atrValue,
    atrPct,
    rsi14,
    rvol,
    volumeToday,
    avgVolume20D,
    buyVolume,
    sellVolume,
    buyPct,
    sellPct,
    changePct,
    pattern,
    trendType,
    dailyCandles
  } = stock;

  const recentHighs = dailyCandles.slice(-15).map((c) => c.high);
  const recentLows = dailyCandles.slice(-15).map((c) => c.low);
  const swingHigh = Math.max(...recentHighs, +(ltp + atrValue * 0.65).toFixed(2));
  const swingLow = Math.min(...recentLows, +(ema36 - atrValue * 0.85).toFixed(2));

  const support1 = +Math.min(ema36, ema21, ltp - atrValue * 0.55).toFixed(2);
  const support2 = +Math.max(swingLow, supertrend, ema50, ltp - atrValue * 1.45).toFixed(2);
  const resistance1 = +Math.max(swingHigh, ltp + atrValue * 0.6).toFixed(2);
  const resistance2 = +(resistance1 + atrValue * 1.4).toFixed(2);

  const distToEma36Pct = +(((ltp - ema36) / Math.max(0.01, ema36)) * 100).toFixed(2);
  const isNearResistance = ((resistance1 - ltp) / ltp) * 100 <= 1.6;
  const entryPrice = isNearResistance
    ? +(resistance1 + Math.max(0.25, atrValue * 0.08)).toFixed(2)
    : +ltp.toFixed(2);

  const stopLoss = +Math.min(supertrend, support1 - atrValue * 0.35, entryPrice - atrValue * 1.15).toFixed(2);
  const riskPerShare = Math.max(entryPrice - stopLoss, entryPrice * 0.015);
  const riskPct = +((riskPerShare / entryPrice) * 100).toFixed(2);

  const target1 = +(entryPrice + riskPerShare * 1.5).toFixed(2);
  const target2 = +(entryPrice + riskPerShare * 2.5).toFixed(2);
  const target3 = +(entryPrice + riskPerShare * 3.8).toFixed(2);

  const target1Pct = +(((target1 - entryPrice) / entryPrice) * 100).toFixed(2);
  const target2Pct = +(((target2 - entryPrice) / entryPrice) * 100).toFixed(2);
  const target3Pct = +(((target3 - entryPrice) / entryPrice) * 100).toFixed(2);

  const timeHorizon =
    atrPct >= 3.6
      ? '5 to 12 Trading Sessions (1–2.5 Weeks)'
      : atrPct >= 2.6
      ? '10 to 20 Trading Sessions (2–4 Weeks)'
      : '15 to 30 Trading Sessions (3–6 Weeks)';

  let breakoutScore = 50;
  if (ltp > ema21) breakoutScore += 5;
  if (ltp > vwma10) breakoutScore += 5;
  if (ltp > ema36) breakoutScore += 8;
  if (ltp > supertrend) breakoutScore += 8;
  if (ema36 > ema50) breakoutScore += 5;
  if (rsi14 >= 50 && rsi14 <= 85) breakoutScore += 7;
  else if (rsi14 >= 35 && rsi14 < 50) breakoutScore += 3;
  if (rvol >= 1.2) breakoutScore += 8;
  else if (rvol > 0.5) breakoutScore += 4;
  if (volumeToday > 1000000) breakoutScore += 4;
  if (buyPct >= 60) breakoutScore += 5;
  if (stock.ltp > stock.orbHigh) breakoutScore += 6;
  const breakoutProbability = Math.min(91, Math.max(35, breakoutScore));
  const breakdownProbability = 100 - breakoutProbability;

  const trendStructure =
    ltp > ema36 && ltp > supertrend
      ? `Bullish Swing Trend: Trading above 21 EMA (₹${formatINR(ema21)}), 10D VWMA (₹${formatINR(vwma10)}), 36 EMA (₹${formatINR(ema36)}), Daily Supertrend (₹${formatINR(supertrend)}), and 50 EMA (₹${formatINR(ema50)}).`
      : `Consolidation / Reversal Structure: Spot price (₹${formatINR(ltp)}) is interacting with 21 EMA (₹${formatINR(ema21)}), 10D VWMA (₹${formatINR(vwma10)}), 36 EMA (₹${formatINR(ema36)}, ${distToEma36Pct >= 0 ? '+' : ''}${distToEma36Pct}% spread), and Daily Supertrend (₹${formatINR(supertrend)}).`;

  const reasons = [
    `Price Structure & ORB Confirmation: Forming "${pattern}" with ${changePct >= 0 ? '+' : ''}${changePct}% price move and trading ${ltp > stock.orbHigh ? `above ORB High (₹${formatINR(stock.orbHigh)})` : `near ORB High (₹${formatINR(stock.orbHigh)})`}.`,
    `21 EMA, 10D VWMA & 36 EMA Stack: Spot (₹${formatINR(ltp)}) vs 21 EMA (₹${formatINR(ema21)}), 10D VWMA (₹${formatINR(vwma10)}), 36 EMA (₹${formatINR(ema36)}), and Supertrend (₹${formatINR(supertrend)}).`,
    `Volume & Buy/Sell Order Flow: Total volume ${formatShares(volumeToday)} (${rvol}x of 20D avg ${formatShares(avgVolume20D)}) with Buy Vol ${formatShares(buyVolume)} (${buyPct}% Buyers) vs Sell Vol ${formatShares(sellVolume)} (${sellPct}% Sellers).`,
    `Momentum & ATR Volatility: RSI(14) at ${rsi14} and Daily ATR at ${atrPct}% (₹${formatINR(atrValue)}) support multi-session swing targets.`
  ];

  const bullishScenario = `A sustained daily close above Resistance 1 (₹${formatINR(resistance1)}) while holding above 21 EMA (₹${formatINR(ema21)}), 10D VWMA (₹${formatINR(vwma10)}), and 36 EMA (₹${formatINR(ema36)}) validates the ${pattern}, opening upside legs toward ₹${formatINR(target1)} (+${target1Pct}%), ₹${formatINR(target2)} (+${target2Pct}%), and ₹${formatINR(target3)} (+${target3Pct}%) over ${timeHorizon}.`;

  const bearishScenario = `Failure to hold 36 EMA (₹${formatINR(ema36)}) and Daily Supertrend (₹${formatINR(supertrend)}) on a closing basis—or a breakdown below ₹${formatINR(stopLoss)}—invalidates the bullish swing structure and exposes Support 2 (₹${formatINR(support2)}).`;

  return {
    symbol,
    name,
    sector,
    capTier,
    pattern,
    trendType,
    trendStructure,
    support1,
    support2,
    resistance1,
    resistance2,
    entryPrice,
    isNearResistance,
    stopLoss,
    riskPerShare: +riskPerShare.toFixed(2),
    riskPct,
    target1,
    target2,
    target3,
    target1Pct,
    target2Pct,
    target3Pct,
    timeHorizon,
    breakoutProbability,
    breakdownProbability,
    reasons,
    bullishScenario,
    bearishScenario
  };
};

// ============================================================================
// MAIN COMPONENT: NSE 400 SWING TRADING DASHBOARD
// ============================================================================
export default function App() {
  const [activeTab, setActiveTab] = useState('screener');

  // GitHub Live JSON URL (persisted, defaults to user's live GitHub market_data.json)
  const [customJsonUrl, setCustomJsonUrl] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.GITHUB_URL) || DEFAULT_GITHUB_DATA_URL;
    } catch {
      return DEFAULT_GITHUB_DATA_URL;
    }
  });

  // Shared Market Data State — simultaneously drives Tab 1 (Screener), Tab 2 (Full Analysis), and Tab 3 (Sectors)
  const [stocks, setStocks] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.SNAPSHOT) || 'null');
      if (saved?.fromGitHub && Array.isArray(saved.stocks) && saved.stocks.length > 0) {
        return saved.stocks;
      }
    } catch {
      // Ignore storage error
    }
    return NSE_400_UNIVERSE.map(buildInitialSwingStock);
  });

  const [refreshIntervalSec, setRefreshIntervalSec] = useState(30);
  const [syncCount, setSyncCount] = useState(0);
  const [githubMeta, setGithubMeta] = useState(null);
  const [liveOverlayStamp, setLiveOverlayStamp] = useState('');
  const [isForceUpdating, setIsForceUpdating] = useState(false);
  const [forceNotice, setForceNotice] = useState('');
  const [feedInfo, setFeedInfo] = useState({
    mode: 'connecting',
    label: 'Fetching live NSE data & GitHub baseline...',
    lastUpdated: ''
  });
  const [istClock, setIstClock] = useState('');

  // Custom JSON / GitHub Feed Modal
  const [showFeedModal, setShowFeedModal] = useState(false);

  // Editable Swing Screener Criteria (All 9 rules)
  const [minPrice, setMinPrice] = useState(100);
  const [maxPrice, setMaxPrice] = useState(2000);
  const [minVolumeM, setMinVolumeM] = useState(1);
  const [minAtrPct, setMinAtrPct] = useState(2);
  const [maxAtrPct, setMaxAtrPct] = useState(5);
  const [minRsi, setMinRsi] = useState(35);
  const [maxRsi, setMaxRsi] = useState(85);
  const [minRvol, setMinRvol] = useState(0.5);
  const [minChangePct, setMinChangePct] = useState(2);
  const [maxChangePct, setMaxChangePct] = useState(7);
  const [requireOrbBreakout, setRequireOrbBreakout] = useState(true);
  // Show all live stocks sorted by Rule Score by default so live board is never empty on quiet sessions
  const [strictAllRules, setStrictAllRules] = useState(false);

  // Search, Cap Tier, Sector Filters & Page 1 Sorter
  const [searchQuery, setSearchQuery] = useState('');
  const [capTierFilter, setCapTierFilter] = useState('ALL');
  const [sectorFilter, setSectorFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('score');
  const [sortDir, setSortDir] = useState('desc');
  const [sortStatusAnnouncement, setSortStatusAnnouncement] = useState('');

  // Page 3: Sector Stock Sorter State
  const [sectorStockSortKey, setSectorStockSortKey] = useState('changePct');
  const [sectorStockSortDir, setSectorStockSortDir] = useState('desc');

  // Page 4: Top 20 MTF Continuation Gainers State
  const [mtfGainersOnly, setMtfGainersOnly] = useState(true);
  const [mtfMinScore, setMtfMinScore] = useState(0); // 0 = All Top 20, 4 = 4/6+, 5 = 5/6+
  const [mtfSectorFilter, setMtfSectorFilter] = useState('ALL');
  const [mtfSearch, setMtfSearch] = useState('');
  const [mtfSortBy, setMtfSortBy] = useState('rankScore');
  const [mtfLeverage, setMtfLeverage] = useState(3); // 1x, 2x, 3x, 4x MTF Margin Leverage

  // Page 5: All-NSE Segment ₹100–₹2000 Screener State (Any NSE equity fulfilling all Page 1 parameters)
  const [allNseRawStocks, setAllNseRawStocks] = useState([]);
  const [allNseTotalScanned, setAllNseTotalScanned] = useState(0);
  const [allNseStamp, setAllNseStamp] = useState('');
  const [allNseScanning, setAllNseScanning] = useState(false);
  const [allNseRuleMode, setAllNseRuleMode] = useState('strict'); // 'strict' (9/9) | 'near' (8/9+) | 'all'
  const [allNseSegmentFilter, setAllNseSegmentFilter] = useState('ALL');
  const [allNseSectorFilter, setAllNseSectorFilter] = useState('ALL');
  const [allNsePdFilter, setAllNsePdFilter] = useState('ALL'); // 'ALL' | 'PDH' | 'PDL'
  const [allNseSearch, setAllNseSearch] = useState('');
  const [allNseSortBy, setAllNseSortBy] = useState('score');
  const [allNseSortDir, setAllNseSortDir] = useState('desc');
  const [allNseSortAnnouncement, setAllNseSortAnnouncement] = useState('');

  // Active Stock for Full Daily Swing Analysis
  const [selectedSymbol, setSelectedSymbol] = useState('SBIN');

  const criteriaScanRef = useRef({ minPrice, maxPrice, minVolumeM });
  criteriaScanRef.current = { minPrice, maxPrice, minVolumeM };
  const stocksRef = useRef(stocks);
  stocksRef.current = stocks;

  // Persist configured GitHub JSON URL
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.GITHUB_URL, customJsonUrl);
    } catch {
      // Ignore storage error
    }
  }, [customJsonUrl]);

  // Persist latest synced snapshot for instant cold-open hydration
  useEffect(() => {
    if (!githubMeta && !liveOverlayStamp) return;
    try {
      localStorage.setItem(
        STORAGE_KEYS.SNAPSHOT,
        JSON.stringify({
          fromGitHub: true,
          meta: githubMeta,
          liveOverlayStamp,
          stocks
        })
      );
    } catch {
      // Ignore storage quota error
    }
  }, [stocks, githubMeta, liveOverlayStamp]);

  // Live IST Clock
  useEffect(() => {
    const tick = () => {
      const str = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      }).format(new Date());
      setIstClock(str);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  // Two-Stage Fresh Sync: (1) GitHub Baseline (CDN-bypass API on Force) + (2) Real-Time Live NSE Overlay across all 4 pages
  const fetchLiveDailyData = useCallback(
    async ({ force = false } = {}) => {
      const nowStr = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      }).format(new Date());

      if (force) {
        setIsForceUpdating(true);
        setForceNotice('');
        try {
          localStorage.removeItem(STORAGE_KEYS.SNAPSHOT);
        } catch {
          // Ignore storage error
        }
      }

      setFeedInfo((prev) => ({
        ...prev,
        mode: 'connecting',
        label: force
          ? 'Force updating: bypassing cache & pulling live NSE quotes...'
          : 'Syncing live NSE quotes & GitHub history...'
      }));

      const primaryUrl = normalizeGitHubFileUrl(customJsonUrl);
      const isDefaultRepo = primaryUrl === DEFAULT_GITHUB_DATA_URL;

      // On Force Update, query GitHub Contents API raw first to bypass Fastly 5-minute raw CDN cache
      const ghCandidates = isDefaultRepo
        ? force
          ? [
              { url: GITHUB_API_DATA_URL, headers: { Accept: 'application/vnd.github.raw+json' } },
              { url: primaryUrl, headers: {} },
              { url: GITHUB_PAGES_DATA_URL, headers: {} }
            ]
          : [
              { url: primaryUrl, headers: {} },
              { url: GITHUB_API_DATA_URL, headers: { Accept: 'application/vnd.github.raw+json' } },
              { url: GITHUB_PAGES_DATA_URL, headers: {} }
            ]
        : [
            { url: primaryUrl, headers: {} },
            { url: GITHUB_PAGES_DATA_URL, headers: {} }
          ];

      let baseTransformed = null;
      let usedSourceUrl = '';

      for (const candidate of ghCandidates) {
        try {
          const targetUrl =
            candidate.url === GITHUB_API_DATA_URL ? candidate.url : appendCacheBuster(candidate.url);
          const res = await fetchWithTimeout(targetUrl, 12000, { headers: candidate.headers });
          if (!res.ok) continue;
          const json = await res.json();
          const transformed = transformGitHubMarketData(json);
          if (transformed && transformed.stocks.length > 0) {
            baseTransformed = transformed;
            usedSourceUrl = candidate.url;
            break;
          }
        } catch {
          // Try next GitHub mirror
        }
      }

      const workingStocks = baseTransformed ? baseTransformed.stocks : NSE_400_UNIVERSE.map(buildInitialSwingStock);
      const nextMeta = baseTransformed ? { ...baseTransformed.meta, sourceUrl: usedSourceUrl } : null;
      if (nextMeta) setGithubMeta(nextMeta);

      // Stage 2: Pull real-time live NSE intraday quotes & scan ALL NSE segments simultaneously
      setAllNseScanning(true);
      const { minPrice: scanMinP, maxPrice: scanMaxP, minVolumeM: scanMinVolM } = criteriaScanRef.current;
      const [overlayResult, allNseResult] = await Promise.allSettled([
        fetchTradingViewLiveOverlay(workingStocks),
        fetchAllNseSegmentStocks({
          minPrice: scanMinP,
          maxPrice: scanMaxP,
          minVolumeM: scanMinVolM,
          baseStocks: workingStocks
        })
      ]);
      setAllNseScanning(false);

      const liveOverlay = overlayResult.status === 'fulfilled' ? overlayResult.value : null;
      const allNseScan = allNseResult.status === 'fulfilled' ? allNseResult.value : null;
      if (allNseScan && allNseScan.stocks.length > 0) {
        setAllNseRawStocks(allNseScan.stocks);
        setAllNseTotalScanned(allNseScan.totalScanned);
        setAllNseStamp(allNseScan.liveStampIst);
      }

      if (liveOverlay && liveOverlay.stocks.length > 0) {
        setStocks(liveOverlay.stocks);
        setLiveOverlayStamp(liveOverlay.liveStampIst);
        setSyncCount((c) => c + 1);
        setFeedInfo({
          mode: 'live_intraday',
          label: `Live NSE Real-Time (${liveOverlay.liveCount}/${liveOverlay.stocks.length} quotes${
            allNseScan ? ` • ${allNseScan.totalScanned} All-NSE` : ''
          } • ${liveOverlay.liveStampIst})${
            nextMeta?.lastTradingDate ? ` • GitHub History: ${nextMeta.lastTradingDate}` : ''
          }`,
          lastUpdated: nowStr
        });
        if (force) {
          setForceNotice(
            `Force updated ${liveOverlay.liveCount} NSE 400 + ${allNseScan?.totalScanned || 0} All-NSE stocks at ${nowStr} IST — all 5 pages refreshed!`
          );
          setTimeout(() => setForceNotice(''), 5000);
          setIsForceUpdating(false);
        }
        return;
      }

      if (baseTransformed) {
        setStocks(baseTransformed.stocks);
        setSyncCount((c) => c + 1);
        setFeedInfo({
          mode: 'live',
          label: `GitHub Live JSON (${baseTransformed.stocks.length} stocks${
            baseTransformed.meta.fetchedAt ? ` • Data: ${baseTransformed.meta.fetchedAt}` : ''
          })`,
          lastUpdated: nowStr
        });
        if (force) {
          setForceNotice(
            `Force synced ${baseTransformed.stocks.length} stocks from GitHub at ${nowStr} IST (live intraday feed unavailable).`
          );
          setTimeout(() => setForceNotice(''), 5000);
          setIsForceUpdating(false);
        }
        return;
      }

      setSyncCount((c) => c + 1);
      setFeedInfo({
        mode: 'fallback',
        label: 'Cached Snapshot (Unable to reach live feeds — click Force Update to retry)',
        lastUpdated: nowStr
      });
      if (force) {
        setForceNotice('Live feed unreachable right now — please check connection and retry Force Update.');
        setTimeout(() => setForceNotice(''), 5000);
        setIsForceUpdating(false);
      }
    },
    [customJsonUrl]
  );

  const handleForceUpdate = useCallback(() => {
    fetchLiveDailyData({ force: true });
  }, [fetchLiveDailyData]);

  // 1. Refresh immediately whenever dashboard is opened
  useEffect(() => {
    fetchLiveDailyData({ force: false });
  }, [fetchLiveDailyData]);

  // 2. Periodic auto-refresh timer
  useEffect(() => {
    if (!refreshIntervalSec || refreshIntervalSec <= 0) return;
    const id = setInterval(() => fetchLiveDailyData({ force: false }), refreshIntervalSec * 1000);
    return () => clearInterval(id);
  }, [refreshIntervalSec, fetchLiveDailyData]);

  // 3. Auto-refresh immediately whenever user returns to this browser tab / mobile window
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        fetchLiveDailyData({ force: false });
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [fetchLiveDailyData]);

  // 4. Re-scan All-NSE segments automatically when Page 1 price or min-volume bounds are edited
  const isFirstBoundsRender = useRef(true);
  useEffect(() => {
    if (isFirstBoundsRender.current) {
      isFirstBoundsRender.current = false;
      return;
    }
    const timer = setTimeout(async () => {
      setAllNseScanning(true);
      try {
        const res = await fetchAllNseSegmentStocks({
          minPrice,
          maxPrice,
          minVolumeM,
          baseStocks: stocksRef.current
        });
        if (res && res.stocks.length > 0) {
          setAllNseRawStocks(res.stocks);
          setAllNseTotalScanned(res.totalScanned);
          setAllNseStamp(res.liveStampIst);
        }
      } catch {
        // Keep existing All-NSE snapshot if transient network error occurs
      } finally {
        setAllNseScanning(false);
      }
    }, 450);
    return () => clearTimeout(timer);
  }, [minPrice, maxPrice, minVolumeM]);

  // ============================================================================
  // SHARED 9-RULE SWING EVALUATOR (USED IDENTICALLY BY PAGE 1 & PAGE 5 ALL-NSE)
  // ============================================================================
  const evaluateSwingStock = useCallback(
    (stock) => {
      const r1_price = stock.ltp >= minPrice && stock.ltp <= maxPrice;
      const r2_volume = stock.volumeToday > minVolumeM * 1_000_000;
      const r3_atr = stock.atrPct >= minAtrPct && stock.atrPct <= maxAtrPct;
      const r4_rsi = stock.rsi14 >= minRsi && stock.rsi14 <= maxRsi;

      const ema21DiffPct = +(((stock.ltp - stock.ema21) / Math.max(0.01, stock.ema21)) * 100).toFixed(2);
      const vwma10DiffPct = +(((stock.ltp - stock.vwma10) / Math.max(0.01, stock.vwma10)) * 100).toFixed(2);
      const ema36DiffPct = +(((stock.ltp - stock.ema36) / Math.max(0.01, stock.ema36)) * 100).toFixed(2);
      const ema50DiffPct = +(((stock.ltp - stock.ema50) / Math.max(0.01, stock.ema50)) * 100).toFixed(2);

      const pdh = +(Number(stock.pdh) || stock.dayHigh || stock.ltp).toFixed(2);
      const pdl = +(Number(stock.pdl) || stock.dayLow || stock.ltp).toFixed(2);
      const isPdhBreakout = pdh > 0 && stock.ltp > pdh;
      const isPdlBreakdown = pdl > 0 && stock.ltp < pdl;
      const pdBreakoutStatus = isPdhBreakout
        ? 'PDH Breakout'
        : isPdlBreakdown
        ? 'PDL Breakdown'
        : 'Inside PD';
      const pdBreakoutRank = isPdhBreakout ? 2 : isPdlBreakdown ? -1 : 0;

      const r5_ema36 = stock.ltp > stock.ema36;
      const r6_supertrend = stock.ltp > stock.supertrend;
      const r7_rvol = stock.rvol > minRvol;
      const r8_change = stock.changePct >= minChangePct && stock.changePct <= maxChangePct;
      const r9_orb = !requireOrbBreakout || stock.ltp > stock.orbHigh;

      const rules = {
        r1_price,
        r2_volume,
        r3_atr,
        r4_rsi,
        r5_ema36,
        r6_supertrend,
        r7_rvol,
        r8_change,
        r9_orb
      };

      const score = Object.values(rules).filter(Boolean).length;
      const isQualified = score === 9;
      const analysis = generateFullSwingAnalysis(stock);
      const mtf = evaluateMtfContinuation(stock);

      return {
        ...stock,
        pdh,
        pdl,
        isPdhBreakout,
        isPdlBreakdown,
        pdBreakoutStatus,
        pdBreakoutRank,
        ema21DiffPct,
        vwma10DiffPct,
        ema36DiffPct,
        ema50DiffPct,
        rules,
        score,
        isQualified,
        analysis,
        mtf,
        tvDailyUrl: `https://www.tradingview.com/chart/?symbol=NSE%3A${encodeURIComponent(stock.symbol)}&interval=D`
      };
    },
    [
      minPrice,
      maxPrice,
      minVolumeM,
      minAtrPct,
      maxAtrPct,
      minRsi,
      maxRsi,
      minRvol,
      minChangePct,
      maxChangePct,
      requireOrbBreakout
    ]
  );

  const evaluatedStocks = useMemo(
    () => stocks.map(evaluateSwingStock),
    [stocks, evaluateSwingStock]
  );

  // Page 5: All-NSE Segment Evaluated Pool (strictly uses the exact same 9 Page 1 parameters)
  const allNseEvaluated = useMemo(
    () => allNseRawStocks.map(evaluateSwingStock),
    [allNseRawStocks, evaluateSwingStock]
  );

  const allNseStrictCount = useMemo(
    () => allNseEvaluated.filter((s) => s.isQualified).length,
    [allNseEvaluated]
  );

  const allNseNearCount = useMemo(
    () => allNseEvaluated.filter((s) => s.score >= 8).length,
    [allNseEvaluated]
  );

  const allNseUniqueSectors = useMemo(
    () => Array.from(new Set(allNseEvaluated.map((s) => s.sector))).toSorted(),
    [allNseEvaluated]
  );

  const qualifiedCount = useMemo(
    () => evaluatedStocks.filter((s) => s.isQualified).length,
    [evaluatedStocks]
  );

  const uniqueSectors = useMemo(
    () => Array.from(new Set(evaluatedStocks.map((s) => s.sector))).toSorted(),
    [evaluatedStocks]
  );

  const page1TextCollator = useMemo(
    () => new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' }),
    []
  );

  const sortSwingRows = useCallback(
    (rows, key, dirKey) => {
      const dir = dirKey === 'asc' ? 1 : -1;
      const compareNum = (av, bv) => ((Number(av) || 0) - (Number(bv) || 0)) * dir;

      return rows.toSorted((a, b) => {
        if (key === 'score') {
          return (
            compareNum(a.score, b.score) ||
            compareNum(a.analysis.breakoutProbability, b.analysis.breakoutProbability) ||
            page1TextCollator.compare(a.symbol, b.symbol)
          );
        }
        if (key === 'symbol') return page1TextCollator.compare(a.symbol, b.symbol) * dir;
        if (key === 'pattern') {
          return (
            page1TextCollator.compare(a.pattern || '', b.pattern || '') * dir ||
            compareNum(a.analysis.breakoutProbability, b.analysis.breakoutProbability)
          );
        }
        if (key === 'ltp') return compareNum(a.ltp, b.ltp);
        if (key === 'changePct') return compareNum(a.changePct, b.changePct);
        if (key === 'volume') return compareNum(a.volumeToday, b.volumeToday);
        if (key === 'rvol') return compareNum(a.rvol, b.rvol);
        if (key === 'buyPct') return compareNum(a.buyPct, b.buyPct) || compareNum(a.buyVolume, b.buyVolume);
        if (key === 'buyVolume') return compareNum(a.buyVolume, b.buyVolume);
        if (key === 'atrPct') return compareNum(a.atrPct, b.atrPct);
        if (key === 'rsi14') return compareNum(a.rsi14, b.rsi14);
        if (key === 'ema21DiffPct') return compareNum(a.ema21DiffPct, b.ema21DiffPct);
        if (key === 'vwma10DiffPct') return compareNum(a.vwma10DiffPct, b.vwma10DiffPct);
        if (key === 'ema36DiffPct') return compareNum(a.ema36DiffPct, b.ema36DiffPct);
        if (key === 'ema50DiffPct') return compareNum(a.ema50DiffPct, b.ema50DiffPct);
        if (key === 'orbHigh') return compareNum(a.orbHigh, b.orbHigh);
        if (key === 'pdBreakout') return compareNum(a.pdBreakoutRank, b.pdBreakoutRank) || compareNum(a.changePct, b.changePct);
        if (key === 'entryPrice') return compareNum(a.analysis.entryPrice, b.analysis.entryPrice);
        if (key === 'stopLoss') return compareNum(a.analysis.stopLoss, b.analysis.stopLoss);
        if (key === 'target1') return compareNum(a.analysis.target1, b.analysis.target1);
        if (key === 'probability') return compareNum(a.analysis.breakoutProbability, b.analysis.breakoutProbability);
        return page1TextCollator.compare(a.symbol, b.symbol) * dir;
      });
    },
    [page1TextCollator]
  );

  // Filtered & Sorted Table Rows for Page 1 (supports all Page 1 columns in Asc/Desc order)
  const filteredStocks = useMemo(() => {
    const filtered = evaluatedStocks.filter((s) => {
      if (strictAllRules && !s.isQualified) return false;
      if (capTierFilter !== 'ALL' && s.capTier !== capTierFilter) return false;
      if (sectorFilter !== 'ALL' && s.sector !== sectorFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toUpperCase();
        if (!s.symbol.includes(q) && !s.name.toUpperCase().includes(q) && !s.pattern.toUpperCase().includes(q)) {
          return false;
        }
      }
      return true;
    });
    return sortSwingRows(filtered, sortBy, sortDir);
  }, [evaluatedStocks, strictAllRules, capTierFilter, sectorFilter, searchQuery, sortBy, sortDir, sortSwingRows]);

  // Filtered & Sorted Table Rows for Page 5 (All NSE Segments ₹100–₹2000 fulfilling Page 1 rules)
  const allNseFiltered = useMemo(() => {
    const filtered = allNseEvaluated.filter((s) => {
      if (allNseRuleMode === 'strict' && !s.isQualified) return false;
      if (allNseRuleMode === 'near' && s.score < 8) return false;
      if (allNseSegmentFilter !== 'ALL' && s.capTier !== allNseSegmentFilter) return false;
      if (allNseSectorFilter !== 'ALL' && s.sector !== allNseSectorFilter) return false;
      if (allNsePdFilter === 'PDH' && !s.isPdhBreakout) return false;
      if (allNsePdFilter === 'PDL' && !s.isPdlBreakdown) return false;
      if (allNseSearch.trim()) {
        const q = allNseSearch.trim().toUpperCase();
        if (!s.symbol.includes(q) && !s.name.toUpperCase().includes(q) && !s.sector.toUpperCase().includes(q)) {
          return false;
        }
      }
      return true;
    });
    return sortSwingRows(filtered, allNseSortBy, allNseSortDir);
  }, [
    allNseEvaluated,
    allNseRuleMode,
    allNseSegmentFilter,
    allNseSectorFilter,
    allNsePdFilter,
    allNseSearch,
    allNseSortBy,
    allNseSortDir,
    sortSwingRows
  ]);

  const allNseSummary = useMemo(() => {
    const totalVol = allNseFiltered.reduce((acc, s) => acc + (s.volumeToday || 0), 0);
    const totalBuy = allNseFiltered.reduce((acc, s) => acc + (s.buyVolume || 0), 0);
    const totalSell = allNseFiltered.reduce((acc, s) => acc + (s.sellVolume || 0), 0);
    const buyersPct = +((totalBuy / Math.max(1, totalBuy + totalSell)) * 100).toFixed(1);
    const pdhCount = allNseFiltered.filter((s) => s.isPdhBreakout).length;
    const segCounts = { 'Large Cap': 0, 'Mid Cap': 0, 'Small Cap': 0, 'Micro / SME': 0 };
    allNseFiltered.forEach((s) => {
      if (segCounts[s.capTier] !== undefined) segCounts[s.capTier] += 1;
    });
    return {
      count: allNseFiltered.length,
      totalVol,
      buyersPct,
      sellersPct: +(100 - buyersPct).toFixed(1),
      pdhCount,
      segCounts
    };
  }, [allNseFiltered]);

  const PAGE1_SORT_LABELS = useMemo(
    () => ({
      score: 'Rule Match Score',
      symbol: 'Stock Symbol',
      changePct: 'Price Change %',
      ltp: 'Stock Price (LTP)',
      volume: 'Total Volume',
      rvol: 'Relative Volume (RVOL)',
      buyPct: 'Buyers % Orders',
      buyVolume: 'Cumulative Buy Volume',
      atrPct: 'ATR %',
      rsi14: 'RSI (14)',
      ema21DiffPct: '21 EMA Spread %',
      vwma10DiffPct: '10D VWMA Spread %',
      ema36DiffPct: '36 EMA Spread %',
      ema50DiffPct: '50 EMA Spread %',
      orbHigh: 'ORB High',
      pdBreakout: 'PDH / PDL Breakout',
      pattern: 'Daily Chart Pattern',
      entryPrice: 'Swing Entry',
      stopLoss: 'Stop Loss',
      target1: 'Target 1',
      probability: 'Breakout Probability %'
    }),
    []
  );

  const handlePage1ColumnSort = useCallback(
    (colKey, ownedKeys = [colKey]) => {
      const isText = colKey === 'symbol' || colKey === 'pattern';
      const isCurrentlyActive = ownedKeys.includes(sortBy);
      const nextKey = isCurrentlyActive && sortBy === colKey ? sortBy : colKey;
      const nextDir =
        isCurrentlyActive && sortBy === colKey
          ? sortDir === 'desc'
            ? 'asc'
            : 'desc'
          : isText
          ? 'asc'
          : 'desc';
      setSortBy(nextKey);
      setSortDir(nextDir);
      setSortStatusAnnouncement(
        `Sorted by ${PAGE1_SORT_LABELS[nextKey] || nextKey}, ${nextDir === 'asc' ? 'ascending' : 'descending'}, ${filteredStocks.length} rows`
      );
    },
    [sortBy, sortDir, filteredStocks.length, PAGE1_SORT_LABELS]
  );

  const handlePage1DropdownSort = useCallback(
    (nextKey) => {
      const isText = nextKey === 'symbol' || nextKey === 'pattern';
      const nextDir = isText ? 'asc' : 'desc';
      setSortBy(nextKey);
      setSortDir(nextDir);
      setSortStatusAnnouncement(
        `Sorted by ${PAGE1_SORT_LABELS[nextKey] || nextKey}, ${nextDir === 'asc' ? 'ascending' : 'descending'}, ${filteredStocks.length} rows`
      );
    },
    [filteredStocks.length, PAGE1_SORT_LABELS]
  );

  const togglePage1SortDir = useCallback(() => {
    const nextDir = sortDir === 'desc' ? 'asc' : 'desc';
    setSortDir(nextDir);
    setSortStatusAnnouncement(
      `Sorted by ${PAGE1_SORT_LABELS[sortBy] || sortBy}, ${nextDir === 'asc' ? 'ascending' : 'descending'}, ${filteredStocks.length} rows`
    );
  }, [sortBy, sortDir, filteredStocks.length, PAGE1_SORT_LABELS]);

  const handleAllNseColumnSort = useCallback(
    (colKey, ownedKeys = [colKey]) => {
      const isText = colKey === 'symbol' || colKey === 'pattern';
      const isCurrentlyActive = ownedKeys.includes(allNseSortBy);
      const nextKey = isCurrentlyActive && allNseSortBy === colKey ? allNseSortBy : colKey;
      const nextDir =
        isCurrentlyActive && allNseSortBy === colKey
          ? allNseSortDir === 'desc'
            ? 'asc'
            : 'desc'
          : isText
          ? 'asc'
          : 'desc';
      setAllNseSortBy(nextKey);
      setAllNseSortDir(nextDir);
      setAllNseSortAnnouncement(
        `Sorted All-NSE screener by ${PAGE1_SORT_LABELS[nextKey] || nextKey}, ${nextDir === 'asc' ? 'ascending' : 'descending'}, ${allNseFiltered.length} rows`
      );
    },
    [allNseSortBy, allNseSortDir, allNseFiltered.length, PAGE1_SORT_LABELS]
  );

  const handleAllNseDropdownSort = useCallback(
    (nextKey) => {
      const isText = nextKey === 'symbol' || nextKey === 'pattern';
      const nextDir = isText ? 'asc' : 'desc';
      setAllNseSortBy(nextKey);
      setAllNseSortDir(nextDir);
      setAllNseSortAnnouncement(
        `Sorted All-NSE screener by ${PAGE1_SORT_LABELS[nextKey] || nextKey}, ${nextDir === 'asc' ? 'ascending' : 'descending'}, ${allNseFiltered.length} rows`
      );
    },
    [allNseFiltered.length, PAGE1_SORT_LABELS]
  );

  const toggleAllNseSortDir = useCallback(() => {
    const nextDir = allNseSortDir === 'desc' ? 'asc' : 'desc';
    setAllNseSortDir(nextDir);
    setAllNseSortAnnouncement(
      `Sorted All-NSE screener by ${PAGE1_SORT_LABELS[allNseSortBy] || allNseSortBy}, ${nextDir === 'asc' ? 'ascending' : 'descending'}, ${allNseFiltered.length} rows`
    );
  }, [allNseSortBy, allNseSortDir, allNseFiltered.length, PAGE1_SORT_LABELS]);

  // Cumulative Market-Wide Volume & Buy/Sell Order Totals till latest update time
  const cumulativeOrderFlow = useMemo(() => {
    const totalVolume = filteredStocks.reduce((acc, s) => acc + (s.volumeToday || 0), 0);
    const totalBuyVolume = filteredStocks.reduce((acc, s) => acc + (s.buyVolume || 0), 0);
    const totalSellVolume = filteredStocks.reduce((acc, s) => acc + (s.sellVolume || 0), 0);
    const denom = Math.max(1, totalBuyVolume + totalSellVolume);
    const buyersPct = +((totalBuyVolume / denom) * 100).toFixed(1);
    const sellersPct = +(100 - buyersPct).toFixed(1);
    return {
      stockCount: filteredStocks.length,
      totalVolume,
      totalBuyVolume,
      totalSellVolume,
      buyersPct,
      sellersPct
    };
  }, [filteredStocks]);

  // Sector Ranking for Tab 3 (simultaneously refreshed with main board)
  const sectorLeaderboard = useMemo(() => {
    const map = new Map();
    evaluatedStocks.forEach((s) => {
      if (!map.has(s.sector)) map.set(s.sector, []);
      map.get(s.sector).push(s);
    });
    const list = [];
    map.forEach((items, sector) => {
      const avgChange = +(items.reduce((acc, i) => acc + i.changePct, 0) / items.length).toFixed(2);
      const avgRvol = +(items.reduce((acc, i) => acc + i.rvol, 0) / items.length).toFixed(2);
      const totalBuy = items.reduce((acc, i) => acc + (i.buyVolume || 0), 0);
      const totalSell = items.reduce((acc, i) => acc + (i.sellVolume || 0), 0);
      const sectorBuyPct = +((totalBuy / Math.max(1, totalBuy + totalSell)) * 100).toFixed(1);
      const swingReady = items.filter((i) => i.isQualified).length;
      const dir = sectorStockSortDir === 'asc' ? 1 : -1;
      const sortedStocks = items.toSorted((a, b) => {
        if (sectorStockSortKey === 'symbol') return a.symbol.localeCompare(b.symbol) * dir;
        if (sectorStockSortKey === 'probability') {
          return (a.analysis.breakoutProbability - b.analysis.breakoutProbability) * dir;
        }
        return ((a[sectorStockSortKey] || 0) - (b[sectorStockSortKey] || 0)) * dir;
      });
      list.push({
        sector,
        avgChange,
        avgRvol,
        sectorBuyPct,
        swingReady,
        stocks: sortedStocks
      });
    });
    return list.toSorted((a, b) => b.avgChange - a.avgChange);
  }, [evaluatedStocks, sectorStockSortKey, sectorStockSortDir]);

  // Active Selected Stock for Tab 2 Full Swing Report (works for Page 1 NSE 400 AND Page 5 All-NSE stocks!)
  const activeStock = useMemo(
    () =>
      evaluatedStocks.find((s) => s.symbol === selectedSymbol) ||
      allNseEvaluated.find((s) => s.symbol === selectedSymbol) ||
      evaluatedStocks[0],
    [evaluatedStocks, allNseEvaluated, selectedSymbol]
  );

  // Page 4: Top 20 MTF Continuation Gainers (simultaneously refreshed with main board)
  const top20MtfGainers = useMemo(() => {
    const basePool = evaluatedStocks.filter((s) => {
      if (mtfSectorFilter !== 'ALL' && s.sector !== mtfSectorFilter) return false;
      if (mtfMinScore > 0 && s.mtf.score < mtfMinScore) return false;
      if (mtfSearch.trim()) {
        const q = mtfSearch.trim().toUpperCase();
        if (!s.symbol.includes(q) && !s.name.toUpperCase().includes(q) && !s.sector.toUpperCase().includes(q)) {
          return false;
        }
      }
      return true;
    });

    const gainersPool = mtfGainersOnly ? basePool.filter((s) => s.changePct > 0) : basePool;
    // If strict gainers filter returns fewer than 20 stocks on a broad red day, backfill cleanly only if user didn't filter
    const workingPool =
      gainersPool.length > 0
        ? gainersPool
        : mtfGainersOnly && !mtfSearch.trim() && mtfSectorFilter === 'ALL' && mtfMinScore === 0
        ? basePool
        : gainersPool;

    // Select Top 20 by composite MTF continuation & gainer rankScore first, then apply user's chosen display sort
    const top20 = workingPool
      .toSorted((a, b) => b.mtf.rankScore - a.mtf.rankScore || b.changePct - a.changePct)
      .slice(0, 20);

    return top20.toSorted((a, b) => {
      if (mtfSortBy === 'continuationProb') return b.mtf.continuationProb - a.mtf.continuationProb || b.changePct - a.changePct;
      if (mtfSortBy === 'changePct') return b.changePct - a.changePct;
      if (mtfSortBy === 'mtfScore') return b.mtf.score - a.mtf.score || b.mtf.continuationProb - a.mtf.continuationProb;
      if (mtfSortBy === 'mfi14') return b.mfi14 - a.mfi14;
      if (mtfSortBy === 'rsi14') return b.rsi14 - a.rsi14;
      if (mtfSortBy === 'macdHist') return b.macdHist - a.macdHist;
      if (mtfSortBy === 'buyPct') return b.buyPct - a.buyPct;
      return b.mtf.rankScore - a.mtf.rankScore || b.changePct - a.changePct;
    });
  }, [evaluatedStocks, mtfGainersOnly, mtfMinScore, mtfSectorFilter, mtfSearch, mtfSortBy]);

  const mtfSummary = useMemo(() => {
    const count = top20MtfGainers.length;
    if (count === 0) {
      return { count: 0, avgGain: 0, avgRet1w: 0, avgProb: 0, strongCount: 0, fullConfluence: 0, avgMfi: 0, avgBuyPct: 0 };
    }
    const avgGain = +(top20MtfGainers.reduce((acc, s) => acc + s.changePct, 0) / count).toFixed(2);
    const avgRet1w = +(top20MtfGainers.reduce((acc, s) => acc + (s.ret1w || 0), 0) / count).toFixed(2);
    const avgProb = Math.round(top20MtfGainers.reduce((acc, s) => acc + s.mtf.continuationProb, 0) / count);
    const strongCount = top20MtfGainers.filter((s) => s.mtf.score >= 5).length;
    const fullConfluence = top20MtfGainers.filter((s) => s.mtf.score === 6).length;
    const avgMfi = +(top20MtfGainers.reduce((acc, s) => acc + (s.mfi14 || 50), 0) / count).toFixed(1);
    const avgBuyPct = +(top20MtfGainers.reduce((acc, s) => acc + (s.buyPct || 50), 0) / count).toFixed(1);
    return { count, avgGain, avgRet1w, avgProb, strongCount, fullConfluence, avgMfi, avgBuyPct };
  }, [top20MtfGainers]);

  const handleExportMtfCsv = () => {
    const headers = [
      'Rank',
      'Symbol',
      'Sector',
      'Cap Tier',
      'LTP',
      '1D Gain %',
      '1W Return %',
      'MTF Score',
      'Continuation Prob %',
      'MTF Rating',
      '21 EMA',
      '10D VWMA',
      '36 EMA',
      'Weekly MTF',
      'RSI(14)',
      'MACD',
      'MACD Signal',
      'MACD Hist',
      'Stoch %K',
      'Stoch %D',
      'StochRSI %K',
      'MFI(14)',
      'CMF(20)',
      'Buyers %',
      'Entry',
      'Stop Loss',
      'Target 1',
      `T1 RoM (${mtfLeverage}x MTF %)`,
      'TradingView Daily'
    ];
    const rows = top20MtfGainers.map((s, idx) => [
      idx + 1,
      s.symbol,
      s.sector,
      s.capTier,
      s.ltp,
      s.changePct,
      s.ret1w,
      `${s.mtf.score}/6`,
      `${s.mtf.continuationProb}%`,
      `"${s.mtf.rating}"`,
      s.ema21,
      s.vwma10,
      s.ema36,
      s.weeklyBullish ? 'Bullish' : 'Neutral',
      s.rsi14,
      s.macd,
      s.macdSignal,
      s.macdHist,
      s.stochK,
      s.stochD,
      s.stochRsiK,
      s.mfi14,
      s.cmf20,
      `${s.buyPct}%`,
      s.analysis.entryPrice,
      s.analysis.stopLoss,
      s.analysis.target1,
      `+${(s.analysis.target1Pct * mtfLeverage).toFixed(1)}%`,
      s.tvDailyUrl
    ]);
    const csv = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const link = document.createElement('a');
    link.href = encodeURI(csv);
    link.download = `nse400_top20_mtf_gainers_${istClock.replace(/:/g, '-') || 'daily'}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // CSV Export helper (includes 21 EMA, 10D VWMA, 36 EMA, 50 EMA, ORB, PDH/PDL Breakout, Volume & Order-Flow)
  const exportScreenerCsv = (rowsToExport, filenamePrefix) => {
    const headers = [
      'Symbol',
      'Segment / Cap Tier',
      'Sector',
      'LTP',
      'Change %',
      'Total Volume',
      'Rel Vol',
      'Buy Volume',
      'Sell Volume',
      'Buyers %',
      'Sellers %',
      'ATR %',
      'RSI(14)',
      '21 EMA',
      '10D VWMA',
      '36 EMA',
      '50 EMA',
      'Supertrend',
      'ORB High',
      'PDH',
      'PDL',
      'PDH/PDL Status',
      'Score',
      'Pattern',
      'Support 1',
      'Resistance 1',
      'Entry',
      'Stop Loss',
      'Target 1',
      'Target 2',
      'Target 3',
      'Time Horizon',
      'Breakout Prob %',
      'TradingView Daily'
    ];
    const rows = rowsToExport.map((s) => [
      s.symbol,
      `"${s.capTier}"`,
      `"${s.sector}"`,
      s.ltp,
      s.changePct,
      s.volumeToday,
      s.rvol,
      s.buyVolume,
      s.sellVolume,
      `${s.buyPct}%`,
      `${s.sellPct}%`,
      s.atrPct,
      s.rsi14,
      s.ema21,
      s.vwma10,
      s.ema36,
      s.ema50,
      s.supertrend,
      s.orbHigh,
      s.pdh,
      s.pdl,
      `"${s.pdBreakoutStatus}"`,
      `${s.score}/9`,
      `"${s.pattern}"`,
      s.analysis.support1,
      s.analysis.resistance1,
      s.analysis.entryPrice,
      s.analysis.stopLoss,
      s.analysis.target1,
      s.analysis.target2,
      s.analysis.target3,
      `"${s.analysis.timeHorizon}"`,
      `${s.analysis.breakoutProbability}%`,
      s.tvDailyUrl
    ]);
    const csv = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const link = document.createElement('a');
    link.href = encodeURI(csv);
    link.download = `${filenamePrefix}_${istClock.replace(/:/g, '-') || 'daily'}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportCsv = () => exportScreenerCsv(filteredStocks, 'nse400_swing_screener');
  const handleExportAllNseCsv = () => exportScreenerCsv(allNseFiltered, 'all_nse_100_2000_screener');

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500/30 selection:text-indigo-200">
      {/* CUSTOM GITHUB JSON FEED MODAL */}
      {showFeedModal && (
        <div
          onClick={() => setShowFeedModal(false)}
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-indigo-400" />
                GitHub Live Data Source Settings
              </h3>
              <button
                type="button"
                onClick={() => setShowFeedModal(false)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-400">
              Automatically pulls the latest NSE OHLCV, 21 EMA, 10D VWMA, 36 EMA, Supertrend, and Volume data from your GitHub JSON file whenever opened or refreshed (auto-converts <code className="text-indigo-300">/blob/</code> URLs to raw):
            </p>
            <input
              type="url"
              value={customJsonUrl}
              onChange={(e) => setCustomJsonUrl(e.target.value)}
              placeholder={DEFAULT_GITHUB_DATA_URL}
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs font-mono text-indigo-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
            {githubMeta && (
              <div className="text-[11px] text-emerald-400 bg-emerald-950/30 border border-emerald-500/30 rounded-lg px-3 py-2 space-y-0.5">
                <div>
                  GitHub History Base: {githubMeta.stockCount} NSE stocks • {githubMeta.fetchedAt || 'Latest'}
                  {githubMeta.lastTradingDate ? ` (Session ${githubMeta.lastTradingDate})` : ''}
                </div>
                {liveOverlayStamp && (
                  <div className="text-cyan-300 font-semibold">
                    Live NSE Quote Overlay Active: {liveOverlayStamp}
                  </div>
                )}
              </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <a
                href={GITHUB_REPO_BLOB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-sky-400 hover:text-sky-300 font-semibold"
              >
                <span>View file on GitHub</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCustomJsonUrl(DEFAULT_GITHUB_DATA_URL);
                    setShowFeedModal(false);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300"
                >
                  Reset Default
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowFeedModal(false);
                    handleForceUpdate();
                  }}
                  className="px-4 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-xs font-bold text-slate-950"
                >
                  Save &amp; Force Update
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TOP STICKY HEADER */}
      <header className="sticky top-0 z-30 bg-slate-950/90 backdrop-blur-md border-b border-slate-800/80">
        <div className="max-w-[1680px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-700 flex items-center justify-center shadow-lg shadow-indigo-500/20 border border-indigo-400/30">
              <Compass className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold tracking-tight text-white">
                  NSE 400 <span className="text-indigo-400">SWING ALPHA LAB</span>
                </h1>
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                    feedInfo.mode === 'live_intraday'
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/50'
                      : feedInfo.mode === 'live'
                      ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40'
                      : feedInfo.mode === 'connecting'
                      ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                      : 'bg-indigo-500/15 text-indigo-300 border-indigo-500/40'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      feedInfo.mode === 'live_intraday' || feedInfo.mode === 'live'
                        ? 'bg-emerald-400 animate-ping'
                        : 'bg-amber-400'
                    }`}
                  />
                  {feedInfo.mode === 'live_intraday'
                    ? 'LIVE NSE REAL-TIME'
                    : feedInfo.mode === 'live'
                    ? 'GITHUB LIVE SYNC'
                    : feedInfo.mode === 'connecting'
                    ? 'UPDATING...'
                    : 'CACHED'}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {feedInfo.label} {feedInfo.lastUpdated ? `• Synced ${feedInfo.lastUpdated} IST (#${syncCount})` : ''}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-slate-300">
              <Clock className="w-3.5 h-3.5 text-indigo-400" />
              <span>{istClock || '15:30:00'} IST</span>
            </div>

            <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs">
              <Radio className={`w-3.5 h-3.5 ${refreshIntervalSec > 0 ? 'text-emerald-400 animate-pulse' : 'text-slate-500'}`} />
              <select
                value={refreshIntervalSec}
                onChange={(e) => setRefreshIntervalSec(Number(e.target.value))}
                className="bg-transparent text-slate-200 font-medium focus:outline-none cursor-pointer"
              >
                <option value={15} className="bg-slate-900">Auto: 15s</option>
                <option value={30} className="bg-slate-900">Auto: 30s</option>
                <option value={60} className="bg-slate-900">Auto: 1m</option>
                <option value={300} className="bg-slate-900">Auto: 5m</option>
                <option value={0} className="bg-slate-900">Paused</option>
              </select>
            </div>

            <button
              type="button"
              onClick={handleForceUpdate}
              disabled={isForceUpdating}
              title="Clear cached snapshot, bypass CDN cache, and pull fresh real-time NSE quotes across all 4 pages"
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all shadow-md ${
                isForceUpdating
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 cursor-wait'
                  : 'bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 shadow-emerald-500/20'
              }`}
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isForceUpdating || feedInfo.mode === 'connecting' ? 'animate-spin' : ''}`}
              />
              <span>{isForceUpdating ? 'Force Updating...' : 'Force Update'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowFeedModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/40 text-xs font-semibold text-indigo-300 transition-colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Data Source</span>
            </button>
          </div>
        </div>

        {forceNotice && (
          <div className="bg-emerald-950/80 border-t border-emerald-500/40 px-4 sm:px-6 py-1.5 text-xs font-semibold text-emerald-300 flex items-center justify-between max-w-[1680px] mx-auto">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>{forceNotice}</span>
            </span>
            <button
              type="button"
              onClick={() => setForceNotice('')}
              className="text-emerald-400 hover:text-white ml-2"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* NAVIGATION TABS */}
        <div className="max-w-[1680px] mx-auto px-4 sm:px-6 py-2 border-t border-slate-800/60 bg-slate-900/40 flex flex-wrap items-center justify-between gap-2">
          <nav className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('screener')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'screener'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>1. NSE 400 Swing Screener</span>
              <span className="px-1.5 py-0.2 rounded-full bg-slate-950/50 text-[10px] font-mono">
                {evaluatedStocks.length} ({qualifiedCount} strict)
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('analyzer')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'analyzer'
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/25'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>2. Full Daily Chart Swing Analysis ({activeStock?.symbol})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('sectors')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'sectors'
                  ? 'bg-amber-600 text-white shadow-md shadow-amber-600/25'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>3. Sector Swing Momentum</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('mtf_gainers')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'mtf_gainers'
                  ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/25'
                  : 'bg-slate-900 text-slate-300 hover:text-white border border-cyan-500/35'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>4. Top 20 MTF Gainers</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold ${
                  activeTab === 'mtf_gainers' ? 'bg-slate-950/20 text-slate-950' : 'bg-cyan-500/20 text-cyan-300'
                }`}
              >
                {mtfSummary.count}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('all_nse')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'all_nse'
                  ? 'bg-fuchsia-500 text-slate-950 font-bold shadow-md shadow-fuchsia-500/25'
                  : 'bg-slate-900 text-slate-300 hover:text-white border border-fuchsia-500/40'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>
                5. All-NSE ₹{minPrice}–₹{maxPrice}
              </span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold ${
                  activeTab === 'all_nse' ? 'bg-slate-950/20 text-slate-950' : 'bg-fuchsia-500/20 text-fuchsia-300'
                }`}
              >
                {allNseScanning && allNseEvaluated.length === 0 ? '...' : `${allNseStrictCount} (9/9)`}
              </span>
            </button>
          </nav>

          <div className="hidden 2xl:flex items-center gap-2 text-[11px] text-slate-400">
            <span>21E • 10V • 36E • 50E • ST</span>
            <span>•</span>
            <span>Vol &gt; {minVolumeM}M</span>
            <span>•</span>
            <span>RSI: {minRsi}–{maxRsi}</span>
            <span>•</span>
            <span>RVOL &gt; {minRvol}x</span>
            <span>•</span>
            <span>Rise: +{minChangePct}% to +{maxChangePct}%</span>
          </div>
        </div>
      </header>

      {/* MAIN BODY */}
      <main className="max-w-[1680px] mx-auto px-4 sm:px-6 py-5 space-y-5">
        {/* ========================================================================
            TAB 1: NSE 400 SWING SCREENER
           ======================================================================== */}
        {activeTab === 'screener' && (
          <>
            {/* Cumulative Market-Wide Volume & Buy/Sell Order Totals Bar (Till Latest Update Time) */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800/90">
                <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                  Total Volume ({cumulativeOrderFlow.stockCount} Stocks)
                </div>
                <div className="text-xl font-extrabold font-mono text-white mt-1">
                  {formatShares(cumulativeOrderFlow.totalVolume)}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Till {liveOverlayStamp || githubMeta?.fetchedAt || `${feedInfo.lastUpdated || istClock} IST`}
                </div>
              </div>

              <div className="p-3 rounded-lg bg-emerald-950/20 border border-emerald-500/30">
                <div className="text-[10px] uppercase tracking-wider text-emerald-400 font-semibold">
                  Cumulative Buy Volume
                </div>
                <div className="text-xl font-extrabold font-mono text-emerald-300 mt-1">
                  {formatShares(cumulativeOrderFlow.totalBuyVolume)}
                </div>
                <div className="text-[11px] text-emerald-300/80 font-mono mt-0.5">
                  {cumulativeOrderFlow.buyersPct}% Buyers Share
                </div>
              </div>

              <div className="p-3 rounded-lg bg-rose-950/20 border border-rose-500/30">
                <div className="text-[10px] uppercase tracking-wider text-rose-400 font-semibold">
                  Cumulative Sell Volume
                </div>
                <div className="text-xl font-extrabold font-mono text-rose-300 mt-1">
                  {formatShares(cumulativeOrderFlow.totalSellVolume)}
                </div>
                <div className="text-[11px] text-rose-300/80 font-mono mt-0.5">
                  {cumulativeOrderFlow.sellersPct}% Sellers Share
                </div>
              </div>

              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800/90 flex flex-col justify-between">
                <div className="flex items-center justify-between text-[10px] uppercase tracking-wider font-semibold">
                  <span className="text-emerald-400">Buyers {cumulativeOrderFlow.buyersPct}%</span>
                  <span className="text-rose-400">Sellers {cumulativeOrderFlow.sellersPct}%</span>
                </div>
                <div className="w-full h-3 rounded-full bg-rose-500/40 overflow-hidden flex my-2 border border-slate-800">
                  <div
                    className="h-full bg-emerald-500 transition-all duration-300"
                    style={{ width: `${cumulativeOrderFlow.buyersPct}%` }}
                  />
                </div>
                <div className="text-[10px] text-slate-400">
                  Cumulative order-flow split derived from live session OHLCV pressure
                </div>
              </div>
            </div>

            {/* 9-Parameter Interactive Rules Bar */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-indigo-400" />
                    Active Swing Trading Filter Criteria (Live GitHub NSE Universe)
                  </h2>
                  <p className="text-xs text-slate-400">
                    Click any stock row to open its complete Daily Chart Swing Analysis Report — all 3 pages stay synchronized on every GitHub refresh
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setStrictAllRules((v) => !v)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                      strictAllRules
                        ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
                        : 'bg-slate-950 text-slate-300 border-slate-700'
                    }`}
                  >
                    <Filter className="w-3.5 h-3.5" />
                    <span>
                      {strictAllRules
                        ? `Strict 9/9 Matches (${qualifiedCount})`
                        : `All Live Stocks (${evaluatedStocks.length}) • ${qualifiedCount} Strict 9/9`}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200"
                  >
                    <Download className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Export CSV</span>
                  </button>
                </div>
              </div>

              {/* Editable Threshold Pills (All 9 Rules) */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-9 gap-2 text-xs">
                <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase font-semibold">1. Price (₹)</div>
                  <div className="flex items-center gap-1 mt-1 font-mono">
                    <input
                      type="number"
                      value={minPrice}
                      onChange={(e) => setMinPrice(Number(e.target.value) || 0)}
                      className="w-12 bg-slate-900 border border-slate-800 rounded px-1 py-0.5 text-indigo-300 font-bold"
                    />
                    <span>–</span>
                    <input
                      type="number"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(Number(e.target.value) || 2000)}
                      className="w-14 bg-slate-900 border border-slate-800 rounded px-1 py-0.5 text-indigo-300 font-bold"
                    />
                  </div>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase font-semibold">2. Min Vol (M)</div>
                  <div className="flex items-center gap-1 mt-1 font-mono">
                    <span className="text-slate-400">&gt;</span>
                    <input
                      type="number"
                      step={0.5}
                      value={minVolumeM}
                      onChange={(e) => setMinVolumeM(Number(e.target.value) || 0)}
                      className="w-12 bg-slate-900 border border-slate-800 rounded px-1 py-0.5 text-emerald-300 font-bold"
                    />
                    <span className="text-slate-400">M</span>
                  </div>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase font-semibold">3. ATR %</div>
                  <div className="flex items-center gap-1 mt-1 font-mono">
                    <input
                      type="number"
                      step={0.5}
                      value={minAtrPct}
                      onChange={(e) => setMinAtrPct(Number(e.target.value) || 0)}
                      className="w-10 bg-slate-900 border border-slate-800 rounded px-1 py-0.5 text-amber-300 font-bold"
                    />
                    <span>–</span>
                    <input
                      type="number"
                      step={0.5}
                      value={maxAtrPct}
                      onChange={(e) => setMaxAtrPct(Number(e.target.value) || 5)}
                      className="w-10 bg-slate-900 border border-slate-800 rounded px-1 py-0.5 text-amber-300 font-bold"
                    />
                  </div>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase font-semibold">4. RSI (14)</div>
                  <div className="flex items-center gap-1 mt-1 font-mono">
                    <input
                      type="number"
                      value={minRsi}
                      onChange={(e) => setMinRsi(Number(e.target.value) || 0)}
                      className="w-10 bg-slate-900 border border-slate-800 rounded px-1 py-0.5 text-sky-300 font-bold"
                    />
                    <span>–</span>
                    <input
                      type="number"
                      value={maxRsi}
                      onChange={(e) => setMaxRsi(Number(e.target.value) || 85)}
                      className="w-10 bg-slate-900 border border-slate-800 rounded px-1 py-0.5 text-sky-300 font-bold"
                    />
                  </div>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase font-semibold">5. Trend Stack</div>
                  <div className="mt-1.5 text-[11px] font-bold text-cyan-300">21E • 10V • 36E • 50E</div>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase font-semibold">6. Supertrend</div>
                  <div className="mt-1.5 text-[11px] font-bold text-teal-300">LTP &gt; Daily ST</div>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase font-semibold">7. Min RVOL</div>
                  <div className="flex items-center gap-1 mt-1 font-mono">
                    <span className="text-slate-400">&gt;</span>
                    <input
                      type="number"
                      step={0.1}
                      value={minRvol}
                      onChange={(e) => setMinRvol(Number(e.target.value) || 0)}
                      className="w-12 bg-slate-900 border border-slate-800 rounded px-1 py-0.5 text-purple-300 font-bold"
                    />
                    <span className="text-slate-400">x</span>
                  </div>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase font-semibold">8. Rise %</div>
                  <div className="flex items-center gap-1 mt-1 font-mono">
                    <input
                      type="number"
                      step={0.5}
                      value={minChangePct}
                      onChange={(e) => setMinChangePct(Number(e.target.value) || 0)}
                      className="w-10 bg-slate-900 border border-slate-800 rounded px-1 py-0.5 text-emerald-300 font-bold"
                    />
                    <span>–</span>
                    <input
                      type="number"
                      step={0.5}
                      value={maxChangePct}
                      onChange={(e) => setMaxChangePct(Number(e.target.value) || 7)}
                      className="w-10 bg-slate-900 border border-slate-800 rounded px-1 py-0.5 text-emerald-300 font-bold"
                    />
                  </div>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                  <div className="text-[10px] text-slate-400 uppercase font-semibold">9. ORB Breakout</div>
                  <button
                    type="button"
                    onClick={() => setRequireOrbBreakout((v) => !v)}
                    className={`mt-1 px-2 py-0.5 rounded font-bold text-[11px] ${
                      requireOrbBreakout
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {requireOrbBreakout ? 'LTP > ORB High' : 'Optional'}
                  </button>
                </div>
              </div>

              {/* Search, Cap Tier & Sort Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search symbol or pattern..."
                      className="pl-8 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 w-52"
                    />
                  </div>

                  <select
                    value={capTierFilter}
                    onChange={(e) => setCapTierFilter(e.target.value)}
                    className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200"
                  >
                    <option value="ALL">All NSE 400 Tiers</option>
                    <option value="Nifty 100">Nifty 100 (Large Cap)</option>
                    <option value="Midcap 150">Nifty Midcap 150</option>
                    <option value="Smallcap 150">Nifty Smallcap 150</option>
                  </select>

                  <select
                    value={sectorFilter}
                    onChange={(e) => setSectorFilter(e.target.value)}
                    className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200"
                  >
                    <option value="ALL">All Sectors</option>
                    {uniqueSectors.map((sec) => (
                      <option key={sec} value={sec}>
                        {sec}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <label htmlFor="page1-sort-select" className="text-slate-400 font-medium">
                    Sort By:
                  </label>
                  <select
                    id="page1-sort-select"
                    value={sortBy}
                    onChange={(e) => handlePage1DropdownSort(e.target.value)}
                    className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs font-semibold text-slate-200 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="score">Rule Match Score &amp; Prob %</option>
                    <option value="changePct">Price Change %</option>
                    <option value="ltp">Stock Price (LTP)</option>
                    <option value="probability">Breakout Probability %</option>
                    <option value="buyPct">Buyers % Orders</option>
                    <option value="buyVolume">Cumulative Buy Volume</option>
                    <option value="volume">Total Volume (Shares)</option>
                    <option value="rvol">Relative Volume (RVOL)</option>
                    <option value="atrPct">ATR % Volatility</option>
                    <option value="rsi14">RSI (14)</option>
                    <option value="ema21DiffPct">21 EMA Spread %</option>
                    <option value="vwma10DiffPct">10D VWMA Spread %</option>
                    <option value="ema36DiffPct">36 EMA Spread %</option>
                    <option value="ema50DiffPct">50 EMA Spread %</option>
                    <option value="orbHigh">ORB High</option>
                    <option value="pdBreakout">PDH / PDL Breakout</option>
                    <option value="entryPrice">Swing Entry</option>
                    <option value="stopLoss">Stop Loss</option>
                    <option value="target1">Target 1</option>
                    <option value="pattern">Daily Chart Pattern</option>
                    <option value="symbol">Stock Symbol (A–Z)</option>
                  </select>

                  <button
                    type="button"
                    onClick={togglePage1SortDir}
                    title="Toggle ascending / descending sort order"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/40 text-indigo-300 font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                  >
                    {sortDir === 'desc' ? (
                      <>
                        <TrendingDown className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Desc (High → Low)</span>
                      </>
                    ) : (
                      <>
                        <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Asc (Low → High)</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Screen-reader live region for Page 1 sort updates */}
            <div role="status" className="sr-only">
              {sortStatusAnnouncement}
            </div>

            {/* SWING SCREENER RESULTS TABLE */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
              <div
                className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-indigo-400"
                role="region"
                aria-labelledby="page1-screener-caption"
                tabIndex={0}
              >
                <table className="w-full min-w-[1220px] text-left border-collapse">
                  <caption id="page1-screener-caption" className="sr-only">
                    NSE 400 Swing Screener Results
                  </caption>
                  <thead>
                    <tr className="bg-slate-950 border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                      {[
                        { label: 'Stock / Cap Tier', sortKey: 'symbol', ownedKeys: ['symbol', 'score'], align: 'left' },
                        { label: 'LTP / Chg %', sortKey: 'changePct', ownedKeys: ['changePct', 'ltp'], align: 'right' },
                        { label: 'Total Volume / RVOL', sortKey: 'volume', ownedKeys: ['volume', 'rvol'], align: 'right' },
                        { label: 'Buy / Sell Vol & % Orders', sortKey: 'buyPct', ownedKeys: ['buyPct', 'buyVolume'], align: 'right' },
                        { label: 'ATR %', sortKey: 'atrPct', ownedKeys: ['atrPct'], align: 'right' },
                        { label: 'RSI (14)', sortKey: 'rsi14', ownedKeys: ['rsi14'], align: 'right' },
                        { label: '21E / 10D VWMA / 36E / 50E / ST', sortKey: 'ema21DiffPct', ownedKeys: ['ema21DiffPct', 'vwma10DiffPct', 'ema36DiffPct', 'ema50DiffPct'], align: 'right' },
                        { label: 'ORB / PDH / PDL', sortKey: 'pdBreakout', ownedKeys: ['orbHigh', 'pdBreakout'], align: 'right' },
                        { label: 'Daily Chart Pattern', sortKey: 'pattern', ownedKeys: ['pattern'], align: 'left' },
                        { label: 'Swing Entry', sortKey: 'entryPrice', ownedKeys: ['entryPrice'], align: 'right', colorClass: 'text-sky-400' },
                        { label: 'Stop Loss', sortKey: 'stopLoss', ownedKeys: ['stopLoss'], align: 'right', colorClass: 'text-rose-400' },
                        { label: 'Targets (T1 / T2)', sortKey: 'target1', ownedKeys: ['target1'], align: 'right', colorClass: 'text-emerald-400' },
                        { label: 'Breakout Prob', sortKey: 'probability', ownedKeys: ['probability'], align: 'center' }
                      ].map((col) => {
                        const isActive = col.ownedKeys.includes(sortBy);
                        const justifyClass =
                          col.align === 'right'
                            ? 'justify-end text-right'
                            : col.align === 'center'
                            ? 'justify-center text-center'
                            : 'justify-start text-left';
                        return (
                          <th
                            key={col.sortKey}
                            scope="col"
                            aria-sort={isActive ? (sortDir === 'asc' ? 'ascending' : 'descending') : undefined}
                            className={`p-0 align-middle transition-colors ${
                              isActive ? 'bg-indigo-500/10' : ''
                            }`}
                          >
                            <button
                              type="button"
                              aria-description="Sortable"
                              onClick={() => handlePage1ColumnSort(col.sortKey, col.ownedKeys)}
                              className={`w-full min-h-[40px] py-3 px-3 inline-flex items-center gap-1 uppercase tracking-wider font-semibold cursor-pointer hover:bg-slate-900/90 hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-indigo-400 ${justifyClass} ${
                                isActive ? 'text-indigo-300' : col.colorClass || 'text-slate-400'
                              }`}
                            >
                              <span>{col.label}</span>
                              {isActive ? (
                                sortDir === 'asc' ? (
                                  <ArrowUp className="w-3.5 h-3.5 shrink-0 text-indigo-400" aria-hidden="true" />
                                ) : (
                                  <ArrowDown className="w-3.5 h-3.5 shrink-0 text-indigo-400" aria-hidden="true" />
                                )
                              ) : (
                                <ArrowUpDown className="w-3 h-3 shrink-0 opacity-40" aria-hidden="true" />
                              )}
                            </button>
                          </th>
                        );
                      })}
                      <th scope="col" className="py-3 px-3 text-center whitespace-nowrap">
                        Report &amp; TV Chart
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70 text-xs">
                    {filteredStocks.length === 0 ? (
                      <tr>
                        <td colSpan={14} className="py-10 text-center text-slate-400">
                          No stocks currently match all 9 strict thresholds. Click{' '}
                          <button
                            type="button"
                            onClick={() => setStrictAllRules(false)}
                            className="text-indigo-400 underline font-semibold"
                          >
                            All Live Stocks
                          </button>{' '}
                          to view all synced setups.
                        </td>
                      </tr>
                    ) : (
                      filteredStocks.map((stock) => (
                        <tr
                          key={stock.symbol}
                          onClick={() => {
                            setSelectedSymbol(stock.symbol);
                            setActiveTab('analyzer');
                          }}
                          className={`cursor-pointer transition-colors hover:bg-slate-800/60 ${
                            stock.isQualified ? 'bg-indigo-950/15' : ''
                          }`}
                        >
                          <td className="py-3 px-3">
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-white text-sm">{stock.symbol}</span>
                              <span
                                className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                                  stock.isQualified
                                    ? 'bg-emerald-500 text-slate-950'
                                    : stock.score >= 7
                                    ? 'bg-indigo-500/30 text-indigo-200'
                                    : 'bg-slate-800 text-slate-300'
                                }`}
                              >
                                {stock.score}/9
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-400">
                              {stock.capTier} • {stock.sector}
                            </div>
                          </td>

                          <td className="py-3 px-3 text-right font-mono">
                            <div className="font-bold text-white">₹{formatINR(stock.ltp)}</div>
                            <div
                              className={`text-[11px] font-semibold ${
                                stock.changePct >= 0 ? 'text-emerald-400' : 'text-rose-400'
                              }`}
                            >
                              {stock.changePct >= 0 ? '+' : ''}
                              {stock.changePct}%
                            </div>
                          </td>

                          {/* Total Volume / RVOL */}
                          <td className="py-3 px-3 text-right font-mono whitespace-nowrap">
                            <div className={stock.rules.r2_volume ? 'text-emerald-300 font-bold' : 'text-slate-200 font-semibold'}>
                              {formatShares(stock.volumeToday)}
                            </div>
                            <div className={`text-[11px] ${stock.rules.r7_rvol ? 'text-purple-300 font-semibold' : 'text-slate-500'}`}>
                              RVOL {stock.rvol}x ({Math.round(stock.rvol * 100)}%)
                            </div>
                          </td>

                          {/* Buy / Sell Volume till update time + % Buyers / Sellers */}
                          <td className="py-3 px-3 text-right font-mono whitespace-nowrap">
                            <div className="flex items-center justify-end gap-1.5 text-[11px]">
                              <span className="text-emerald-400 font-semibold">B: {formatShares(stock.buyVolume)}</span>
                              <span className="text-slate-600">|</span>
                              <span className="text-rose-400 font-semibold">S: {formatShares(stock.sellVolume)}</span>
                            </div>
                            <div className="w-32 ml-auto h-1.5 rounded-full bg-rose-500/40 overflow-hidden my-1">
                              <div
                                className="h-full bg-emerald-400"
                                style={{ width: `${stock.buyPct}%` }}
                              />
                            </div>
                            <div className="text-[10px] font-bold">
                              <span className="text-emerald-300">{stock.buyPct}% Buy</span>
                              <span className="text-slate-500"> / </span>
                              <span className="text-rose-300">{stock.sellPct}% Sell</span>
                            </div>
                          </td>

                          <td className="py-3 px-3 text-right font-mono">
                            <span
                              className={`px-2 py-0.5 rounded font-semibold ${
                                stock.rules.r3_atr
                                  ? 'bg-amber-500/15 text-amber-300'
                                  : 'bg-slate-800 text-slate-400'
                              }`}
                            >
                              {stock.atrPct}%
                            </span>
                          </td>

                          <td className="py-3 px-3 text-right font-mono">
                            <span
                              className={`px-2 py-0.5 rounded font-bold ${
                                stock.rules.r4_rsi
                                  ? 'bg-sky-500/15 text-sky-300'
                                  : 'bg-rose-500/15 text-rose-300'
                              }`}
                            >
                              {stock.rsi14}
                            </span>
                          </td>

                          {/* Stacked 21 EMA, 10D VWMA, 36 EMA, 50 EMA, and Supertrend */}
                          <td className="py-2.5 px-3 text-right font-mono whitespace-nowrap space-y-0.5">
                            <div className={`text-[11px] font-semibold ${stock.ltp > stock.ema21 ? 'text-sky-300' : 'text-rose-300'}`}>
                              21E: ₹{formatINR(stock.ema21)} ({stock.ema21DiffPct >= 0 ? '+' : ''}
                              {stock.ema21DiffPct}%)
                            </div>
                            <div className={`text-[11px] font-semibold ${stock.ltp > stock.vwma10 ? 'text-amber-300' : 'text-rose-300/90'}`}>
                              10V: ₹{formatINR(stock.vwma10)} ({stock.vwma10DiffPct >= 0 ? '+' : ''}
                              {stock.vwma10DiffPct}%)
                            </div>
                            <div className={`text-[11px] ${stock.rules.r5_ema36 ? 'text-emerald-400' : 'text-rose-400'}`}>
                              36E: ₹{formatINR(stock.ema36)} ({stock.ema36DiffPct >= 0 ? '+' : ''}
                              {stock.ema36DiffPct}%)
                            </div>
                            <div className={`text-[11px] font-semibold ${stock.ltp > stock.ema50 ? 'text-violet-300' : 'text-rose-400/90'}`}>
                              50E: ₹{formatINR(stock.ema50)} ({stock.ema50DiffPct >= 0 ? '+' : ''}
                              {stock.ema50DiffPct}%)
                            </div>
                            <div className={`text-[10px] ${stock.rules.r6_supertrend ? 'text-teal-300' : 'text-rose-400/80'}`}>
                              ST: ₹{formatINR(stock.supertrend)}
                            </div>
                          </td>

                          {/* ORB Breakout + PDH / PDL Breakout */}
                          <td className="py-2.5 px-3 text-right font-mono whitespace-nowrap space-y-0.5">
                            <div className={stock.ltp > stock.orbHigh ? 'text-amber-300 font-bold text-[11px]' : 'text-slate-400 text-[11px]'}>
                              ORB: ₹{formatINR(stock.orbHigh)}
                            </div>
                            <div className={`text-[10px] font-sans font-semibold ${stock.ltp > stock.orbHigh ? 'text-emerald-400' : 'text-slate-500'}`}>
                              {stock.ltp > stock.orbHigh ? 'ORB Breakout' : 'Below ORB'}
                            </div>
                            <div className="pt-0.5 border-t border-slate-800/80 text-[10px] text-slate-400">
                              PDH: ₹{formatINR(stock.pdh)} / PDL: ₹{formatINR(stock.pdl)}
                            </div>
                            <div>
                              <span
                                className={`inline-block px-1.5 py-0.2 rounded text-[10px] font-sans font-bold border ${
                                  stock.isPdhBreakout
                                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                                    : stock.isPdlBreakdown
                                    ? 'bg-rose-500/15 text-rose-300 border-rose-500/40'
                                    : 'bg-slate-800/80 text-slate-400 border-slate-700'
                                }`}
                              >
                                {stock.pdBreakoutStatus}
                              </span>
                            </div>
                          </td>

                          <td className="py-3 px-3">
                            <div className="font-semibold text-slate-200 text-[11px]">{stock.pattern}</div>
                            <div className="text-[10px] text-slate-400">{stock.analysis.timeHorizon}</div>
                          </td>

                          <td className="py-3 px-3 text-right font-mono font-bold text-sky-300">
                            ₹{formatINR(stock.analysis.entryPrice)}
                          </td>

                          <td className="py-3 px-3 text-right font-mono">
                            <div className="font-bold text-rose-400">₹{formatINR(stock.analysis.stopLoss)}</div>
                            <div className="text-[10px] text-rose-300/70">-{stock.analysis.riskPct}%</div>
                          </td>

                          <td className="py-3 px-3 text-right font-mono">
                            <div className="font-bold text-emerald-400">T1: ₹{formatINR(stock.analysis.target1)}</div>
                            <div className="text-[10px] text-emerald-300/80">
                              T2: ₹{formatINR(stock.analysis.target2)}
                            </div>
                          </td>

                          <td className="py-3 px-3 text-center">
                            <span className="px-2 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-mono font-bold text-xs">
                              {stock.analysis.breakoutProbability}%
                            </span>
                          </td>

                          <td className="py-3 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedSymbol(stock.symbol);
                                  setActiveTab('analyzer');
                                }}
                                className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold transition-colors"
                              >
                                Report
                              </button>
                              <a
                                href={stock.tvDailyUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                title={`Open ${stock.symbol} Daily Chart on TradingView`}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-bold transition-colors"
                              >
                                <span>TV</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* ========================================================================
            TAB 2: FULL DAILY CHART SWING TRADING ANALYSIS REPORT
           ======================================================================== */}
        {activeTab === 'analyzer' && activeStock && (
          <div className="space-y-5">
            {/* Stock Selector Strip */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Select Stock for Daily Chart Analysis:
                </label>
                <select
                  value={activeStock.symbol}
                  onChange={(e) => setSelectedSymbol(e.target.value)}
                  className="px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm font-bold text-white focus:outline-none focus:border-emerald-500"
                >
                  {!evaluatedStocks.some((s) => s.symbol === activeStock.symbol) && (
                    <option value={activeStock.symbol}>
                      {activeStock.symbol} — {activeStock.name} ({activeStock.score}/9 Rules • All-NSE)
                    </option>
                  )}
                  {evaluatedStocks.map((s) => (
                    <option key={s.symbol} value={s.symbol}>
                      {s.symbol} — {s.name} ({s.score}/9 Rules)
                    </option>
                  ))}
                </select>
                <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 text-xs font-semibold">
                  {activeStock.capTier} • {activeStock.sector}
                </span>
              </div>

              <a
                href={activeStock.tvDailyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs font-bold text-white transition-colors"
              >
                <span>Open {activeStock.symbol} Daily Chart on TradingView</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Top Actionable Trade Plan Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 font-mono">
              <div className="bg-slate-900 border border-sky-500/40 rounded-xl p-4">
                <div className="text-[11px] uppercase font-sans font-bold text-sky-400">Swing Entry Price</div>
                <div className="text-2xl font-extrabold text-white mt-1">₹{formatINR(activeStock.analysis.entryPrice)}</div>
                <div className="text-[11px] text-slate-400 font-sans mt-1">
                  {activeStock.analysis.isNearResistance
                    ? `Breakout trigger above ₹${formatINR(activeStock.analysis.resistance1)}`
                    : `Above 21E (₹${formatINR(activeStock.ema21)}) / 10V (₹${formatINR(activeStock.vwma10)})`}
                </div>
              </div>

              <div className="bg-slate-900 border border-rose-500/40 rounded-xl p-4">
                <div className="text-[11px] uppercase font-sans font-bold text-rose-400">Stop Loss Level</div>
                <div className="text-2xl font-extrabold text-rose-400 mt-1">₹{formatINR(activeStock.analysis.stopLoss)}</div>
                <div className="text-[11px] text-rose-300/80 font-sans mt-1">
                  Risk: ₹{formatINR(activeStock.analysis.riskPerShare)} (-{activeStock.analysis.riskPct}%)
                </div>
              </div>

              <div className="bg-slate-900 border border-emerald-500/40 rounded-xl p-4">
                <div className="text-[11px] uppercase font-sans font-bold text-emerald-400">Multiple Targets</div>
                <div className="text-sm font-extrabold text-emerald-400 mt-1">
                  T1: ₹{formatINR(activeStock.analysis.target1)} (+{activeStock.analysis.target1Pct}%)
                </div>
                <div className="text-xs font-bold text-emerald-300 mt-0.5">
                  T2: ₹{formatINR(activeStock.analysis.target2)} (+{activeStock.analysis.target2Pct}%)
                </div>
                <div className="text-xs font-bold text-teal-300 mt-0.5">
                  T3: ₹{formatINR(activeStock.analysis.target3)} (+{activeStock.analysis.target3Pct}%)
                </div>
              </div>

              <div className="bg-slate-900 border border-cyan-500/40 rounded-xl p-4">
                <div className="text-[11px] uppercase font-sans font-bold text-cyan-400">Buy / Sell Volume</div>
                <div className="text-sm font-extrabold text-white mt-1">
                  Tot: {formatShares(activeStock.volumeToday)}
                </div>
                <div className="text-[11px] text-emerald-400 mt-0.5">
                  Buy: {formatShares(activeStock.buyVolume)} ({activeStock.buyPct}%)
                </div>
                <div className="text-[11px] text-rose-400 mt-0.5">
                  Sell: {formatShares(activeStock.sellVolume)} ({activeStock.sellPct}%)
                </div>
              </div>

              <div className="bg-slate-900 border border-amber-500/40 rounded-xl p-4 font-sans">
                <div className="text-[11px] uppercase font-bold text-amber-400 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Time Horizon</span>
                </div>
                <div className="text-sm font-bold text-white mt-1.5">{activeStock.analysis.timeHorizon}</div>
                <div className="text-[11px] text-slate-400 mt-1">
                  Daily ATR: {activeStock.atrPct}% (₹{formatINR(activeStock.atrValue)})
                </div>
              </div>

              <div className="bg-slate-900 border border-indigo-500/40 rounded-xl p-4 font-sans">
                <div className="text-[11px] uppercase font-bold text-indigo-400">Breakout Prob.</div>
                <div className="flex items-baseline gap-2 mt-1 font-mono">
                  <span className="text-2xl font-extrabold text-emerald-400">
                    {activeStock.analysis.breakoutProbability}%
                  </span>
                  <span className="text-xs text-slate-400">Breakout</span>
                </div>
                <div className="w-full h-2 bg-rose-500/30 rounded-full overflow-hidden mt-2">
                  <div
                    className="h-full bg-emerald-500"
                    style={{ width: `${activeStock.analysis.breakoutProbability}%` }}
                  />
                </div>
                <div className="text-[10px] text-slate-400 mt-1">
                  Breakdown Risk: {activeStock.analysis.breakdownProbability}%
                </div>
              </div>
            </div>

            {/* Daily Chart + Key Support & Resistance Levels */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div>
                    <h3 className="text-sm font-bold text-white">
                      {activeStock.symbol} Daily Price Structure, 21 EMA, 10D VWMA, 36 EMA &amp; 50 EMA
                    </h3>
                    <p className="text-xs text-slate-400">
                      Pattern: <strong className="text-indigo-300">{activeStock.pattern}</strong> • 21E:{' '}
                      <strong className="text-sky-300">₹{formatINR(activeStock.ema21)}</strong> • 10D VWMA:{' '}
                      <strong className="text-amber-300">₹{formatINR(activeStock.vwma10)}</strong> • 36E:{' '}
                      <strong className="text-emerald-300">₹{formatINR(activeStock.ema36)}</strong> • 50E:{' '}
                      <strong className="text-violet-300">₹{formatINR(activeStock.ema50)}</strong> • PDH/PDL:{' '}
                      <strong className={activeStock.isPdhBreakout ? 'text-emerald-300' : activeStock.isPdlBreakdown ? 'text-rose-300' : 'text-slate-200'}>
                        ₹{formatINR(activeStock.pdh)} / ₹{formatINR(activeStock.pdl)} ({activeStock.pdBreakoutStatus})
                      </strong>
                    </p>
                  </div>
                </div>

                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={activeStock.dailyCandles}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="date" stroke="#64748b" fontSize={11} />
                      <YAxis domain={['auto', 'auto']} stroke="#64748b" fontSize={11} width={65} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', fontSize: '12px' }}
                      />
                      <ReferenceLine
                        y={activeStock.analysis.resistance1}
                        stroke="#10b981"
                        strokeDasharray="4 4"
                        label={{ value: `R1 ₹${activeStock.analysis.resistance1}`, fill: '#10b981', fontSize: 10 }}
                      />
                      <ReferenceLine
                        y={activeStock.analysis.support1}
                        stroke="#f43f5e"
                        strokeDasharray="4 4"
                        label={{ value: `S1 ₹${activeStock.analysis.support1}`, fill: '#f43f5e', fontSize: 10 }}
                      />
                      <Area
                        type="monotone"
                        dataKey="close"
                        stroke="#6366f1"
                        fill="#6366f122"
                        strokeWidth={2.5}
                        name="Daily Close"
                      />
                      <Line
                        type="monotone"
                        dataKey="ema21"
                        stroke="#38bdf8"
                        dot={false}
                        strokeWidth={2}
                        name="21 EMA"
                      />
                      <Line
                        type="monotone"
                        dataKey="vwma10"
                        stroke="#f59e0b"
                        dot={false}
                        strokeWidth={1.8}
                        name="10D VWMA"
                      />
                      <Line
                        type="monotone"
                        dataKey="ema36"
                        stroke="#34d399"
                        dot={false}
                        strokeWidth={1.8}
                        strokeDasharray="3 3"
                        name="36 EMA"
                      />
                      <Line
                        type="monotone"
                        dataKey="ema50"
                        stroke="#c084fc"
                        dot={false}
                        strokeWidth={1.8}
                        strokeDasharray="5 3"
                        name="50 EMA"
                      />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Support & Resistance Ladder + 9-Rule Verification */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-white mb-2.5 flex items-center gap-1.5">
                    <BarChart3 className="w-4 h-4 text-emerald-400" />
                    Key Support &amp; Resistance Levels
                  </h3>
                  <div className="space-y-2 font-mono text-xs">
                    <div className="p-2.5 rounded-lg bg-emerald-950/30 border border-emerald-500/30 flex justify-between">
                      <span className="text-emerald-300 font-sans font-semibold">Resistance 2 (Major Swing)</span>
                      <span className="font-bold text-white">₹{formatINR(activeStock.analysis.resistance2)}</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-emerald-950/20 border border-emerald-500/20 flex justify-between">
                      <span className="text-emerald-400 font-sans font-semibold">Resistance 1 (Immediate)</span>
                      <span className="font-bold text-white">₹{formatINR(activeStock.analysis.resistance1)}</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-indigo-500/20 border border-indigo-400/40 flex justify-between">
                      <span className="text-indigo-200 font-sans font-bold">Current Spot LTP</span>
                      <span className="font-extrabold text-white">₹{formatINR(activeStock.ltp)}</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-rose-950/20 border border-rose-500/20 flex justify-between">
                      <span className="text-rose-400 font-sans font-semibold">Support 1 (21E / 36E Shelf)</span>
                      <span className="font-bold text-white">₹{formatINR(activeStock.analysis.support1)}</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-rose-950/30 border border-rose-500/30 flex justify-between">
                      <span className="text-rose-300 font-sans font-semibold">Support 2 (Supertrend / Base)</span>
                      <span className="font-bold text-white">₹{formatINR(activeStock.analysis.support2)}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                    9-Parameter Screener Audit ({activeStock.score}/9)
                  </h4>
                  <div className="grid grid-cols-1 gap-1.5 text-[11px]">
                    {[
                      { label: `Price ₹${formatINR(activeStock.ltp)} in ₹${minPrice}–₹${maxPrice}`, ok: activeStock.rules.r1_price },
                      { label: `Volume ${formatShares(activeStock.volumeToday)} > ${minVolumeM}M`, ok: activeStock.rules.r2_volume },
                      { label: `ATR ${activeStock.atrPct}% in ${minAtrPct}–${maxAtrPct}%`, ok: activeStock.rules.r3_atr },
                      { label: `RSI(14) ${activeStock.rsi14} in ${minRsi}–${maxRsi}`, ok: activeStock.rules.r4_rsi },
                      { label: `21E ₹${formatINR(activeStock.ema21)} • 10V ₹${formatINR(activeStock.vwma10)} • 36E ₹${formatINR(activeStock.ema36)}`, ok: activeStock.rules.r5_ema36 },
                      { label: `LTP > Supertrend ₹${formatINR(activeStock.supertrend)}`, ok: activeStock.rules.r6_supertrend },
                      { label: `Rel Vol ${activeStock.rvol}x > ${minRvol}x`, ok: activeStock.rules.r7_rvol },
                      { label: `Price Rise ${activeStock.changePct >= 0 ? '+' : ''}${activeStock.changePct}% in +${minChangePct}% to +${maxChangePct}%`, ok: activeStock.rules.r8_change },
                      { label: `ORB Breakout: LTP > ₹${formatINR(activeStock.orbHigh)}`, ok: activeStock.rules.r9_orb }
                    ].map((item) => (
                      <div
                        key={item.label}
                        className={`px-2.5 py-1.5 rounded flex items-center justify-between ${
                          item.ok
                            ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20'
                            : 'bg-rose-500/10 text-rose-300 border border-rose-500/20'
                        }`}
                      >
                        <span>{item.label}</span>
                        {item.ok ? <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> : <ShieldAlert className="w-3.5 h-3.5 shrink-0" />}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Structured Swing Analysis Narrative */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
              <div>
                <h3 className="text-base font-bold text-white">
                  Full Daily Chart Swing Trading Analysis — {activeStock.name} ({activeStock.symbol})
                </h3>
                <p className="text-xs text-slate-300 mt-1.5 leading-relaxed bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <strong className="text-indigo-400">Current Trend &amp; Price Structure:</strong>{' '}
                  {activeStock.analysis.trendStructure}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Technical Reasons Behind the Trade (Volume, Buy/Sell Flow, Patterns &amp; Moving Averages)
                </h4>
                <ul className="space-y-2 text-xs text-slate-200">
                  {activeStock.analysis.reasons.map((reason, idx) => (
                    <li
                      key={idx}
                      className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800/80 flex items-start gap-2"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{reason}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-500/30 space-y-1.5">
                  <div className="flex items-center gap-2 text-sm font-bold text-emerald-400">
                    <TrendingUp className="w-4 h-4" />
                    <span>Bullish Scenario (Primary Bias — {activeStock.analysis.breakoutProbability}% Prob.)</span>
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed">{activeStock.analysis.bullishScenario}</p>
                </div>

                <div className="p-4 rounded-xl bg-rose-950/20 border border-rose-500/30 space-y-1.5">
                  <div className="flex items-center gap-2 text-sm font-bold text-rose-400">
                    <TrendingDown className="w-4 h-4" />
                    <span>Bearish Scenario (Invalidation Risk — {activeStock.analysis.breakdownProbability}% Prob.)</span>
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed">{activeStock.analysis.bearishScenario}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================
            TAB 3: SECTOR SWING MOMENTUM LEADERBOARD
           ======================================================================== */}
        {activeTab === 'sectors' && (
          <div className="space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-white">NSE 400 Sector Swing Performance Ranking (Descending)</h2>
                <p className="text-xs text-slate-400">
                  Synchronized live with the main screener — sectors ranked strongest to weakest with Buy/Sell volume balance
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-slate-400 font-medium">Sort Stocks By:</span>
                <select
                  value={sectorStockSortKey}
                  onChange={(e) => setSectorStockSortKey(e.target.value)}
                  className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs font-semibold text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  <option value="changePct">Price Change %</option>
                  <option value="buyPct">Buyers % Orders</option>
                  <option value="rvol">Volume Change (Rel Vol)</option>
                  <option value="volumeToday">Total Volume (Shares)</option>
                  <option value="probability">Breakout Probability %</option>
                  <option value="atrPct">ATR % Volatility</option>
                  <option value="rsi14">RSI (14)</option>
                  <option value="ltp">Stock Price (LTP)</option>
                  <option value="symbol">Symbol (A–Z)</option>
                </select>

                <button
                  type="button"
                  onClick={() => setSectorStockSortDir((d) => (d === 'desc' ? 'asc' : 'desc'))}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/40 text-indigo-300 font-bold transition-colors"
                >
                  {sectorStockSortDir === 'desc' ? (
                    <>
                      <TrendingDown className="w-3.5 h-3.5" />
                      <span>Descending (High → Low)</span>
                    </>
                  ) : (
                    <>
                      <TrendingUp className="w-3.5 h-3.5" />
                      <span>Ascending (Low → High)</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {sectorLeaderboard.map((sec, idx) => (
                <div key={sec.sector} className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                  <div className="bg-slate-950 border-b border-slate-800 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-xs font-extrabold font-mono">
                        #{idx + 1}
                      </span>
                      <div>
                        <h3 className="text-sm font-bold text-white flex items-center gap-2">
                          <span>{sec.sector}</span>
                          <span className={sec.avgChange >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                            {sec.avgChange >= 0 ? '+' : ''}
                            {sec.avgChange}%
                          </span>
                        </h3>
                        <p className="text-[11px] text-slate-400">
                          Avg Rel Vol: <strong className="text-purple-300">{sec.avgRvol}x</strong> •{' '}
                          Buyers: <strong className="text-emerald-300">{sec.sectorBuyPct}%</strong> •{' '}
                          {sec.swingReady} Strict Swing Setups
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                    {sec.stocks.map((st) => (
                      <div
                        key={st.symbol}
                        onClick={() => {
                          setSelectedSymbol(st.symbol);
                          setActiveTab('analyzer');
                        }}
                        className={`p-3 rounded-xl border cursor-pointer transition-all hover:scale-[1.01] ${
                          st.isQualified
                            ? 'bg-emerald-950/20 border-emerald-500/40'
                            : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-bold text-white text-sm">{st.symbol}</span>
                          <div className="flex items-center gap-1">
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 font-mono font-bold">
                              {st.analysis.breakoutProbability}%
                            </span>
                            <a
                              href={st.tvDailyUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              title={`Open ${st.symbol} Daily Chart on TradingView`}
                              className="inline-flex items-center gap-0.5 text-[10px] px-1.5 py-0.5 rounded bg-sky-600 hover:bg-sky-500 text-white font-bold"
                            >
                              <span>TV</span>
                              <ArrowUpRight className="w-3 h-3" />
                            </a>
                          </div>
                        </div>
                        <div className="mt-1.5 flex items-baseline justify-between font-mono text-xs">
                          <span className="text-slate-300">₹{formatINR(st.ltp)}</span>
                          <span className={st.changePct >= 0 ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                            {st.changePct >= 0 ? '+' : ''}
                            {st.changePct}%
                          </span>
                        </div>
                        <div className="mt-1.5 text-[10px] font-mono text-slate-400 flex items-center justify-between">
                          <span>Vol {formatShares(st.volumeToday)}</span>
                          <span className="text-emerald-300 font-semibold">{st.buyPct}% Buy</span>
                        </div>
                        <div className="mt-2 pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                          <span>RVOL: <strong className="text-purple-300">{st.rvol}x</strong></span>
                          <span>ATR: <strong className="text-amber-300">{st.atrPct}%</strong></span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================================
            TAB 4: TOP 20 MTF GAINERS — HIGH-PROBABILITY TREND CONTINUATION
           ======================================================================== */}
        {activeTab === 'mtf_gainers' && (
          <div className="space-y-4">
            {/* Header & KPI Summary Strip */}
            <div className="bg-slate-900 border border-cyan-500/30 rounded-xl p-4 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/40 mb-1.5">
                    <Zap className="w-3 h-3" />
                    MTF TREND CONTINUATION ENGINE • SYNCHRONIZED LIVE WITH MAIN BOARD
                  </div>
                  <h2 className="text-base sm:text-lg font-bold text-white">
                    Top 20 Gainers — High-Probability MTF Rising Trend Continuation
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Ranked by 6-pillar confluence across <strong className="text-slate-200">EMAs (21E / 10D VWMA / 36E / Weekly MTF)</strong>,{' '}
                    <strong className="text-sky-300">RSI (14)</strong>,{' '}
                    <strong className="text-indigo-300">MACD (12,26,9)</strong>,{' '}
                    <strong className="text-purple-300">Stochastic (14,3) &amp; StochRSI</strong>,{' '}
                    <strong className="text-emerald-300">Money Flow (MFI 14 / CMF 20 / Buy %)</strong> &amp; Volume Expansion.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* MTF Leverage Selector */}
                  <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 rounded-lg p-1 text-xs">
                    <span className="text-[10px] uppercase font-bold text-slate-400 px-1.5">MTF Leverage:</span>
                    {[1, 2, 3, 4].map((lev) => (
                      <button
                        key={lev}
                        type="button"
                        onClick={() => setMtfLeverage(lev)}
                        className={`px-2 py-1 rounded font-mono text-[11px] font-bold transition-colors ${
                          mtfLeverage === lev
                            ? 'bg-cyan-500 text-slate-950'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {lev}x
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleExportMtfCsv}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200"
                  >
                    <Download className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Export Top 20 CSV</span>
                  </button>
                </div>
              </div>

              {/* 5 Summary KPI Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                <div className="p-3 rounded-lg bg-slate-950 border border-emerald-500/30">
                  <div className="text-[10px] uppercase tracking-wider text-emerald-400 font-semibold">
                    Top {mtfSummary.count} Avg Gain
                  </div>
                  <div className="text-xl font-extrabold font-mono text-emerald-300 mt-1">
                    {mtfSummary.avgGain >= 0 ? '+' : ''}
                    {mtfSummary.avgGain}%
                  </div>
                  <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                    1W Avg: {mtfSummary.avgRet1w >= 0 ? '+' : ''}
                    {mtfSummary.avgRet1w}%
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-slate-950 border border-cyan-500/30">
                  <div className="text-[10px] uppercase tracking-wider text-cyan-400 font-semibold">
                    Avg Continuation Prob.
                  </div>
                  <div className="text-xl font-extrabold font-mono text-cyan-300 mt-1">
                    {mtfSummary.avgProb}%
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {mtfSummary.strongCount} Strong (≥5/6) • {mtfSummary.fullConfluence} Full 6/6
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-slate-950 border border-indigo-500/30">
                  <div className="text-[10px] uppercase tracking-wider text-indigo-400 font-semibold">
                    Avg Money Flow — MFI(14)
                  </div>
                  <div className="text-xl font-extrabold font-mono text-white mt-1">
                    {mtfSummary.avgMfi}
                  </div>
                  <div className="text-[11px] text-emerald-300/90 font-mono mt-0.5">
                    Avg Buyers Flow: {mtfSummary.avgBuyPct}%
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-slate-950 border border-amber-500/30">
                  <div className="text-[10px] uppercase tracking-wider text-amber-400 font-semibold">
                    MTF Buying Power ({mtfLeverage}x)
                  </div>
                  <div className="text-xl font-extrabold font-mono text-amber-300 mt-1">
                    ₹{formatINR(100000 * mtfLeverage, 0).replace(/\.00$/, '')}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Per ₹1,00,000 margin • T1 RoM scaled {mtfLeverage}x
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
                  <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                    Live Data Timestamp
                  </div>
                  <div className="text-xs font-bold font-mono text-white mt-1.5 leading-snug">
                    {liveOverlayStamp || githubMeta?.fetchedAt || `${feedInfo.lastUpdated || istClock} IST`}
                  </div>
                  <div className="text-[10px] text-emerald-400 mt-1">
                    Synced #{syncCount} • {evaluatedStocks.length} NSE Stocks Scanned
                  </div>
                </div>
              </div>

              {/* Filters & Sort Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMtfGainersOnly((v) => !v)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                      mtfGainersOnly
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                        : 'bg-slate-950 text-slate-400 border-slate-800'
                    }`}
                  >
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>{mtfGainersOnly ? 'Gainers Only (>0%)' : 'All Trend Leaders'}</span>
                  </button>

                  <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg p-0.5 text-xs">
                    {[
                      { val: 0, label: 'All Top 20' },
                      { val: 4, label: '4/6+ MTF' },
                      { val: 5, label: '5/6+ Strong' },
                      { val: 6, label: '6/6 Perfect' }
                    ].map((opt) => (
                      <button
                        key={opt.val}
                        type="button"
                        onClick={() => setMtfMinScore(opt.val)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                          mtfMinScore === opt.val
                            ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={mtfSearch}
                      onChange={(e) => setMtfSearch(e.target.value)}
                      placeholder="Filter symbol / sector..."
                      className="pl-8 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500 w-44"
                    />
                  </div>

                  <select
                    value={mtfSectorFilter}
                    onChange={(e) => setMtfSectorFilter(e.target.value)}
                    className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200"
                  >
                    <option value="ALL">All Sectors</option>
                    {uniqueSectors.map((sec) => (
                      <option key={sec} value={sec}>
                        {sec}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <span className="text-slate-400">Sort Top 20 By:</span>
                  <select
                    value={mtfSortBy}
                    onChange={(e) => setMtfSortBy(e.target.value)}
                    className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200"
                  >
                    <option value="rankScore">Composite MTF Rank</option>
                    <option value="continuationProb">Continuation Probability %</option>
                    <option value="changePct">1D Gain % (High → Low)</option>
                    <option value="mtfScore">MTF Pillar Score (6/6)</option>
                    <option value="mfi14">Money Flow Index MFI(14)</option>
                    <option value="rsi14">RSI (14)</option>
                    <option value="macdHist">MACD Histogram</option>
                    <option value="buyPct">Buyers % Flow</option>
                  </select>
                </div>
              </div>
            </div>

            {/* TOP 20 MTF GAINERS TABLE */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-950 border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                      <th className="py-3 px-3"># / Stock &amp; MTF Fit</th>
                      <th className="py-3 px-3 text-right">LTP / 1D &amp; 1W Gain</th>
                      <th className="py-3 px-3 text-right">MTF EMAs (21E / 10V / 36E / Wk)</th>
                      <th className="py-3 px-3 text-right">RSI (14)</th>
                      <th className="py-3 px-3 text-right">MACD (12,26,9)</th>
                      <th className="py-3 px-3 text-right">Stochastic (%K / %D)</th>
                      <th className="py-3 px-3 text-right">Money Flow (MFI / CMF / Buy%)</th>
                      <th className="py-3 px-3 text-right">MTF Plan ({mtfLeverage}x RoM)</th>
                      <th className="py-3 px-3 text-center">Continuation Prob</th>
                      <th className="py-3 px-3 text-center">Report &amp; TV</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70 text-xs">
                    {top20MtfGainers.length === 0 ? (
                      <tr>
                        <td colSpan={10} className="py-10 text-center text-slate-400">
                          No stocks match the selected MTF filter thresholds.{' '}
                          <button
                            type="button"
                            onClick={() => {
                              setMtfMinScore(0);
                              setMtfSectorFilter('ALL');
                              setMtfSearch('');
                              setMtfGainersOnly(false);
                            }}
                            className="text-cyan-400 underline font-semibold"
                          >
                            Reset MTF Filters
                          </button>
                        </td>
                      </tr>
                    ) : (
                      top20MtfGainers.map((stock, idx) => {
                        const { mtf } = stock;
                        const romT1Pct = (stock.analysis.target1Pct * mtfLeverage).toFixed(1);
                        const pillarBadges = [
                          { key: 'EMA', ok: mtf.pillars.emaOk },
                          { key: 'RSI', ok: mtf.pillars.rsiOk },
                          { key: 'MACD', ok: mtf.pillars.macdOk },
                          { key: 'STOCH', ok: mtf.pillars.stochOk },
                          { key: 'MFI', ok: mtf.pillars.moneyFlowOk },
                          { key: 'VOL', ok: mtf.pillars.gainerVolOk }
                        ];

                        return (
                          <tr
                            key={stock.symbol}
                            onClick={() => {
                              setSelectedSymbol(stock.symbol);
                              setActiveTab('analyzer');
                            }}
                            className={`cursor-pointer transition-colors hover:bg-slate-800/60 ${
                              mtf.score >= 5 ? 'bg-cyan-950/15' : ''
                            }`}
                          >
                            {/* Rank + Symbol + 6-Pillar Audit Pills */}
                            <td className="py-3 px-3 whitespace-nowrap">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`w-6 h-6 rounded-lg font-mono text-[11px] font-extrabold flex items-center justify-center shrink-0 ${
                                    idx < 3
                                      ? 'bg-cyan-500 text-slate-950'
                                      : idx < 10
                                      ? 'bg-indigo-500/25 text-indigo-200 border border-indigo-500/40'
                                      : 'bg-slate-800 text-slate-300'
                                  }`}
                                >
                                  {idx + 1}
                                </span>
                                <div>
                                  <div className="flex items-center gap-1.5">
                                    <span className="font-bold text-white text-sm">{stock.symbol}</span>
                                    <span
                                      className={`px-1.5 py-0.2 rounded text-[10px] font-mono font-bold ${
                                        mtf.score === 6
                                          ? 'bg-emerald-500 text-slate-950'
                                          : mtf.score === 5
                                          ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-500/40'
                                          : 'bg-slate-800 text-slate-300'
                                      }`}
                                    >
                                      {mtf.score}/6
                                    </span>
                                  </div>
                                  <div className="text-[10px] text-slate-400">
                                    {stock.capTier} • {stock.sector}
                                  </div>
                                  <div className="flex items-center gap-1 mt-1">
                                    {pillarBadges.map((p) => (
                                      <span
                                        key={p.key}
                                        className={`px-1 py-0.2 rounded text-[9px] font-mono font-bold ${
                                          p.ok
                                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                            : 'bg-slate-800/80 text-slate-500'
                                        }`}
                                      >
                                        {p.key}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            </td>

                            {/* LTP / 1D & 1W Gain % */}
                            <td className="py-3 px-3 text-right font-mono whitespace-nowrap">
                              <div className="font-bold text-white">₹{formatINR(stock.ltp)}</div>
                              <div
                                className={`text-[11px] font-bold ${
                                  stock.changePct >= 0 ? 'text-emerald-400' : 'text-rose-400'
                                }`}
                              >
                                1D: {stock.changePct >= 0 ? '+' : ''}
                                {stock.changePct}%
                              </div>
                              <div
                                className={`text-[10px] ${
                                  (stock.ret1w || 0) >= 0 ? 'text-cyan-300' : 'text-rose-300/80'
                                }`}
                              >
                                1W: {(stock.ret1w || 0) >= 0 ? '+' : ''}
                                {stock.ret1w || 0}%
                              </div>
                            </td>

                            {/* MTF EMAs (Daily 21E / 10V / 36E + Weekly MTF) */}
                            <td className="py-2.5 px-3 text-right font-mono whitespace-nowrap space-y-0.5">
                              <div className={`text-[11px] font-semibold ${stock.ltp > stock.ema21 ? 'text-sky-300' : 'text-rose-300'}`}>
                                21E: ₹{formatINR(stock.ema21)} ({stock.ema21DiffPct >= 0 ? '+' : ''}
                                {stock.ema21DiffPct}%)
                              </div>
                              <div className={`text-[11px] ${stock.ltp > stock.vwma10 ? 'text-amber-300' : 'text-rose-300/80'}`}>
                                10V: ₹{formatINR(stock.vwma10)} • 36E: ₹{formatINR(stock.ema36)}
                              </div>
                              <div>
                                <span
                                  className={`inline-block px-1.5 py-0.2 rounded text-[9px] font-bold ${
                                    stock.weeklyBullish
                                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                      : 'bg-slate-800 text-slate-400'
                                  }`}
                                >
                                  {stock.weeklyBullish ? 'D+W MTF BULL' : 'DAILY ONLY'} • W5E ₹{formatINR(stock.weeklyEma5, 0).replace(/\.00$/, '')}
                                </span>
                              </div>
                            </td>

                            {/* RSI (14) */}
                            <td className="py-3 px-3 text-right font-mono whitespace-nowrap">
                              <span
                                className={`px-2 py-0.5 rounded font-bold ${
                                  mtf.pillars.rsiOk
                                    ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                                    : stock.rsi14 > 80
                                    ? 'bg-amber-500/20 text-amber-300'
                                    : 'bg-slate-800 text-slate-400'
                                }`}
                              >
                                {stock.rsi14}
                              </span>
                              <div className="text-[10px] text-slate-400 mt-1 font-sans">
                                {stock.rsi14 >= 60 && stock.rsi14 <= 80
                                  ? 'Strong Trend'
                                  : stock.rsi14 > 80
                                  ? 'Overbought'
                                  : stock.rsi14 >= 52
                                  ? 'Bullish Zone'
                                  : 'Neutral'}
                              </div>
                            </td>

                            {/* MACD (12, 26, 9) */}
                            <td className="py-3 px-3 text-right font-mono whitespace-nowrap">
                              <div className={mtf.pillars.macdOk ? 'text-emerald-300 font-bold' : 'text-rose-300'}>
                                {stock.macd >= 0 ? '+' : ''}
                                {stock.macd}
                              </div>
                              <div className="text-[10px] text-slate-400">
                                Sig {stock.macdSignal >= 0 ? '+' : ''}
                                {stock.macdSignal}
                              </div>
                              <div
                                className={`text-[10px] font-bold ${
                                  stock.macdHist >= 0 ? 'text-emerald-400' : 'text-rose-400'
                                }`}
                              >
                                Hist {stock.macdHist >= 0 ? '+' : ''}
                                {stock.macdHist} ({mtf.pillars.macdOk ? 'Bull' : 'Bear'})
                              </div>
                            </td>

                            {/* Stochastic (14,3) & StochRSI */}
                            <td className="py-3 px-3 text-right font-mono whitespace-nowrap">
                              <div className={mtf.pillars.stochOk ? 'text-purple-300 font-bold' : 'text-slate-400'}>
                                %K {stock.stochK} / %D {stock.stochD}
                              </div>
                              <div className="text-[10px] text-slate-400">
                                SRSI {stock.stochRsiK} / {stock.stochRsiD}
                              </div>
                              <div
                                className={`text-[10px] font-sans font-semibold ${
                                  mtf.pillars.stochOk ? 'text-emerald-400' : 'text-slate-500'
                                }`}
                              >
                                {mtf.pillars.stochOk ? 'Bullish Cross' : 'Neutral / Weak'}
                              </div>
                            </td>

                            {/* Money Flow (MFI 14, CMF 20, Buy %) */}
                            <td className="py-3 px-3 text-right font-mono whitespace-nowrap">
                              <div className={stock.mfi14 >= 55 ? 'text-emerald-300 font-bold' : 'text-slate-300'}>
                                MFI(14): {stock.mfi14}
                              </div>
                              <div className={`text-[10px] ${stock.cmf20 >= 0 ? 'text-cyan-300' : 'text-rose-400'}`}>
                                CMF(20): {stock.cmf20 >= 0 ? '+' : ''}
                                {stock.cmf20.toFixed(2)}
                              </div>
                              <div className="text-[10px] text-emerald-400/90 font-semibold">
                                {stock.buyPct}% Buy • {stock.rvol}x RVOL
                              </div>
                            </td>

                            {/* MTF Entry / SL / T1 & Leverage Return on Margin */}
                            <td className="py-2.5 px-3 text-right font-mono whitespace-nowrap">
                              <div className="text-sky-300 font-bold text-[11px]">
                                E: ₹{formatINR(stock.analysis.entryPrice)}
                              </div>
                              <div className="text-rose-400 text-[10px]">
                                SL: ₹{formatINR(stock.analysis.stopLoss)} (-{stock.analysis.riskPct}%)
                              </div>
                              <div className="text-emerald-400 text-[10px] font-bold">
                                T1: ₹{formatINR(stock.analysis.target1)} (+{romT1Pct}% @{mtfLeverage}x)
                              </div>
                            </td>

                            {/* Continuation Probability % */}
                            <td className="py-3 px-3 text-center whitespace-nowrap">
                              <div
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-mono font-extrabold text-xs border ${
                                  mtf.continuationProb >= 80
                                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                                    : mtf.continuationProb >= 68
                                    ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/35'
                                    : 'bg-slate-800 text-slate-300 border-slate-700'
                                }`}
                              >
                                <Target className="w-3 h-3" />
                                <span>{mtf.continuationProb}%</span>
                              </div>
                              <div
                                className={`text-[9px] font-bold mt-1 tracking-wide ${
                                  mtf.rating === 'STRONG CONTINUATION'
                                    ? 'text-emerald-400'
                                    : mtf.rating === 'HIGH PROBABILITY'
                                    ? 'text-cyan-300'
                                    : 'text-slate-400'
                                }`}
                              >
                                {mtf.rating}
                              </div>
                            </td>

                            {/* Report & TradingView */}
                            <td className="py-3 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedSymbol(stock.symbol);
                                    setActiveTab('analyzer');
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold transition-colors"
                                >
                                  Report
                                </button>
                                <a
                                  href={stock.tvDailyUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title={`Open ${stock.symbol} Daily Chart on TradingView`}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-bold transition-colors"
                                >
                                  <span>TV</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================
            TAB 5: ALL-NSE SEGMENT SCREENER (₹100–₹2000 FULFILLING ALL PAGE 1 RULES)
           ======================================================================== */}
        {activeTab === 'all_nse' && (
          <div className="space-y-5">
            {/* Header, Parameter Strip & KPI Summary */}
            <div className="bg-slate-900 border border-fuchsia-500/35 rounded-xl p-4 space-y-4 shadow-xl">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-bold text-white flex items-center gap-2">
                      <Globe className="w-4 h-4 text-fuchsia-400" />
                      All-NSE Segment Screener (₹{minPrice}–₹{maxPrice} • All 9 Page 1 Parameters)
                    </h2>
                    <span className="px-2 py-0.5 rounded-full bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/40 text-[10px] font-bold uppercase tracking-wider">
                      Any NSE Segment • Large / Mid / Small / Micro Cap
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Scans the entire NSE equity market live (beyond Nifty 400) for stocks priced ₹{minPrice}–₹{maxPrice} that fulfill all 9 Page 1 swing criteria simultaneously — refreshed automatically on open, timer, and Force Update.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex rounded-lg bg-slate-950 border border-slate-800 p-0.5 text-xs">
                    {[
                      { id: 'strict', label: `Strict 9/9 (${allNseStrictCount})` },
                      { id: 'near', label: `8/9+ (${allNseNearCount})` },
                      { id: 'all', label: `All Scanned (${allNseEvaluated.length})` }
                    ].map((mode) => (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => setAllNseRuleMode(mode.id)}
                        className={`px-2.5 py-1 rounded-md font-bold transition-colors ${
                          allNseRuleMode === mode.id
                            ? 'bg-fuchsia-500 text-slate-950'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {mode.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleExportAllNseCsv}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200"
                  >
                    <Download className="w-3.5 h-3.5 text-fuchsia-400" />
                    <span>Export All-NSE CSV</span>
                  </button>
                </div>
              </div>

              {/* Active Synchronized Page 1 Criteria Banner */}
              <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono bg-slate-950/80 border border-slate-800 rounded-lg px-3 py-2 text-slate-300">
                <span className="font-sans font-bold text-fuchsia-300 uppercase tracking-wider mr-1">
                  Active Page 1 Rules:
                </span>
                <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800">₹{minPrice}–₹{maxPrice}</span>
                <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800">Vol &gt; {minVolumeM}M</span>
                <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800">ATR {minAtrPct}–{maxAtrPct}%</span>
                <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800">RSI {minRsi}–{maxRsi}</span>
                <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800">LTP &gt; 36 EMA</span>
                <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800">LTP &gt; Daily ST</span>
                <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800">RVOL &gt; {minRvol}x</span>
                <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800">Rise +{minChangePct}% to +{maxChangePct}%</span>
                <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800">
                  {requireOrbBreakout ? 'LTP > ORB High' : 'ORB Optional'}
                </span>
              </div>

              {/* 4 KPI Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="p-3 rounded-lg bg-fuchsia-950/20 border border-fuchsia-500/35">
                  <div className="text-[10px] uppercase tracking-wider text-fuchsia-300 font-semibold">
                    Matching Stocks ({allNseRuleMode === 'strict' ? 'Strict 9/9' : allNseRuleMode === 'near' ? '8/9+' : 'All Scanned'})
                  </div>
                  <div className="text-2xl font-extrabold font-mono text-white mt-1">
                    {allNseSummary.count}
                  </div>
                  <div className="text-[11px] text-slate-300 mt-0.5 font-mono">
                    L:{allNseSummary.segCounts['Large Cap']} • M:{allNseSummary.segCounts['Mid Cap']} • S:{allNseSummary.segCounts['Small Cap']} • µ:{allNseSummary.segCounts['Micro / SME']}
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
                  <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                    All-NSE Pool Scanned
                  </div>
                  <div className="text-2xl font-extrabold font-mono text-sky-300 mt-1">
                    {allNseTotalScanned || allNseEvaluated.length}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    NSE equities ₹{minPrice}–₹{maxPrice} &amp; Vol &gt; {minVolumeM}M
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-emerald-950/20 border border-emerald-500/30">
                  <div className="text-[10px] uppercase tracking-wider text-emerald-400 font-semibold">
                    PDH Breakouts &amp; Buy Flow
                  </div>
                  <div className="text-xl font-extrabold font-mono text-emerald-300 mt-1">
                    {allNseSummary.pdhCount} PDH BO • {allNseSummary.buyersPct}% Buy
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Total Vol: {formatShares(allNseSummary.totalVol)} • {allNseSummary.sellersPct}% Sell
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
                  <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                    All-NSE Live Scan Timestamp
                  </div>
                  <div className="text-xs font-bold font-mono text-white mt-1.5 leading-snug">
                    {allNseStamp || liveOverlayStamp || `${feedInfo.lastUpdated || istClock} IST`}
                  </div>
                  <div className="text-[10px] text-emerald-400 mt-1">
                    {allNseScanning ? 'Scanning all NSE segments...' : `Synced #${syncCount} • Live NSE Scanner`}
                  </div>
                </div>
              </div>

              {/* Filters & Full Sorter Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={allNseSearch}
                      onChange={(e) => setAllNseSearch(e.target.value)}
                      placeholder="Search any NSE symbol..."
                      className="pl-8 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-fuchsia-500 w-48"
                    />
                  </div>

                  <select
                    value={allNseSegmentFilter}
                    onChange={(e) => setAllNseSegmentFilter(e.target.value)}
                    className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200"
                  >
                    <option value="ALL">All NSE Segments</option>
                    <option value="Large Cap">Large Cap (&ge;₹20,000 Cr)</option>
                    <option value="Mid Cap">Mid Cap (₹5,000–20,000 Cr)</option>
                    <option value="Small Cap">Small Cap (₹1,000–5,000 Cr)</option>
                    <option value="Micro / SME">Micro / SME (&lt;₹1,000 Cr)</option>
                  </select>

                  <select
                    value={allNseSectorFilter}
                    onChange={(e) => setAllNseSectorFilter(e.target.value)}
                    className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200"
                  >
                    <option value="ALL">All Sectors</option>
                    {allNseUniqueSectors.map((sec) => (
                      <option key={sec} value={sec}>
                        {sec}
                      </option>
                    ))}
                  </select>

                  <select
                    value={allNsePdFilter}
                    onChange={(e) => setAllNsePdFilter(e.target.value)}
                    className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200"
                  >
                    <option value="ALL">All PDH / PDL States</option>
                    <option value="PDH">PDH Breakout Only</option>
                    <option value="PDL">PDL Breakdown Only</option>
                  </select>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <label htmlFor="page5-sort-select" className="text-slate-400 font-medium">
                    Sort By:
                  </label>
                  <select
                    id="page5-sort-select"
                    value={allNseSortBy}
                    onChange={(e) => handleAllNseDropdownSort(e.target.value)}
                    className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs font-semibold text-slate-200 focus:outline-none focus:border-fuchsia-500"
                  >
                    <option value="score">Rule Match Score &amp; Prob %</option>
                    <option value="changePct">Price Change %</option>
                    <option value="ltp">Stock Price (LTP)</option>
                    <option value="probability">Breakout Probability %</option>
                    <option value="buyPct">Buyers % Orders</option>
                    <option value="buyVolume">Cumulative Buy Volume</option>
                    <option value="volume">Total Volume (Shares)</option>
                    <option value="rvol">Relative Volume (RVOL)</option>
                    <option value="atrPct">ATR % Volatility</option>
                    <option value="rsi14">RSI (14)</option>
                    <option value="ema21DiffPct">21 EMA Spread %</option>
                    <option value="vwma10DiffPct">10D VWMA Spread %</option>
                    <option value="ema36DiffPct">36 EMA Spread %</option>
                    <option value="ema50DiffPct">50 EMA Spread %</option>
                    <option value="orbHigh">ORB High</option>
                    <option value="pdBreakout">PDH / PDL Breakout</option>
                    <option value="entryPrice">Swing Entry</option>
                    <option value="stopLoss">Stop Loss</option>
                    <option value="target1">Target 1</option>
                    <option value="pattern">Daily Chart Pattern</option>
                    <option value="symbol">Stock Symbol (A–Z)</option>
                  </select>

                  <button
                    type="button"
                    onClick={toggleAllNseSortDir}
                    title="Toggle ascending / descending sort order"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-fuchsia-500/20 hover:bg-fuchsia-500/30 border border-fuchsia-500/40 text-fuchsia-300 font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fuchsia-400"
                  >
                    {allNseSortDir === 'desc' ? (
                      <>
                        <TrendingDown className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Desc (High → Low)</span>
                      </>
                    ) : (
                      <>
                        <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Asc (Low → High)</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div role="status" className="sr-only">
              {allNseSortAnnouncement}
            </div>

            {/* ALL-NSE SEGMENT RESULTS TABLE */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
              <div
                className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-fuchsia-400"
                role="region"
                aria-labelledby="page5-allnse-caption"
                tabIndex={0}
              >
                <table className="w-full min-w-[1220px] text-left border-collapse">
                  <caption id="page5-allnse-caption" className="sr-only">
                    All-NSE Segment ₹100 to ₹2000 Screener Results Fulfilling Page 1 Parameters
                  </caption>
                  <thead>
                    <tr className="bg-slate-950 border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                      {[
                        { label: 'Stock / NSE Segment', sortKey: 'symbol', ownedKeys: ['symbol', 'score'], align: 'left' },
                        { label: 'LTP / Chg %', sortKey: 'changePct', ownedKeys: ['changePct', 'ltp'], align: 'right' },
                        { label: 'Total Volume / RVOL', sortKey: 'volume', ownedKeys: ['volume', 'rvol'], align: 'right' },
                        { label: 'Buy / Sell Vol & % Orders', sortKey: 'buyPct', ownedKeys: ['buyPct', 'buyVolume'], align: 'right' },
                        { label: 'ATR %', sortKey: 'atrPct', ownedKeys: ['atrPct'], align: 'right' },
                        { label: 'RSI (14)', sortKey: 'rsi14', ownedKeys: ['rsi14'], align: 'right' },
                        { label: '21E / 10D VWMA / 36E / 50E / ST', sortKey: 'ema21DiffPct', ownedKeys: ['ema21DiffPct', 'vwma10DiffPct', 'ema36DiffPct', 'ema50DiffPct'], align: 'right' },
                        { label: 'ORB / PDH / PDL', sortKey: 'pdBreakout', ownedKeys: ['orbHigh', 'pdBreakout'], align: 'right' },
                        { label: 'Daily Chart Pattern', sortKey: 'pattern', ownedKeys: ['pattern'], align: 'left' },
                        { label: 'Swing Entry', sortKey: 'entryPrice', ownedKeys: ['entryPrice'], align: 'right', colorClass: 'text-sky-400' },
                        { label: 'Stop Loss', sortKey: 'stopLoss', ownedKeys: ['stopLoss'], align: 'right', colorClass: 'text-rose-400' },
                        { label: 'Targets (T1 / T2)', sortKey: 'target1', ownedKeys: ['target1'], align: 'right', colorClass: 'text-emerald-400' },
                        { label: 'Breakout Prob', sortKey: 'probability', ownedKeys: ['probability'], align: 'center' }
                      ].map((col) => {
                        const isActive = col.ownedKeys.includes(allNseSortBy);
                        const justifyClass =
                          col.align === 'right'
                            ? 'justify-end text-right'
                            : col.align === 'center'
                            ? 'justify-center text-center'
                            : 'justify-start text-left';
                        return (
                          <th
                            key={col.sortKey}
                            scope="col"
                            aria-sort={isActive ? (allNseSortDir === 'asc' ? 'ascending' : 'descending') : undefined}
                            className={`p-0 align-middle transition-colors ${
                              isActive ? 'bg-fuchsia-500/10' : ''
                            }`}
                          >
                            <button
                              type="button"
                              aria-description="Sortable"
                              onClick={() => handleAllNseColumnSort(col.sortKey, col.ownedKeys)}
                              className={`w-full min-h-[40px] py-3 px-3 inline-flex items-center gap-1 uppercase tracking-wider font-semibold cursor-pointer hover:bg-slate-900/90 hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-fuchsia-400 ${justifyClass} ${
                                isActive ? 'text-fuchsia-300' : col.colorClass || 'text-slate-400'
                              }`}
                            >
                              <span>{col.label}</span>
                              {isActive ? (
                                allNseSortDir === 'asc' ? (
                                  <ArrowUp className="w-3.5 h-3.5 shrink-0 text-fuchsia-400" aria-hidden="true" />
                                ) : (
                                  <ArrowDown className="w-3.5 h-3.5 shrink-0 text-fuchsia-400" aria-hidden="true" />
                                )
                              ) : (
                                <ArrowUpDown className="w-3 h-3 shrink-0 opacity-40" aria-hidden="true" />
                              )}
                            </button>
                          </th>
                        );
                      })}
                      <th scope="col" className="py-3 px-3 text-center whitespace-nowrap">
                        Report &amp; TV Chart
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70 text-xs">
                    {allNseScanning && allNseEvaluated.length === 0 ? (
                      <tr>
                        <td colSpan={14} className="py-10 text-center text-slate-400">
                          Scanning all NSE equity segments (₹{minPrice}–₹{maxPrice}) live...
                        </td>
                      </tr>
                    ) : allNseFiltered.length === 0 ? (
                      <tr>
                        <td colSpan={14} className="py-10 text-center text-slate-400">
                          No All-NSE stocks match the current filter selection.{' '}
                          {allNseRuleMode === 'strict' && (
                            <button
                              type="button"
                              onClick={() => setAllNseRuleMode('near')}
                              className="text-fuchsia-400 underline font-semibold"
                            >
                              View 8/9+ Near-Matches ({allNseNearCount})
                            </button>
                          )}
                        </td>
                      </tr>
                    ) : (
                      allNseFiltered.map((stock) => (
                        <tr
                          key={stock.symbol}
                          onClick={() => {
                            setSelectedSymbol(stock.symbol);
                            setActiveTab('analyzer');
                          }}
                          className={`cursor-pointer transition-colors hover:bg-slate-800/60 ${
                            stock.isQualified ? 'bg-fuchsia-950/15' : ''
                          }`}
                        >
                          <td className="py-3 px-3">
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-white text-sm">{stock.symbol}</span>
                              <span
                                className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                                  stock.isQualified
                                    ? 'bg-emerald-500 text-slate-950'
                                    : stock.score >= 8
                                    ? 'bg-fuchsia-500/30 text-fuchsia-200'
                                    : 'bg-slate-800 text-slate-300'
                                }`}
                              >
                                {stock.score}/9
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-400">
                              <span className="text-fuchsia-300/90 font-semibold">{stock.capTier}</span> • {stock.sector}
                              {stock.marketCapCr > 0 ? ` • ₹${stock.marketCapCr.toLocaleString('en-IN')} Cr` : ''}
                            </div>
                          </td>

                          <td className="py-3 px-3 text-right font-mono">
                            <div className="font-bold text-white">₹{formatINR(stock.ltp)}</div>
                            <div
                              className={`text-[11px] font-semibold ${
                                stock.changePct >= 0 ? 'text-emerald-400' : 'text-rose-400'
                              }`}
                            >
                              {stock.changePct >= 0 ? '+' : ''}
                              {stock.changePct}%
                            </div>
                          </td>

                          <td className="py-3 px-3 text-right font-mono whitespace-nowrap">
                            <div className={stock.rules.r2_volume ? 'text-emerald-300 font-bold' : 'text-slate-200 font-semibold'}>
                              {formatShares(stock.volumeToday)}
                            </div>
                            <div className={`text-[11px] ${stock.rules.r7_rvol ? 'text-purple-300 font-semibold' : 'text-slate-500'}`}>
                              RVOL {stock.rvol}x ({Math.round(stock.rvol * 100)}%)
                            </div>
                          </td>

                          <td className="py-3 px-3 text-right font-mono whitespace-nowrap">
                            <div className="flex items-center justify-end gap-1.5 text-[11px]">
                              <span className="text-emerald-400 font-semibold">B: {formatShares(stock.buyVolume)}</span>
                              <span className="text-slate-600">|</span>
                              <span className="text-rose-400 font-semibold">S: {formatShares(stock.sellVolume)}</span>
                            </div>
                            <div className="w-32 ml-auto h-1.5 rounded-full bg-rose-500/40 overflow-hidden my-1">
                              <div
                                className="h-full bg-emerald-400"
                                style={{ width: `${stock.buyPct}%` }}
                              />
                            </div>
                            <div className="text-[10px] font-bold">
                              <span className="text-emerald-300">{stock.buyPct}% Buy</span>
                              <span className="text-slate-500"> / </span>
                              <span className="text-rose-300">{stock.sellPct}% Sell</span>
                            </div>
                          </td>

                          <td className="py-3 px-3 text-right font-mono">
                            <span
                              className={`px-2 py-0.5 rounded font-semibold ${
                                stock.rules.r3_atr
                                  ? 'bg-amber-500/15 text-amber-300'
                                  : 'bg-slate-800 text-slate-400'
                              }`}
                            >
                              {stock.atrPct}%
                            </span>
                          </td>

                          <td className="py-3 px-3 text-right font-mono">
                            <span
                              className={`px-2 py-0.5 rounded font-bold ${
                                stock.rules.r4_rsi
                                  ? 'bg-sky-500/15 text-sky-300'
                                  : 'bg-rose-500/15 text-rose-300'
                              }`}
                            >
                              {stock.rsi14}
                            </span>
                          </td>

                          {/* Stacked 21 EMA, 10D VWMA, 36 EMA, 50 EMA, and Supertrend */}
                          <td className="py-2.5 px-3 text-right font-mono whitespace-nowrap space-y-0.5">
                            <div className={`text-[11px] font-semibold ${stock.ltp > stock.ema21 ? 'text-sky-300' : 'text-rose-300'}`}>
                              21E: ₹{formatINR(stock.ema21)} ({stock.ema21DiffPct >= 0 ? '+' : ''}
                              {stock.ema21DiffPct}%)
                            </div>
                            <div className={`text-[11px] font-semibold ${stock.ltp > stock.vwma10 ? 'text-amber-300' : 'text-rose-300/90'}`}>
                              10V: ₹{formatINR(stock.vwma10)} ({stock.vwma10DiffPct >= 0 ? '+' : ''}
                              {stock.vwma10DiffPct}%)
                            </div>
                            <div className={`text-[11px] ${stock.rules.r5_ema36 ? 'text-emerald-400' : 'text-rose-400'}`}>
                              36E: ₹{formatINR(stock.ema36)} ({stock.ema36DiffPct >= 0 ? '+' : ''}
                              {stock.ema36DiffPct}%)
                            </div>
                            <div className={`text-[11px] font-semibold ${stock.ltp > stock.ema50 ? 'text-violet-300' : 'text-rose-400/90'}`}>
                              50E: ₹{formatINR(stock.ema50)} ({stock.ema50DiffPct >= 0 ? '+' : ''}
                              {stock.ema50DiffPct}%)
                            </div>
                            <div className={`text-[10px] ${stock.rules.r6_supertrend ? 'text-teal-300' : 'text-rose-400/80'}`}>
                              ST: ₹{formatINR(stock.supertrend)}
                            </div>
                          </td>

                          {/* ORB Breakout + PDH / PDL Breakout */}
                          <td className="py-2.5 px-3 text-right font-mono whitespace-nowrap space-y-0.5">
                            <div className={stock.ltp > stock.orbHigh ? 'text-amber-300 font-bold text-[11px]' : 'text-slate-400 text-[11px]'}>
                              ORB: ₹{formatINR(stock.orbHigh)}
                            </div>
                            <div className={`text-[10px] font-sans font-semibold ${stock.ltp > stock.orbHigh ? 'text-emerald-400' : 'text-slate-500'}`}>
                              {stock.ltp > stock.orbHigh ? 'ORB Breakout' : 'Below ORB'}
                            </div>
                            <div className="pt-0.5 border-t border-slate-800/80 text-[10px] text-slate-400">
                              PDH: ₹{formatINR(stock.pdh)} / PDL: ₹{formatINR(stock.pdl)}
                            </div>
                            <div>
                              <span
                                className={`inline-block px-1.5 py-0.2 rounded text-[10px] font-sans font-bold border ${
                                  stock.isPdhBreakout
                                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                                    : stock.isPdlBreakdown
                                    ? 'bg-rose-500/15 text-rose-300 border-rose-500/40'
                                    : 'bg-slate-800/80 text-slate-400 border-slate-700'
                                }`}
                              >
                                {stock.pdBreakoutStatus}
                              </span>
                            </div>
                          </td>

                          <td className="py-3 px-3">
                            <div className="font-semibold text-slate-200 text-[11px]">{stock.pattern}</div>
                            <div className="text-[10px] text-slate-400">{stock.analysis.timeHorizon}</div>
                          </td>

                          <td className="py-3 px-3 text-right font-mono font-bold text-sky-300">
                            ₹{formatINR(stock.analysis.entryPrice)}
                          </td>

                          <td className="py-3 px-3 text-right font-mono">
                            <div className="font-bold text-rose-400">₹{formatINR(stock.analysis.stopLoss)}</div>
                            <div className="text-[10px] text-rose-300/70">-{stock.analysis.riskPct}%</div>
                          </td>

                          <td className="py-3 px-3 text-right font-mono">
                            <div className="font-bold text-emerald-400">T1: ₹{formatINR(stock.analysis.target1)}</div>
                            <div className="text-[10px] text-emerald-300/80">
                              T2: ₹{formatINR(stock.analysis.target2)}
                            </div>
                          </td>

                          <td className="py-3 px-3 text-center">
                            <span className="px-2 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-mono font-bold text-xs">
                              {stock.analysis.breakoutProbability}%
                            </span>
                          </td>

                          <td className="py-3 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedSymbol(stock.symbol);
                                  setActiveTab('analyzer');
                                }}
                                className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold transition-colors"
                              >
                                Report
                              </button>
                              <a
                                href={stock.tvDailyUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                title={`Open ${stock.symbol} Daily Chart on TradingView`}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-bold transition-colors"
                              >
                                <span>TV</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
