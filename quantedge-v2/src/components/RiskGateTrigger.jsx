/**
 * RiskGateTrigger — MetaMask-themed
 *
 * variant="compact"  → small inline version (for table rows etc.)
 * variant="panel"    → full MetaMask swap-box execution panel
 *
 * Color system matches MetaMask landing:
 *  orange  #F6851B  CTA button
 *  purple  #2B0A5A  headers
 *  cream   #F2E8E0  bg
 *  white   #FFFFFF  card bg
 */

import { useState } from "react";

const TOTAL_CAPITAL   = 3500;
const MAX_RISK_PCT    = 0.01;
const STOP_LOSS_PCT   = 0.05;
const MAX_DEPLOYABLE  = TOTAL_CAPITAL * 0.70;
const API_URL         = "http://localhost:8000/api/execute_trade";

export function RiskGateTrigger({ symbol, cmp, variant = "compact" }) {
  const [status, setStatus] = useState("idle");

  if (!cmp || cmp <= 0)
    return <span className="text-xs text-gray-400">NO PRICE</span>;

  const maxRiskRupees    = TOTAL_CAPITAL * MAX_RISK_PCT;
  const stopLossPrice    = parseFloat((cmp * (1 - STOP_LOSS_PCT)).toFixed(2));
  const riskPerShare     = cmp - stopLossPrice;
  const maxShares        = riskPerShare > 0 ? Math.floor(maxRiskRupees / riskPerShare) : 0;
  const requiredCapital  = parseFloat((maxShares * cmp).toFixed(2));
  const reserveViolation = requiredCapital > MAX_DEPLOYABLE;

  const handleDeploy = async () => {
    if (reserveViolation || status !== "idle") return;
    setStatus("deploying");
    const payload = { symbol, order_type: "CNC", quantity: maxShares, limit_price: cmp, gtt_stop_loss: stopLossPrice };
    try {
      const res = await fetch(API_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setStatus("done");
    } catch (err) {
      console.error("Trade execution error:", err);
      setStatus("error");
      setTimeout(() => setStatus("idle"), 3000);
    }
  };

  /* ── COMPACT ──────────────────────────────────────────── */
  if (variant === "compact") {
    return (
      <div className="flex flex-col gap-0.5 min-w-[160px]">
        <div className="flex gap-2 text-[9px] text-gray-400 mb-1">
          <span>SL ₹{stopLossPrice}</span>
          <span className="text-gray-300">|</span>
          <span>{maxShares} sh</span>
          <span className="text-gray-300">|</span>
          <span className={requiredCapital > MAX_DEPLOYABLE ? "text-red-500" : "text-gray-500"}>
            ₹{requiredCapital.toLocaleString("en-IN")}
          </span>
        </div>
        {reserveViolation ? (
          <div className="flex items-center gap-1 px-2 py-1 rounded-full border border-red-200 bg-red-50">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
            <span className="text-[9px] font-bold text-red-600 tracking-widest">VIOLATION</span>
          </div>
        ) : status === "done" ? (
          <div className="px-2 py-1 rounded-full border border-green-200 bg-green-50">
            <span className="text-[9px] font-bold text-green-700 tracking-widest">✓ DEPLOYED</span>
          </div>
        ) : status === "error" ? (
          <div className="px-2 py-1 rounded-full border border-orange-200 bg-orange-50">
            <span className="text-[9px] font-bold text-orange-600 tracking-widest">✗ FAILED</span>
          </div>
        ) : (
          <button
            onClick={handleDeploy}
            disabled={status === "deploying"}
            className={`px-3 py-1.5 rounded-full text-[10px] font-black tracking-widest transition-all duration-150
              ${status === "deploying"
                ? "bg-orange-100 text-orange-400 cursor-wait"
                : "bg-[#F6851B] text-white hover:bg-[#e07716] active:scale-95 cursor-pointer shadow-sm"
              }`}
          >
            {status === "deploying" ? "SENDING…" : "⚡ DEPLOY"}
          </button>
        )}
      </div>
    );
  }

  /* ── PANEL (MetaMask swap box) ────────────────────────── */
  return (
    <div className="flex flex-col gap-3">
      {/* Title */}
      <div className="flex items-center justify-between">
        <span
          className="text-sm font-black tracking-widest"
          style={{ fontFamily: "'Bungee', sans-serif", color: "#2B0A5A" }}
        >
          EXECUTION PANEL
        </span>
        <span
          className="px-3 py-1 rounded-full text-[9px] font-black tracking-widest border"
          style={{ background: "#FFF4EC", color: "#F6851B", borderColor: "#F6851B40" }}
        >
          CNC · NSE
        </span>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-2">
        {[
          { label: "ENTRY (CMP)",   val: `₹${cmp.toFixed(2)}`,                           color: "#1A1A1A"  },
          { label: "STOP LOSS",     val: `₹${stopLossPrice}`,                              color: "#EF4444"  },
          { label: "RISK / TRADE",  val: `₹${maxRiskRupees.toFixed(0)}`,                  color: "#F6851B"  },
          { label: "POSITION SIZE", val: `${maxShares} shares`,                            color: "#16A34A"  },
          { label: "CAPITAL REQD",  val: `₹${requiredCapital.toLocaleString("en-IN")}`,   color: requiredCapital > MAX_DEPLOYABLE ? "#EF4444" : "#1A1A1A" },
          { label: "MAX DEPLOY",    val: `₹${MAX_DEPLOYABLE.toLocaleString("en-IN")}`,    color: "#6B7280"  },
        ].map(({ label, val, color }) => (
          <div
            key={label}
            className="flex flex-col gap-0.5 rounded-xl px-3 py-2.5 border"
            style={{ background: "#F9F5F1", borderColor: "#E8DDD5" }}
          >
            <span className="text-[8px] tracking-widest font-bold text-gray-400 uppercase">{label}</span>
            <span className="text-sm font-black" style={{ color }}>{val}</span>
          </div>
        ))}
      </div>

      {/* Reserve violation */}
      {reserveViolation && (
        <div
          className="flex items-center gap-2 px-3 py-2 rounded-2xl border"
          style={{ background: "#FEF2F2", borderColor: "#FECACA" }}
        >
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          <span className="text-xs font-bold text-red-600 tracking-widest">
            RESERVE VIOLATION — EXCEEDS MAX DEPLOYABLE
          </span>
        </div>
      )}

      {/* DEPLOY button */}
      {status === "done" ? (
        <div
          className="w-full py-4 rounded-2xl border flex items-center justify-center"
          style={{ background: "#F0FDF4", borderColor: "#BBF7D0" }}
        >
          <span className="text-base font-black text-green-700 tracking-widest" style={{ fontFamily: "'Bungee', sans-serif" }}>
            ✓ ORDER DEPLOYED
          </span>
        </div>
      ) : status === "error" ? (
        <div
          className="w-full py-4 rounded-2xl border flex items-center justify-center"
          style={{ background: "#FEF2F2", borderColor: "#FECACA" }}
        >
          <span className="text-sm font-black text-red-600 tracking-widest" style={{ fontFamily: "'Bungee', sans-serif" }}>
            ✗ EXECUTION FAILED — RETRY
          </span>
        </div>
      ) : (
        <button
          onClick={handleDeploy}
          disabled={reserveViolation || status === "deploying"}
          className={`
            w-full py-4 rounded-2xl text-base font-black tracking-[0.12em] uppercase
            transition-all duration-150 active:scale-[0.98]
          `}
          style={
            reserveViolation
              ? { background: "#E8DDD5", color: "#B0A099", cursor: "not-allowed" }
              : status === "deploying"
                ? { background: "#F6851B99", color: "white", cursor: "wait" }
                : {
                    background: "#F6851B",
                    color: "white",
                    cursor: "pointer",
                    fontFamily: "'Bungee', sans-serif",
                    boxShadow: "0 8px 24px rgba(246,133,27,0.35)",
                  }
          }
        >
          {status === "deploying" ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-2 h-2 rounded-full bg-white animate-ping" />
              SENDING ORDER…
            </span>
          ) : (
            `⚡ DEPLOY ${symbol}`
          )}
        </button>
      )}

      <p className="text-[9px] text-gray-400 text-center tracking-widest">
        ⚠ FOR EDUCATIONAL USE ONLY · NOT FINANCIAL ADVICE
      </p>
    </div>
  );
}
