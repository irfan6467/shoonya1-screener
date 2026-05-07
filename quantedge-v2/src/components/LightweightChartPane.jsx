/**
 * LightweightChartPane — MetaMask-themed header wrapper
 * The chart itself stays dark (industry standard for trading charts)
 * but the surrounding UI matches the MetaMask cream/purple palette.
 */

import { useEffect, useRef, useCallback } from "react";
import { createChart } from "lightweight-charts";

/* ── chart theme (keep dark — trading charts are always dark) */
const CHART_OPTIONS = {
  layout: {
    background: { color: "#1A0A30" },   // MetaMask deep purple as chart bg
    textColor:  "#A094B8",
    fontFamily: "'JetBrains Mono', monospace",
    fontSize:   11,
  },
  grid: {
    vertLines: { color: "#2B1640" },
    horzLines: { color: "#2B1640" },
  },
  crosshair: {
    vertLine: { color: "#F6851B", style: 1, width: 1, labelBackgroundColor: "#F6851B" },
    horzLine: { color: "#F6851B", style: 1, width: 1, labelBackgroundColor: "#F6851B" },
  },
  rightPriceScale: { borderColor: "#3A1F55" },
  timeScale:       { borderColor: "#3A1F55", timeVisible: true, secondsVisible: false },
  handleScroll: true,
  handleScale:  true,
};

const CANDLE_OPTIONS = {
  upColor:         "#22C55E",
  downColor:       "#EF4444",
  borderUpColor:   "#22C55E",
  borderDownColor: "#EF4444",
  wickUpColor:     "#22C55E",
  wickDownColor:   "#EF4444",
};

function generateSeedCandles(basePriceHint = 1500, count = 40) {
  const candles = [];
  const now = Math.floor(Date.now() / 1000);
  let price = basePriceHint || 1500;
  const interval = 5 * 60;
  for (let i = count; i >= 0; i--) {
    const open  = price;
    const move  = (Math.random() - 0.48) * price * 0.008;
    const close = parseFloat((open + move).toFixed(2));
    const high  = parseFloat((Math.max(open, close) + Math.random() * price * 0.003).toFixed(2));
    const low   = parseFloat((Math.min(open, close) - Math.random() * price * 0.003).toFixed(2));
    candles.push({ time: now - i * interval, open, high, low, close });
    price = close;
  }
  return candles;
}

export function LightweightChartPane({ symbol, liveTick }) {
  const containerRef = useRef(null);
  const chartRef     = useRef(null);
  const seriesRef    = useRef(null);
  const lastBarRef   = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const chart = createChart(containerRef.current, {
      ...CHART_OPTIONS,
      width:  containerRef.current.clientWidth,
      height: containerRef.current.clientHeight || 260,
    });

    const series = chart.addCandlestickSeries(CANDLE_OPTIONS);
    const seedPrice = liveTick?.cmp || 1500;
    const seed      = generateSeedCandles(seedPrice, 40);
    series.setData(seed);
    lastBarRef.current = seed[seed.length - 1];
    chart.timeScale().fitContent();
    chartRef.current  = chart;
    seriesRef.current = series;

    const ro = new ResizeObserver(() => {
      if (containerRef.current) {
        chart.applyOptions({ width: containerRef.current.clientWidth, height: containerRef.current.clientHeight });
      }
    });
    ro.observe(containerRef.current);

    return () => { ro.disconnect(); chart.remove(); chartRef.current = null; seriesRef.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [symbol]);

  const updateCandle = useCallback(() => {
    if (!seriesRef.current || !liveTick?.cmp) return;
    const now   = Math.floor(Date.now() / 1000);
    const barTs = Math.floor(now / 300) * 300;
    const price = liveTick.cmp;
    const last  = lastBarRef.current;
    if (last && last.time === barTs) {
      const updated = { time: barTs, open: last.open, high: Math.max(last.high, price), low: Math.min(last.low, price), close: price };
      seriesRef.current.update(updated);
      lastBarRef.current = updated;
    } else {
      const newBar = { time: barTs, open: last?.close ?? price, high: price, low: price, close: price };
      seriesRef.current.update(newBar);
      lastBarRef.current = newBar;
    }
  }, [liveTick]);

  useEffect(() => { updateCandle(); }, [updateCandle]);

  const isUp = liveTick?.cmp >= (liveTick?.prevCmp || liveTick?.cmp);

  return (
    <div className="flex flex-col w-full h-full overflow-hidden" style={{ borderRadius: 'inherit' }}>
      {/* MetaMask-styled chart header */}
      <div
        className="flex items-center justify-between px-4 py-2.5 border-b"
        style={{ background: "#FFFFFF", borderColor: "#E8DDD5" }}
      >
        <div className="flex items-center gap-3">
          {/* Symbol avatar */}
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-black text-white"
            style={{ background: "#F6851B" }}
          >
            {symbol ? symbol.slice(0, 2) : "—"}
          </div>
          <div>
            <div
              className="text-sm font-black"
              style={{ fontFamily: "'Bungee', sans-serif", color: "#2B0A5A" }}
            >
              {symbol || "SELECT SYMBOL"}
            </div>
            <div className="text-[9px] text-gray-400">5m · NSE · CANDLESTICK</div>
          </div>
        </div>

        {/* Live price */}
        {liveTick?.cmp > 0 && (
          <div className="flex items-center gap-2">
            <span
              className={`text-base font-black ${isUp ? "text-green-600" : "text-red-500"}`}
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              ₹{liveTick.cmp.toFixed(2)}
            </span>
            <span className={`text-xs ${isUp ? "text-green-500" : "text-red-400"}`}>
              {isUp ? "▲" : "▼"}
            </span>
          </div>
        )}
      </div>

      {/* Chart canvas */}
      <div ref={containerRef} className="flex-1 w-full" style={{ background: "#1A0A30" }} />
    </div>
  );
}
