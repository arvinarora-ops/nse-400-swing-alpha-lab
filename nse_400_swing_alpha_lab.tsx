import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Activity,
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
  Layers,
  Radio,
  RefreshCw,
  Search,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  TrendingDown,
  TrendingUp,
  X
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
const GITHUB_PAGES_DATA_URL =
  'https://arvinarora-ops.github.io/nse-alphadesk/market_data.json';
const GITHUB_REPO_BLOB_URL =
  'https://github.com/arvinarora-ops/nse-alphadesk/blob/main/market_data.json';

const STORAGE_KEYS = {
  GITHUB_URL: 'nse400_swing_lab_github_url_v2',
  SNAPSHOT: 'nse400_swing_lab_snapshot_v2'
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

function fetchWithTimeout(url, ms = 12000) {
  if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
    return fetch(url, { signal: AbortSignal.timeout(ms), cache: 'no-store' });
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  return fetch(url, { signal: controller.signal, cache: 'no-store' }).finally(() =>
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

    // Extract daily OHLCV arrays from history: [date, open, high, low, close, volume, ema20, ema50, vwap, supertrend, ..., vwma10]
    const closes = history.map((b) => Number(b?.[4])).filter((v) => Number.isFinite(v) && v > 0);
    const vols = history.map((b) => Math.max(0, Number(b?.[5]) || 0));

    const ema20Arr = closes.length > 0 ? computeEmaArray(closes, 20) : [];
    const ema21Arr = closes.length > 0 ? computeEmaArray(closes, 21) : [];
    const ema36Arr = closes.length > 0 ? computeEmaArray(closes, 36) : [];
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
    const prevClose =
      prevBar && Number(prevBar[4]) > 0
        ? +Number(prevBar[4]).toFixed(2)
        : +(ltp / (1 + changePct / 100 || 1)).toFixed(2);

    const openPrice = latestBar && Number(latestBar[1]) > 0 ? +Number(latestBar[1]).toFixed(2) : prevClose;
    const dayHigh = latestBar && Number(latestBar[2]) > 0 ? +Number(latestBar[2]).toFixed(2) : Math.max(ltp, openPrice);
    const dayLow = latestBar && Number(latestBar[3]) > 0 ? +Number(latestBar[3]).toFixed(2) : Math.min(ltp, openPrice);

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
      orbHigh,
      orbLow,
      changePct,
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
      volume: dayVol
    };
  });

  dailyCandles[dailyCandles.length - 1].close = ltp;
  dailyCandles[dailyCandles.length - 1].ema20 = ema20;
  dailyCandles[dailyCandles.length - 1].ema21 = ema21;
  dailyCandles[dailyCandles.length - 1].vwma10 = vwma10;
  dailyCandles[dailyCandles.length - 1].ema36 = ema36;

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
    orbHigh,
    orbLow,
    changePct,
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

  const [refreshIntervalSec, setRefreshIntervalSec] = useState(60);
  const [syncCount, setSyncCount] = useState(0);
  const [githubMeta, setGithubMeta] = useState(null);
  const [feedInfo, setFeedInfo] = useState({
    mode: 'connecting',
    label: 'Fetching latest NSE data from GitHub...',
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

  // Search, Cap Tier & Sector Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [capTierFilter, setCapTierFilter] = useState('ALL');
  const [sectorFilter, setSectorFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('score');

  // Page 3: Sector Stock Sorter State
  const [sectorStockSortKey, setSectorStockSortKey] = useState('changePct');
  const [sectorStockSortDir, setSectorStockSortDir] = useState('desc');

  // Active Stock for Full Daily Swing Analysis
  const [selectedSymbol, setSelectedSymbol] = useState('SBIN');

  // Persist configured GitHub JSON URL
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.GITHUB_URL, customJsonUrl);
    } catch {
      // Ignore storage error
    }
  }, [customJsonUrl]);

  // Persist latest synced GitHub snapshot for instant cold-open hydration
  useEffect(() => {
    if (!githubMeta) return;
    try {
      localStorage.setItem(
        STORAGE_KEYS.SNAPSHOT,
        JSON.stringify({
          fromGitHub: true,
          meta: githubMeta,
          stocks
        })
      );
    } catch {
      // Ignore storage quota error
    }
  }, [stocks, githubMeta]);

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

  // Live GitHub JSON Fetcher (runs on open, on tab focus, on timer, and on manual Refresh — refreshes all 3 pages simultaneously)
  const fetchLiveDailyData = useCallback(async () => {
    const nowStr = new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    }).format(new Date());

    setFeedInfo((prev) => ({
      ...prev,
      mode: 'connecting',
      label: 'Syncing latest NSE data from GitHub...'
    }));

    const primaryUrl = normalizeGitHubFileUrl(customJsonUrl);
    const candidates = Array.from(new Set([primaryUrl, GITHUB_PAGES_DATA_URL].filter(Boolean)));

    for (const baseUrl of candidates) {
      try {
        const res = await fetchWithTimeout(appendCacheBuster(baseUrl), 12000);
        if (!res.ok) continue;
        const json = await res.json();
        const transformed = transformGitHubMarketData(json);
        if (transformed && transformed.stocks.length > 0) {
          setStocks(transformed.stocks);
          setGithubMeta({ ...transformed.meta, sourceUrl: baseUrl });
          setSyncCount((c) => c + 1);
          setFeedInfo({
            mode: 'live',
            label: `GitHub Live JSON (${transformed.stocks.length} stocks${
              transformed.meta.fetchedAt ? ` • Data: ${transformed.meta.fetchedAt}` : ''
            })`,
            lastUpdated: nowStr
          });
          return;
        }
      } catch {
        // Try next GitHub mirror
      }
    }

    setSyncCount((c) => c + 1);
    setFeedInfo({
      mode: 'fallback',
      label: 'Cached Snapshot (Unable to reach GitHub — click Refresh to retry)',
      lastUpdated: nowStr
    });
  }, [customJsonUrl]);

  // 1. Refresh immediately whenever dashboard is opened
  useEffect(() => {
    fetchLiveDailyData();
  }, [fetchLiveDailyData]);

  // 2. Periodic auto-refresh timer
  useEffect(() => {
    if (!refreshIntervalSec || refreshIntervalSec <= 0) return;
    const id = setInterval(fetchLiveDailyData, refreshIntervalSec * 1000);
    return () => clearInterval(id);
  }, [refreshIntervalSec, fetchLiveDailyData]);

  // 3. Auto-refresh immediately whenever user returns to this browser tab / mobile window
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        fetchLiveDailyData();
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [fetchLiveDailyData]);

  // ============================================================================
  // EVALUATE ALL 9 SWING TRADING RULES + FULL ANALYSIS FOR EVERY STOCK
  // ============================================================================
  const evaluatedStocks = useMemo(() => {
    return stocks.map((stock) => {
      const r1_price = stock.ltp >= minPrice && stock.ltp <= maxPrice;
      const r2_volume = stock.volumeToday > minVolumeM * 1_000_000;
      const r3_atr = stock.atrPct >= minAtrPct && stock.atrPct <= maxAtrPct;
      const r4_rsi = stock.rsi14 >= minRsi && stock.rsi14 <= maxRsi;

      const ema21DiffPct = +(((stock.ltp - stock.ema21) / Math.max(0.01, stock.ema21)) * 100).toFixed(2);
      const vwma10DiffPct = +(((stock.ltp - stock.vwma10) / Math.max(0.01, stock.vwma10)) * 100).toFixed(2);
      const ema36DiffPct = +(((stock.ltp - stock.ema36) / Math.max(0.01, stock.ema36)) * 100).toFixed(2);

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

      return {
        ...stock,
        ema21DiffPct,
        vwma10DiffPct,
        ema36DiffPct,
        rules,
        score,
        isQualified,
        analysis,
        tvDailyUrl: `https://www.tradingview.com/chart/?symbol=NSE%3A${encodeURIComponent(stock.symbol)}&interval=D`
      };
    });
  }, [
    stocks,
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
  ]);

  const qualifiedCount = useMemo(
    () => evaluatedStocks.filter((s) => s.isQualified).length,
    [evaluatedStocks]
  );

  const uniqueSectors = useMemo(
    () => Array.from(new Set(evaluatedStocks.map((s) => s.sector))).toSorted(),
    [evaluatedStocks]
  );

  // Filtered & Sorted Table Rows
  const filteredStocks = useMemo(() => {
    return evaluatedStocks
      .filter((s) => {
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
      })
      .toSorted((a, b) => {
        if (sortBy === 'score') return b.score - a.score || b.analysis.breakoutProbability - a.analysis.breakoutProbability;
        if (sortBy === 'probability') return b.analysis.breakoutProbability - a.analysis.breakoutProbability;
        if (sortBy === 'rvol') return b.rvol - a.rvol;
        if (sortBy === 'volume') return b.volumeToday - a.volumeToday;
        if (sortBy === 'buyPct') return b.buyPct - a.buyPct || b.buyVolume - a.buyVolume;
        if (sortBy === 'buyVolume') return b.buyVolume - a.buyVolume;
        if (sortBy === 'atrPct') return b.atrPct - a.atrPct;
        return a.symbol.localeCompare(b.symbol);
      });
  }, [evaluatedStocks, strictAllRules, capTierFilter, sectorFilter, searchQuery, sortBy]);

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

  // Active Selected Stock for Tab 2 Full Swing Report (simultaneously synced with main board)
  const activeStock = useMemo(
    () => evaluatedStocks.find((s) => s.symbol === selectedSymbol) || evaluatedStocks[0],
    [evaluatedStocks, selectedSymbol]
  );

  // CSV Export (includes 21 EMA, 10D VWMA, 36 EMA, Total Volume, Buy/Sell Volume, % Buyers/Sellers)
  const handleExportCsv = () => {
    const headers = [
      'Symbol',
      'Cap Tier',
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
      'Supertrend',
      'ORB High',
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
    const rows = filteredStocks.map((s) => [
      s.symbol,
      s.capTier,
      s.sector,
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
      s.supertrend,
      s.orbHigh,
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
    link.download = `nse400_swing_screener_${istClock.replace(/:/g, '-') || 'daily'}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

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
              <div className="text-[11px] text-emerald-400 bg-emerald-950/30 border border-emerald-500/30 rounded-lg px-3 py-2">
                Connected: {githubMeta.stockCount} NSE stocks • Updated {githubMeta.fetchedAt || 'Latest'}
                {githubMeta.lastTradingDate ? ` (Session ${githubMeta.lastTradingDate})` : ''}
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
                    fetchLiveDailyData();
                  }}
                  className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white"
                >
                  Save &amp; Sync Now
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
                    feedInfo.mode === 'live'
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                      : feedInfo.mode === 'connecting'
                      ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                      : 'bg-indigo-500/15 text-indigo-300 border-indigo-500/40'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      feedInfo.mode === 'live' ? 'bg-emerald-400 animate-ping' : 'bg-amber-400'
                    }`}
                  />
                  {feedInfo.mode === 'live' ? 'GITHUB LIVE SYNC' : feedInfo.mode === 'connecting' ? 'SYNCING...' : 'CACHED'}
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
              <Radio className={`w-3.5 h-3.5 ${refreshIntervalSec > 0 ? 'text-indigo-400 animate-pulse' : 'text-slate-500'}`} />
              <select
                value={refreshIntervalSec}
                onChange={(e) => setRefreshIntervalSec(Number(e.target.value))}
                className="bg-transparent text-slate-200 font-medium focus:outline-none cursor-pointer"
              >
                <option value={30} className="bg-slate-900">Auto: 30s</option>
                <option value={60} className="bg-slate-900">Auto: 1m</option>
                <option value={300} className="bg-slate-900">Auto: 5m</option>
                <option value={0} className="bg-slate-900">Paused</option>
              </select>
            </div>

            <button
              type="button"
              onClick={fetchLiveDailyData}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-indigo-400 ${feedInfo.mode === 'connecting' ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh All Pages</span>
            </button>

            <button
              type="button"
              onClick={() => setShowFeedModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/40 text-xs font-semibold text-indigo-300 transition-colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span className="hidden md:inline">GitHub Source</span>
            </button>
          </div>
        </div>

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
          </nav>

          <div className="hidden xl:flex items-center gap-2 text-[11px] text-slate-400">
            <span>21 EMA • 10D VWMA • 36 EMA • ST</span>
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
                  Till {githubMeta?.fetchedAt || `${feedInfo.lastUpdated || istClock} IST`}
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
                  <div className="mt-1.5 text-[11px] font-bold text-cyan-300">21E • 10V • 36E</div>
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

                <div className="flex items-center gap-2 text-xs">
                  <span className="text-slate-400">Sort By:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200"
                  >
                    <option value="score">Rule Match Score &amp; Prob %</option>
                    <option value="probability">Breakout Probability %</option>
                    <option value="buyPct">Buyers % Orders</option>
                    <option value="buyVolume">Cumulative Buy Volume</option>
                    <option value="volume">Total Volume (Shares)</option>
                    <option value="rvol">Relative Volume (RVOL)</option>
                    <option value="atrPct">ATR % Volatility</option>
                    <option value="symbol">Alphabetical (A–Z)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* SWING SCREENER RESULTS TABLE */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-950 border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                      <th className="py-3 px-3">Stock / Cap Tier</th>
                      <th className="py-3 px-3 text-right">LTP / Chg %</th>
                      <th className="py-3 px-3 text-right">Total Volume / RVOL</th>
                      <th className="py-3 px-3 text-right">Buy / Sell Vol &amp; % Orders</th>
                      <th className="py-3 px-3 text-right">ATR %</th>
                      <th className="py-3 px-3 text-right">RSI (14)</th>
                      <th className="py-3 px-3 text-right">21E / 10D VWMA / 36E / ST</th>
                      <th className="py-3 px-3 text-right">ORB High</th>
                      <th className="py-3 px-3">Daily Chart Pattern</th>
                      <th className="py-3 px-3 text-right text-sky-400">Swing Entry</th>
                      <th className="py-3 px-3 text-right text-rose-400">Stop Loss</th>
                      <th className="py-3 px-3 text-right text-emerald-400">Targets (T1 / T2)</th>
                      <th className="py-3 px-3 text-center">Breakout Prob</th>
                      <th className="py-3 px-3 text-center">Report &amp; TV Chart</th>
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

                          {/* Stacked 21 EMA, 10D VWMA, 36 EMA, and Supertrend */}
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
                            <div className={`text-[10px] ${stock.rules.r6_supertrend ? 'text-teal-300' : 'text-rose-400/80'}`}>
                              ST: ₹{formatINR(stock.supertrend)}
                            </div>
                          </td>

                          <td className="py-3 px-3 text-right font-mono">
                            <div className={stock.ltp > stock.orbHigh ? 'text-amber-300 font-bold' : 'text-slate-400'}>
                              ₹{formatINR(stock.orbHigh)}
                            </div>
                            <div className={`text-[10px] font-sans font-semibold ${stock.ltp > stock.orbHigh ? 'text-emerald-400' : 'text-slate-500'}`}>
                              {stock.ltp > stock.orbHigh ? 'ORB Breakout' : 'Below ORB'}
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
                      {activeStock.symbol} Daily Price Structure, 21 EMA, 10D VWMA &amp; 36 EMA
                    </h3>
                    <p className="text-xs text-slate-400">
                      Pattern: <strong className="text-indigo-300">{activeStock.pattern}</strong> • 21E:{' '}
                      <strong className="text-sky-300">₹{formatINR(activeStock.ema21)}</strong> • 10D VWMA:{' '}
                      <strong className="text-amber-300">₹{formatINR(activeStock.vwma10)}</strong> • 36E:{' '}
                      <strong className="text-emerald-300">₹{formatINR(activeStock.ema36)}</strong>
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
      </main>
    </div>
  );
}
