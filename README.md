# NSE 400 Swing Alpha Lab

Standalone NSE Swing Trading & Daily Chart Analysis dashboard (completely separate from `nse-alphadesk` and `nse-fo-research-terminal`).

## Live Browser Link
- https://arvinarora-ops.github.io/nse-400-swing-alpha-lab/

## Key Upgrades
- **Force Update & Live Real-Time NSE Overlay:** Clicking **Force Update** clears cached browser snapshots, bypasses GitHub CDN caches (`api.github.com` raw endpoint), and overlays live intraday NSE quotes, volumes, EMAs, VWMA, RSI, MACD, Stochastic, and Money Flow directly in-browser so all 4 pages always show fresh live data even before scheduled GitHub Actions run.
- **Auto-Refresh on Open & Simultaneous Page Sync:** Fetches baseline NSE OHLCV history read-only from `arvinarora-ops/nse-alphadesk` (`market_data.json`) and overlays live NSE intraday data on page load, on tab focus (`visibilitychange`), on timer (`15s / 30s / 1m / 5m`), and via manual **Force Update** — keeping Tab 1 (Swing Screener), Tab 2 (Full Daily Chart Analysis), Tab 3 (Sector Swing Momentum), and Tab 4 (Top 20 MTF Gainers) synchronized simultaneously.
- **Stacked Moving Average Column:** Displays **21 EMA**, **10-day VWMA**, **36 EMA**, and **Supertrend** stacked together in the same column (with % distance from LTP) and overlaid on Tab 2's daily chart.
- **Total Volume & Cumulative Buy/Sell Order-Flow Analytics:** Displays per-stock and market-wide **Total Volume**, **Cumulative Buy Volume**, **Cumulative Sell Volume** up to the latest update timestamp, and **% Buyers vs % Sellers** with visual progress bars.
- **Page 1 Interactive Column & Direction Sorter:** Click any column header in the NSE 400 Swing Screener table (or use the expanded **Sort By** dropdown + **Desc/Asc** toggle) to sort by Rule Score, Price Change %, LTP, Total Volume, RVOL, Buyers %, Buy Volume, ATR %, RSI(14), 21 EMA / 10D VWMA / 36 EMA spread, ORB High, Entry, Stop Loss, Target 1, Chart Pattern, Breakout Probability, or Symbol.
- **Page 4 — Top 20 MTF Gainers:** Highlights the Top 20 gainers with the highest rising-trend continuation probability under MTF, scored across 6 pillars (**EMAs + Weekly MTF**, **RSI(14)**, **MACD(12,26,9)**, **Stochastic(14,3) & StochRSI**, **Money Flow MFI(14) & CMF(20)**, and **Volume/Gainer Momentum**) with an interactive `1x / 2x / 3x / 4x` MTF leverage RoM estimator and CSV export.
