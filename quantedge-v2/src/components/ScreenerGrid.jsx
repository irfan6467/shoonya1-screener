/**
 * ScreenerGrid — MetaMask-themed split-pane
 *
 * Left  → Scrollable "Asset Cards" on cream/white background
 * Right → Execution Panel with LightweightChartPane + RiskGateTrigger
 *
 * Color system:
 *  bg:        #F2E8E0  (MetaMask cream)
 *  card:      #FFFFFF  (white cards)
 *  border:    #E8DDD5  (soft warm border)
 *  purple:    #2B0A5A  (headers, labels)
 *  orange:    #F6851B  (accents, active)
 *  text:      #1A1A1A  (body)
 *  muted:     #8B7B6E  (secondary)
 */

import { useRef, useEffect, useState } from "react";
import { useInstitutionalFeed }   from "../hooks/useInstitutionalFeed";
import { RiskGateTrigger }        from "./RiskGateTrigger";
import { LightweightChartPane }   from "./LightweightChartPane";

/* ── flash hook ─────────────────────────────────────────── */
function useCmpFlash(cmp, prevCmp) {
  const [flashClass, setFlashClass] = useState("");
  const timerRef = useRef(null);
  useEffect(() => {
    if (prevCmp === undefined || cmp === prevCmp) return;
    const cls = cmp > prevCmp ? "flash-green" : "flash-red";
    setFlashClass(cls);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setFlashClass(""), 310);
    return () => clearTimeout(timerRef.current);
  }, [cmp, prevCmp]);
  return flashClass;
}

/* ── RSI pill ────────────────────────────────────────────── */
function RsiPill({ rsi }) {
  if (!rsi || rsi <= 0)
    return <span className="text-[9px] text-gray-400">—</span>;

  let style = "bg-gray-100 text-gray-500";
  if (rsi >= 60 && rsi <= 80) style = "bg-green-100 text-green-700";
  else if (rsi > 80)           style = "bg-red-100 text-red-600";

  return (
    <span className={`px-1.5 py-0.5 rounded-full text-[9px] font-bold tracking-wider ${style}`}>
      RSI {rsi.toFixed(1)}
    </span>
  );
}

/* ── Asset card ──────────────────────────────────────────── */
function AssetCard({ symbol, data, isSelected, onClick }) {
  const flashClass = useCmpFlash(data.cmp, data.prevCmp);
  const isUp = data.cmp >= (data.prevCmp || data.cmp);

  return (
    <button
      onClick={onClick}
      className={`
        w-full text-left rounded-2xl border transition-all duration-150 p-3
        ${isSelected
          ? "border-[#F6851B] bg-white shadow-[0_4px_20px_rgba(246,133,27,0.2)] scale-[1.01]"
          : "border-[#E8DDD5] bg-white hover:border-[#F6851B]/40 hover:shadow-md"
        }
        ${flashClass}
      `}
    >
      <div className="flex items-start justify-between">
        {/* Symbol + volume */}
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center gap-2">
            {/* Avatar circle */}
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-black text-white flex-shrink-0"
              style={{ background: isSelected ? "#F6851B" : "#2B0A5A" }}
            >
              {symbol.slice(0, 2)}
            </div>
            <div>
              <div
                className="text-xs font-black tracking-wider"
                style={{ fontFamily: "'Bungee', sans-serif", color: "#2B0A5A" }}
              >
                {symbol}
              </div>
              <div className="text-[9px] text-gray-400">
                Vol {data.volume > 0 ? data.volume.toLocaleString("en-IN") : "—"}
              </div>
            </div>
          </div>
        </div>

        {/* Price + RSI */}
        <div className="flex flex-col items-end gap-1">
          <div className="flex items-center gap-1">
            <span
              className={`text-sm font-black ${isUp ? "text-green-600" : "text-red-500"}`}
              style={{ fontFamily: "'Inter', sans-serif" }}
            >
              {data.cmp > 0 ? `₹${data.cmp.toFixed(2)}` : "—"}
            </span>
            {data.cmp !== data.prevCmp && data.prevCmp > 0 && (
              <span className={`text-[9px] ${isUp ? "text-green-500" : "text-red-400"}`}>
                {isUp ? "▲" : "▼"}
              </span>
            )}
          </div>
          <RsiPill rsi={data.rsi} />
        </div>
      </div>

      {data.ema > 0 && (
        <div className="mt-1.5 text-[9px] text-gray-400">
          EMA₂₀ {data.ema.toFixed(2)}
        </div>
      )}
    </button>
  );
}

/* ── Connection badge ────────────────────────────────────── */
function ConnectionBadge({ connectionStatus }) {
  const live = connectionStatus === "connected";
  return (
    <div className="flex items-center gap-2">
      <span
        className={`w-2 h-2 rounded-full ${live ? "bg-[#F6851B]" : "bg-red-500 animate-pulse"}`}
        style={live ? { boxShadow: "0 0 6px rgba(246,133,27,0.8)" } : {}}
      />
      <span
        className={`text-[10px] font-bold tracking-widest ${live ? "text-[#F6851B]" : "text-red-500"}`}
        style={{ fontFamily: "'Bungee', sans-serif" }}
      >
        {live ? "FEED LIVE" : "FEED OFFLINE"}
      </span>
    </div>
  );
}

