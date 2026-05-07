import "./index.css";
import { useState, useEffect } from "react";
import LandingPage from "./pages/LandingPage";
import { useInstitutionalFeed } from "./hooks/useInstitutionalFeed";
import { ScreenerGrid }         from "./components/ScreenerGrid";
import { LightweightChartPane } from "./components/LightweightChartPane";
import { RiskGateTrigger }      from "./components/RiskGateTrigger";

/* ── Tab definitions ──────────────────────────────────────── */
const TABS = [
  { id: "terminal",  label: "Terminal",  icon: "⚡" },
  { id: "charts",    label: "Charts",    icon: "📈" },
  { id: "riskdesk",  label: "Risk Desk", icon: "🛡" },
];

/* ── Charts Tab ───────────────────────────────────────────── */
function ChartsTab({ marketData }) {
  const symbols = Object.keys(marketData);
  const [selectedSymbol, setSelectedSymbol] = useState(symbols[0] || null);
  const selectedData = selectedSymbol ? marketData[selectedSymbol] : null;

  return (
    <div className="flex flex-col h-full gap-4 p-4">
      {/* Symbol pills */}
      <div className="flex flex-wrap gap-2">
        {symbols.length === 0 && (
          <span className="text-xs text-gray-400 tracking-widest">AWAITING FEED…</span>
        )}
        {symbols.map((sym) => (
          <button
            key={sym}
            onClick={() => setSelectedSymbol(sym)}
            className="px-4 py-1.5 rounded-full text-xs font-black tracking-widest transition-all duration-100 cursor-pointer"
            style={
              selectedSymbol === sym
                ? { background: "#F6851B", color: "white", fontFamily: "'Bungee', sans-serif", boxShadow: "0 4px 12px rgba(246,133,27,0.35)" }
                : { background: "#FFFFFF", color: "#2B0A5A", border: "1px solid #E8DDD5" }
            }
          >
            {sym}
          </button>
        ))}
      </div>

      {/* Chart */}
      <div
        className="flex-1 rounded-3xl overflow-hidden border shadow-sm"
        style={{ borderColor: "#E8DDD5" }}
      >
        {selectedData ? (
          <LightweightChartPane symbol={selectedSymbol} liveTick={selectedData} />
        ) : (
          <div
            className="flex items-center justify-center h-full text-sm tracking-widest font-black"
            style={{ color: "#2B0A5A", fontFamily: "'Bungee', sans-serif" }}
          >
            SELECT A SYMBOL ABOVE
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Risk Desk Tab ────────────────────────────────────────── */
function RiskDeskTab({ marketData }) {
  const symbols = Object.keys(marketData);
  return (
    <div className="p-4 overflow-y-auto h-full">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {symbols.length === 0 && (
          <div
            className="col-span-full text-center text-sm tracking-widest font-black py-16"
            style={{ color: "#2B0A5A", fontFamily: "'Bungee', sans-serif" }}
          >
            AWAITING MARKET DATA…
          </div>
        )}
        {symbols.map((sym) => {
          const d = marketData[sym];
          return (
            <div
              key={sym}
              className="rounded-3xl border p-4 shadow-sm"
              style={{ background: "#FFFFFF", borderColor: "#E8DDD5" }}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-black text-white"
                    style={{ background: "#F6851B" }}
                  >
                    {sym.slice(0, 2)}
                  </div>
                  <span
                    className="text-sm font-black"
                    style={{ fontFamily: "'Bungee', sans-serif", color: "#2B0A5A" }}
                  >
                    {sym}
                  </span>
                </div>
                <span className="text-sm font-black text-green-600">
                  {d.cmp > 0 ? `₹${d.cmp.toFixed(2)}` : "—"}
                </span>
              </div>
              <RiskGateTrigger symbol={sym} cmp={d.cmp} variant="panel" />
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ── Terminal Shell ───────────────────────────────────────── */
function TerminalShell({ onHome }) {
  const [activeTab, setActiveTab] = useState("terminal");
  const { marketData, connectionStatus } = useInstitutionalFeed();
  const isConnected = connectionStatus === "connected";

  /* Apply landing-mode (cream) body class for the terminal too */
  useEffect(() => {
    document.body.classList.add("landing-mode");
    document.body.classList.remove("terminal-mode");
    return () => document.body.classList.remove("landing-mode");
  }, []);

  return (
    <div
      className="flex h-screen overflow-hidden"
      style={{ background: "#F2E8E0", fontFamily: "'Inter', sans-serif" }}
    >
      {/* ── White Sidebar ────────────────────────────────── */}
      <aside
        className="flex flex-col items-center py-4 gap-1 w-16 flex-shrink-0 border-r"
        style={{ background: "#FFFFFF", borderColor: "#E8DDD5" }}
      >
        {/* Home button */}
        <button
          onClick={onHome}
          title="Back to Home"
          className="w-10 h-10 rounded-2xl flex items-center justify-center text-white font-black mb-4 hover:scale-105 transition-transform cursor-pointer"
          style={{
            background: "#F6851B",
            boxShadow: "0 4px 14px rgba(246,133,27,0.4)",
            fontFamily: "'Bungee', sans-serif",
            fontSize: "16px",
          }}
        >
          Q
        </button>

        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            title={tab.label}
            className="relative flex flex-col items-center justify-center w-11 h-11 rounded-2xl text-xl transition-all duration-150 group cursor-pointer"
            style={
              activeTab === tab.id
                ? { background: "#FFF4EC", color: "#F6851B", boxShadow: "0 2px 8px rgba(246,133,27,0.2)" }
                : { color: "#C0B0A8" }
            }
          >
            <span>{tab.icon}</span>
            {/* Active indicator */}
            {activeTab === tab.id && (
              <span
                className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full"
                style={{ background: "#F6851B" }}
              />
            )}
            {/* Tooltip */}
            <span
              className="absolute left-14 whitespace-nowrap px-2 py-1 rounded-xl text-[10px] font-bold tracking-widest opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-lg"
              style={{ background: "#2B0A5A", color: "white", fontFamily: "'Bungee', sans-serif" }}
            >
              {tab.label}
            </span>
          </button>
        ))}
      </aside>

      {/* ── Main Content ─────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* Header — white, MetaMask nav style */}
        <header
          className="flex-shrink-0 flex items-center justify-between px-6 py-3 border-b"
          style={{ background: "#FFFFFF", borderColor: "#E8DDD5" }}
        >
          <div className="flex items-center gap-2">
            <div>
              <div
                className="font-black tracking-tight"
                style={{ fontFamily: "'Bungee', sans-serif", color: "#2B0A5A", fontSize: "15px" }}
              >
                QUANTEDGE V2
              </div>
              <div className="text-[9px] tracking-widest text-gray-400 uppercase">
                {TABS.find((t) => t.id === activeTab)?.label} · Institutional Terminal
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Live Framework */}
            <span
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[9px] font-bold tracking-widest border"
              style={{ background: "#F0FDF4", borderColor: "#BBF7D0", color: "#16A34A" }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 glow-green" />
              LIVE FRAMEWORK
            </span>

            {/* Connection */}
            <span
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[9px] font-bold tracking-widest border"
              style={
                isConnected
                  ? { background: "#FFF4EC", borderColor: "rgba(246,133,27,0.25)", color: "#F6851B" }
                  : { background: "#FEF2F2", borderColor: "#FECACA", color: "#DC2626" }
              }
            >
              <span
                className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${!isConnected ? "animate-pulse" : ""}`}
                style={{
                  background: isConnected ? "#F6851B" : "#EF4444",
                  boxShadow: isConnected ? "0 0 6px rgba(246,133,27,0.8)" : "none",
                }}
              />
              {isConnected ? "CONNECTED" : "OFFLINE"}
            </span>

            {/* Capital — dark purple pill */}
            <span
              className="px-3 py-1.5 rounded-full text-[9px] font-black tracking-widest"
              style={{ background: "#2B0A5A", color: "white", fontFamily: "'Bungee', sans-serif" }}
            >
              ₹3,500
            </span>

            {/* Version */}
            <span
              className="px-2.5 py-1.5 rounded-full text-[9px] font-bold tracking-widest border"
              style={{ borderColor: "rgba(246,133,27,0.25)", color: "#F6851B", background: "#FFF4EC" }}
            >
              V2.0
            </span>
          </div>
        </header>

        {/* Risk rules sub-bar */}
        <div
          className="flex-shrink-0 flex items-center gap-6 px-6 py-2 border-b overflow-x-auto"
          style={{ background: "#FDFAF8", borderColor: "#E8DDD5" }}
        >
          {[
            { label: "CAPITAL",      val: "₹3,500"       },
            { label: "MAX RISK",     val: "1% · ₹35"     },
            { label: "STOP LOSS",    val: "5%"            },
            { label: "CASH RESERVE", val: "30% · ₹1,050" },
            { label: "DEPLOYABLE",   val: "₹2,450"       },
          ].map(({ label, val }) => (
            <div key={label} className="flex items-center gap-1.5 shrink-0">
              <span className="text-[9px] text-gray-400 tracking-widest uppercase font-medium">{label}</span>
              <span
                className="text-[9px] font-black tracking-wider"
                style={{ color: "#F6851B", fontFamily: "'Bungee', sans-serif" }}
              >
                {val}
              </span>
            </div>
          ))}
        </div>

        {/* Tab content */}
        <main className="flex-1 min-h-0 overflow-hidden" style={{ background: "#F2E8E0" }}>
          {activeTab === "terminal"  && <div className="h-full flex flex-col p-3"><ScreenerGrid /></div>}
          {activeTab === "charts"    && <ChartsTab   marketData={marketData} />}
          {activeTab === "riskdesk"  && <RiskDeskTab marketData={marketData} />}
        </main>
      </div>
    </div>
  );
}

/* ── Root App ─────────────────────────────────────────────── */
export default function App() {
  const [page, setPage] = useState("landing");

  if (page === "landing") return <LandingPage onLaunch={() => setPage("terminal")} />;
  return <TerminalShell onHome={() => setPage("landing")} />;
}
