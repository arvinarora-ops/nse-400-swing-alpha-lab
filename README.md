# NSE 400 Swing Alpha Lab

Standalone NSE Swing Trading & Daily Chart Analysis dashboard (completely separate from `nse-alphadesk` and `nse-fo-research-terminal`).

## Live Browser Link
- https://arvinarora-ops.github.io/nse-400-swing-alpha-lab/

## Key Upgrades
- **Auto-Refresh on Open & Simultaneous Page Sync:** Fetches live NSE OHLCV & indicator data read-only from `https://raw.githubusercontent.com/arvinarora-ops/nse-alphadesk/main/market_data.json` (with fallback to `https://arvinarora-ops.github.io/nse-alphadesk/market_data.json`) on page load, on tab focus (`visibilitychange`), on timer (`30s / 1m / 5m`), and via manual **Refresh All Pages** — keeping Tab 1 (Swing Screener), Tab 2 (Full Daily Chart Analysis), and Tab 3 (Sector Swing Momentum) updated simultaneously.
- **Stacked Moving Average Column:** Displays **21 EMA**, **10-day VWMA**, **36 EMA**, and **Supertrend** stacked together in the same column (with % distance from LTP) and overlaid on Tab 2's daily chart.
- **Total Volume & Cumulative Buy/Sell Order-Flow Analytics:** Displays per-stock and market-wide **Total Volume**, **Cumulative Buy Volume**, **Cumulative Sell Volume** up to the latest update timestamp, and **% Buyers vs % Sellers** with visual progress bars.