/* ── Empty state ─────────────────────────────────────────── */
function EmptyState({ isDisconnected }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center p-6">
      <div className="text-5xl opacity-30">📡</div>
      <div
        className="text-sm font-black text-gray-400 tracking-widest"
        style={{ fontFamily: "'Bungee', sans-serif" }}
      >
        {isDisconnected ? "AWAITING FEED…" : "NO SYMBOLS IN FEED"}
      </div>
      <div className="text-[10px] text-gray-400 font-mono">
        ws://localhost:8000/ws/live_feed
      </div>
    </div>
  );
}

/* ── ScreenerGrid ────────────────────────────────────────── */
export function ScreenerGrid() {
  const { marketData, connectionStatus, lastTickTime } = useInstitutionalFeed();
  const isDisconnected = connectionStatus === "disconnected";
  const symbols = Object.keys(marketData);

  const [selectedSymbol, setSelectedSymbol] = useState(null);
  const [, forceRender] = useState(0);

  useEffect(() => {
    if (!selectedSymbol && symbols.length > 0) setSelectedSymbol(symbols[0]);
  }, [symbols.length, selectedSymbol]);

  useEffect(() => {
    const id = setInterval(() => forceRender((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const selectedData = selectedSymbol ? marketData[selectedSymbol] : null;
  const elapsed = lastTickTime ? Math.floor((Date.now() - lastTickTime) / 1000) : null;

  return (
    <div
      className={`relative flex flex-col h-full rounded-3xl overflow-hidden border transition-all duration-300 ${
        isDisconnected ? "opacity-50 grayscale" : ""
      }`}
      style={{ background: "#F2E8E0", borderColor: "#E8DDD5" }}
    >
      {/* DATA FEED LOST overlay */}
      {isDisconnected && (
        <div className="absolute inset-0 z-50 flex items-center justify-center pointer-events-none">
          <div className="flex flex-col items-center gap-3">
            <div
              className="text-4xl font-black tracking-widest text-red-600 animate-pulse"
              style={{ fontFamily: "'Bungee', sans-serif" }}
            >
              DATA FEED LOST
            </div>
            <div className="text-xs text-red-400 tracking-widest">
              RECONNECTING — EXPONENTIAL BACKOFF ACTIVE
            </div>
          </div>
        </div>
      )}

      {/* Status bar */}
      <div
        className="flex items-center justify-between px-4 py-2.5 border-b"
        style={{ background: "#FFFFFF", borderColor: "#E8DDD5" }}
      >
        <ConnectionBadge connectionStatus={connectionStatus} />
        <div className="flex items-center gap-3">
          <span className="text-[10px] text-gray-400">{symbols.length} symbols</span>
          {elapsed !== null && (
            <span className="text-[9px] text-gray-400">last tick {elapsed}s ago</span>
          )}
        </div>
      </div>

      {/* Split pane */}
      <div className="flex flex-1 min-h-0">

        {/* ── LEFT: Asset Cards ─────────────────────────── */}
        <div
          className="w-64 flex-shrink-0 flex flex-col border-r"
          style={{ background: "#F2E8E0", borderColor: "#E8DDD5" }}
        >
          <div className="px-3 py-2 border-b" style={{ borderColor: "#E8DDD5" }}>
            <span
              className="text-[9px] font-black tracking-widest"
              style={{ fontFamily: "'Bungee', sans-serif", color: "#2B0A5A" }}
            >
              LIVE SCREENER
            </span>
          </div>
          <div className="flex-1 overflow-y-auto p-2 flex flex-col gap-1.5">
            {symbols.length === 0 ? (
              <EmptyState isDisconnected={isDisconnected} />
            ) : (
              symbols.map((sym) => (
                <AssetCard
                  key={sym}
                  symbol={sym}
                  data={marketData[sym]}
                  isSelected={selectedSymbol === sym}
                  onClick={() => setSelectedSymbol(sym)}
                />
              ))
            )}
          </div>
        </div>

        {/* ── RIGHT: Execution Panel ────────────────────── */}
        <div
          className="flex-1 flex flex-col min-w-0"
          style={{ background: "#F2E8E0" }}
        >
          {!selectedSymbol || !selectedData ? (
            <div
              className="flex-1 flex items-center justify-center text-gray-400 text-sm tracking-widest font-bold"
              style={{ fontFamily: "'Bungee', sans-serif" }}
            >
              SELECT AN ASSET →
            </div>
          ) : (
            <>
              {/* Chart */}
              <div
                className="flex-1 min-h-[220px] border-b rounded-tl-none rounded-tr-none overflow-hidden mx-3 mt-3 rounded-2xl"
                style={{ borderColor: "#E8DDD5" }}
              >
                <LightweightChartPane
                  symbol={selectedSymbol}
                  liveTick={selectedData}
                />
              </div>

              {/* Risk Gate */}
              <div className="overflow-y-auto p-3">
                <div
                  className="rounded-2xl border p-4"
                  style={{ background: "#FFFFFF", borderColor: "#E8DDD5" }}
                >
                  <RiskGateTrigger
                    symbol={selectedSymbol}
                    cmp={selectedData.cmp}
                    variant="panel"
                  />
                </div>
              </div>
            </>
          )}
        </div>

      </div>
    </div>
  );
}
