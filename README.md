# NSE 400 Swing Alpha Lab

Standalone NSE Swing Trading & Daily Chart Analysis dashboard (completely separate from `nse-alphadesk` and `nse-fo-research-terminal`).

## Live Browser Link
- https://arvinarora-ops.github.io/nse-400-swing-alpha-lab/

## Key Upgrades
- **Force Update & Live Real-Time NSE Overlay:** Clicking **Force Update** clears cached browser snapshots, bypasses GitHub CDN caches (`api.github.com` raw endpoint), and overlays live intraday NSE quotes, volumes, EMAs, VWMA, RSI, MACD, Stochastic, and Money Flow directly in-browser so all 4 pages always show fresh live data even before scheduled GitHub Actions run.
- **Auto-Refresh on Open & Simultaneous Page Sync:** Fetches baseline NSE OHLCV history read-only from `arvinarora-ops/nse-alphadesk` (`market_data.json`) and overlays live NSE intraday data on page load, on tab focus (`visibilitychange`), on timer (`15s / 30s / 1m / 5m`), and via manual **Force Update** — keeping Tab 1 (Swing Screener), Tab 2 (Full Daily Chart Analysis), Tab 3 (Sector Swing Momentum), and Tab 4 (Top 20 MTF Gainers) synchronized simultaneously.
- **Stacked Moving Average Column & Chart:** Displays **21 EMA**, **10-day VWMA**, **36 EMA**, **50 EMA**, and **Supertrend** stacked together in the MA column (with % distance from LTP) and overlaid on Tab 2's daily chart.
- **ORB & PDH / PDL Breakout Column:** Displays live **ORB High** breakout status stacked with **Previous Day High (PDH)** and **Previous Day Low (PDL)** levels and live **PDH Breakout / PDL Breakdown / Inside PD** badges.
- **Total Volume & Cumulative Buy/Sell Order-Flow Analytics:** Displays per-stock and market-wide **Total Volume**, **Cumulative Buy Volume**, **Cumulative Sell Volume** up to the latest update timestamp, and **% Buyers vs % Sellers** with visual progress bars.
- **Page 1 Interactive Column & Direction Sorter:** Click any column header in the NSE 400 Swing Screener table (or use the expanded **Sort By** dropdown + **Desc/Asc** toggle) to sort by Rule Score, Price Change %, LTP, Total Volume, RVOL, Buyers %, Buy Volume, ATR %, RSI(14), 21 EMA / 10D VWMA / 36 EMA / 50 EMA spread, ORB High, PDH/PDL Breakout, Entry, Stop Loss, Target 1, Chart Pattern, Breakout Probability, or Symbol.
- **Page 4 — Top 20 MTF Gainers:** Highlights the Top 20 gainers with the highest rising-trend continuation probability under MTF, scored across 6 pillars (**EMAs + Weekly MTF**, **RSI(14)**, **MACD(12,26,9)**, **Stochastic(14,3) & StochRSI**, **Money Flow MFI(14) & CMF(20)**, and **Volume/Gainer Momentum**) with an interactive `1x / 2x / 3x / 4x` MTF leverage RoM estimator and CSV export.
- **Page 5 — All-NSE ₹100–₹2000 Screener (Any NSE Segment):** Live full-market NSE scanner across Large Cap, Mid Cap, Small Cap, and Micro/SME segments filtering stocks priced ₹100–₹2000 that fulfill all 9 Page 1 parameters, complete with stacked 50 EMA, PDH/PDL Breakouts, segment/PDH filters, interactive sorting, CSV export, and Tab 2 swing report drill-down.
