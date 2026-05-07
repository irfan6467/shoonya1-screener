/**
 * LandingPage — MetaMask-inspired landing page for Quantedge V2
 *
 * Design reference: metamask.io
 * - Warm cream background #F2E8E0
 * - Bungee display font for hero heading
 * - Deep purple #2B114A heading colour
 * - Orange accent #F6851B
 * - White navbar with shadow on scroll
 * - Fox geometric ear shapes rising from bottom of hero
 * - Floating trading card (like MetaMask wallet card)
 * - Three-dot scroll indicator (right side)
 * - UPDATES toast (bottom-left, dismissible)
 * - Feature cards below hero
 */

import { useEffect, useRef, useState, useCallback } from "react";
import { FoxEars, FoxHead } from "../components/FoxMascot";

/* ── scroll spy hook ─────────────────────────────────────── */
function useScrollSpy(refs) {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const handler = () => {
      const scrollY = window.scrollY;
      const winH = window.innerHeight;
      let idx = 0;
      refs.forEach((ref, i) => {
        if (ref.current && ref.current.offsetTop <= scrollY + winH * 0.5) idx = i;
      });
      setActive(idx);
    };
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, [refs]);
  return active;
}

/* ── intersection observer for section fade-ins ──────────── */
function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll("[data-reveal]");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("slide-up");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

/* ── components ──────────────────────────────────────────── */
const NAV_LINKS = ["Features", "Terminal", "Risk Engine", "Analytics"];

function Navbar({ onLaunch, scrolled }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 bg-white ${
        scrolled ? "nav-scrolled" : ""
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-2 select-none">
          <div className="w-9 h-9 flex items-center justify-center">
            <svg viewBox="0 0 36 36" width="36" height="36">
              {/* Q logo — geometric fox-ear style */}
              <rect width="36" height="36" rx="8" fill="#F6851B" />
              <text
                x="18" y="26"
                textAnchor="middle"
                fontFamily="'Bungee', sans-serif"
                fontSize="22"
                fill="white"
              >Q</text>
            </svg>
          </div>
          <div>
            <div
              className="text-sm font-black tracking-tight"
              style={{ fontFamily: "'Bungee', sans-serif", color: "#1A1A1A", lineHeight: 1 }}
            >
              Quantedge
            </div>
            <div className="text-[9px] tracking-widest text-gray-400 uppercase">V2</div>
          </div>
        </div>

        {/* Nav links */}
        <div className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <a
              key={link}
              href="#"
              className="text-sm font-semibold text-gray-700 hover:text-[#F6851B] transition-colors"
            >
              {link}
            </a>
          ))}
        </div>

        {/* Right */}
        <div className="flex items-center gap-3">
          {/* Globe icon */}
          <button className="hidden md:flex w-9 h-9 rounded-full border border-gray-200 items-center justify-center text-gray-500 hover:border-gray-400 transition-colors text-sm">
            🌐
          </button>
          <button
            onClick={onLaunch}
            className="px-5 py-2.5 bg-black text-white text-xs font-black tracking-widest rounded-full hover:bg-[#F6851B] transition-all duration-200 shadow-sm"
          >
            LAUNCH TERMINAL
          </button>
          {/* Mobile hamburger */}
          <button
            className="md:hidden w-9 h-9 flex flex-col items-center justify-center gap-1.5"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            <span className="w-5 h-0.5 bg-black rounded" />
            <span className="w-5 h-0.5 bg-black rounded" />
            <span className="w-3 h-0.5 bg-black rounded" />
          </button>
        </div>
      </div>
      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 px-6 py-4 flex flex-col gap-3">
          {NAV_LINKS.map((link) => (
            <a key={link} href="#" className="text-sm font-semibold text-gray-700">
              {link}
            </a>
          ))}
        </div>
      )}
    </nav>
  );
}

/* Floating trading card — like MetaMask's wallet card */
function TradingCard() {
  return (
    <div
      className="float-card select-none"
      style={{
        transform: "rotate(-6deg)",
        transformOrigin: "center center",
        willChange: "transform",
      }}
    >
      <div
        className="w-64 rounded-2xl overflow-hidden shadow-2xl"
        style={{ background: "#1A1A1A", color: "white" }}
      >
        {/* Card header */}
        <div className="flex items-center justify-between px-4 pt-4 pb-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-gray-300">Account 1</span>
            <span className="text-gray-600 text-xs">▼</span>
          </div>
          <div className="flex items-center gap-2">
            <button className="w-7 h-7 rounded-full border border-gray-700 flex items-center justify-center text-[10px] text-gray-400">⧉</button>
            <button className="w-7 h-7 rounded-full border border-gray-700 flex items-center justify-center text-[10px] text-gray-400">🔔</button>
          </div>
        </div>

        {/* Balance */}
        <div className="px-4 py-3">
          <div className="text-3xl font-black tracking-tight" style={{ fontFamily: "'Inter', sans-serif" }}>
            ₹3,500
          </div>
          <div className="text-xs text-red-400 mt-0.5 font-mono">
            -₹16.10 (-0.21%)
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex justify-around px-4 py-3 border-t border-gray-800">
          {[
            { icon: "₹", label: "Buy" },
            { icon: "⇄", label: "Swap" },
            { icon: "↑", label: "Deploy" },
            { icon: "↙", label: "Receive" },
          ].map(({ icon, label }) => (
            <div key={label} className="flex flex-col items-center gap-1">
              <div className="w-9 h-9 rounded-full bg-gray-800 flex items-center justify-center text-sm text-gray-300">
                {icon}
              </div>
              <span className="text-[9px] text-gray-500">{label}</span>
            </div>
          ))}
        </div>

        {/* Holdings */}
        <div className="border-t border-gray-800">
          <div className="flex gap-4 px-4 py-2 text-[10px] font-bold text-gray-500 tracking-wider border-b border-gray-800">
            <span className="text-white border-b-2 border-[#F6851B] pb-1">Stocks</span>
            <span>Options</span>
            <span>Futures</span>
            <span>NFTs</span>
          </div>
          <div className="flex items-center justify-between px-4 py-2.5">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-blue-600 text-white text-[9px] flex items-center justify-center font-bold">R</div>
              <div>
                <div className="text-xs font-bold">RELIANCE</div>
                <div className="text-[9px] text-gray-500">2.42 shares</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs font-bold">₹2,988.30</div>
              <div className="text-[9px] text-red-400">-0.24%</div>
            </div>
          </div>
          <div className="flex items-center justify-between px-4 py-2.5 border-t border-gray-800">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-[#F6851B] text-white text-[9px] flex items-center justify-center font-bold">T</div>
              <div>
                <div className="text-xs font-bold">TCS</div>
                <div className="text-[9px] text-gray-500">0.31 shares</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs font-bold">₹511.70</div>
              <div className="text-[9px] text-green-400">+0.00%</div>
            </div>
          </div>
        </div>

        {/* Fox at bottom */}
        <div className="flex justify-center py-2 bg-[#1A1A1A]">
          <FoxHead />
        </div>
      </div>
    </div>
  );
}

/* Three-dot scroll indicator */
function ScrollIndicator({ active, total }) {
  return (
    <div className="fixed right-6 top-1/2 -translate-y-1/2 z-40 flex flex-col items-center gap-2">
      <div className="flex flex-col items-center gap-2 px-2 py-3 rounded-full bg-gray-900/20 backdrop-blur-sm">
        {Array.from({ length: total }).map((_, i) => (
          <div
            key={i}
            className={`scroll-dot rounded-full transition-all duration-300 ${
              i === active
                ? "w-2.5 h-2.5 bg-gray-900"
                : "w-2 h-2 bg-gray-400/60"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

/* Updates toast */
function UpdatesToast({ onDismiss }) {
  return (
    <div className="fixed bottom-5 left-5 z-50 fade-in-slow">
      <div className="flex items-center gap-3 px-4 py-3 bg-white rounded-full shadow-lg border border-gray-200 max-w-xs">
        <span className="text-[10px] font-black tracking-widest text-gray-500">UPDATES</span>
        <span className="text-xs text-gray-700 truncate">Quantedge V2 Terminal is now live…</span>
        <button onClick={onDismiss} className="text-gray-400 hover:text-gray-600 flex-shrink-0 text-sm leading-none">×</button>
      </div>
    </div>
  );
}

/* Feature card */
function FeatureCard({ icon, title, desc, delay = "" }) {
  return (
    <div
      data-reveal
      className={`opacity-0 bg-white rounded-3xl p-8 border border-gray-100 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 ${delay}`}
    >
      <div className="text-4xl mb-5">{icon}</div>
      <h3
        className="text-2xl font-black mb-3 text-gray-900 leading-tight"
        style={{ fontFamily: "'Bungee', sans-serif" }}
      >
        {title}
      </h3>
      <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
    </div>
  );
}

/* ── Main Landing Page ───────────────────────────────────── */
export default function LandingPage({ onLaunch }) {
  const [scrolled, setScrolled] = useState(false);
  const [toastVisible, setToastVisible] = useState(true);

  const heroRef    = useRef(null);
  const featRef    = useRef(null);
  const ctaRef     = useRef(null);
  const sectionRefs = [heroRef, featRef, ctaRef];
  const activeSection = useScrollSpy(sectionRefs);
  useReveal();

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  // Apply landing body class
  useEffect(() => {
    document.body.classList.add("landing-mode");
    document.body.classList.remove("terminal-mode");
    return () => document.body.classList.remove("landing-mode");
  }, []);

  return (
    <div
      className="relative min-h-screen"
      style={{ background: "#F2E8E0", fontFamily: "'Inter', sans-serif" }}
    >
      <Navbar onLaunch={onLaunch} scrolled={scrolled} />
      <ScrollIndicator active={activeSection} total={3} />
      {toastVisible && <UpdatesToast onDismiss={() => setToastVisible(false)} />}

      {/* ══════════════════════ HERO SECTION ══════════════════════ */}
      <section
        ref={heroRef}
        className="relative min-h-screen flex flex-col items-center justify-start pt-24 overflow-hidden"
        style={{ background: "#F2E8E0" }}
      >
        {/* Hero text */}
        <div className="relative z-10 text-center px-4 mt-12 md:mt-16">
          {/* Line 1 */}
          <div
            className="slide-up overflow-hidden"
            style={{
              fontFamily: "'Bungee', sans-serif",
              fontSize: "clamp(72px, 13vw, 180px)",
              lineHeight: 0.9,
              color: "#2B0A5A",
              letterSpacing: "-0.01em",
            }}
          >
            YOUR
          </div>

          {/* Line 2 */}
          <div
            className="slide-up-delay-1 overflow-hidden"
            style={{
              fontFamily: "'Bungee', sans-serif",
              fontSize: "clamp(72px, 13vw, 180px)",
              lineHeight: 0.9,
              color: "#2B0A5A",
              letterSpacing: "-0.01em",
            }}
          >
            EDGE IN
          </div>

          {/* Line 3 — larger, full-width */}
          <div
            className="slide-up-delay-2 overflow-hidden"
            style={{
              fontFamily: "'Bungee', sans-serif",
              fontSize: "clamp(64px, 14vw, 200px)",
              lineHeight: 0.88,
              color: "#2B0A5A",
              letterSpacing: "-0.01em",
            }}
          >
            MARKETS
          </div>

          {/* CTA button */}
          <div className="slide-up-delay-3 mt-10 flex justify-center">
            <button
              onClick={onLaunch}
              className="px-10 py-4 bg-black text-white text-sm font-black tracking-widest rounded-full hover:bg-[#F6851B] transition-all duration-300 shadow-lg hover:shadow-xl hover:shadow-orange-200 hover:scale-105"
            >
              LAUNCH TERMINAL
            </button>
          </div>
        </div>

        {/* Fox ears + head */}
        <div className="relative w-full flex justify-center items-end flex-1 mt-8" style={{ minHeight: "380px" }}>
          {/* Floating trading card — positioned left of fox */}
          <div
            className="absolute hidden lg:block fade-in-slow"
            style={{ left: "52%", top: "10px", zIndex: 20 }}
          >
            <TradingCard />
          </div>

          {/* Fox ears geometry from bottom */}
          <div className="absolute bottom-0 left-0 right-0">
            <FoxEars />
          </div>
        </div>
      </section>

      {/* ══════════════════════ FEATURES SECTION ══════════════════ */}
      <section
        ref={featRef}
        className="relative py-24 px-6"
        style={{ background: "#F2E8E0" }}
      >
        <div className="max-w-6xl mx-auto">
          {/* Section heading */}
          <div data-reveal className="opacity-0 text-center mb-16">
            <h2
              className="text-5xl md:text-7xl font-black text-gray-900 mb-4"
              style={{ fontFamily: "'Bungee', sans-serif", color: "#2B0A5A" }}
            >
              THE EVERYTHING
            </h2>
            <h2
              className="text-5xl md:text-7xl font-black"
              style={{ fontFamily: "'Bungee', sans-serif", color: "#F6851B" }}
            >
              TERMINAL
            </h2>
            <p className="text-gray-500 mt-4 text-lg max-w-xl mx-auto">
              Institutional-grade risk management and live market execution in one unified workspace.
            </p>
          </div>

          {/* Feature cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FeatureCard
              icon="⚡"
              title="LIVE SCREENER"
              desc="Real-time WebSocket market data. CMP flash alerts, RSI signals, and volume surge detection across NSE micro-caps."
            />
            <FeatureCard
              icon="📈"
              title="TRADINGVIEW CHARTS"
              desc="Institutional-grade candlestick charts with 5-min bars, live tick updates, and orange crosshair for precision entries."
            />
            <FeatureCard
              icon="🛡"
              title="RISK GATE"
              desc="Hard-coded desk rules. 1% max risk, 5% stop-loss, 30% cash reserve. Every trade auto-sized to your capital limits."
            />
          </div>
        </div>
      </section>

      {/* ══════════════════════ CTA SECTION ═══════════════════════ */}
      <section
        ref={ctaRef}
        className="relative py-32 px-6 overflow-hidden"
        style={{ background: "#2B0A5A" }}
      >
        {/* Background fox ears decoration */}
        <div className="absolute bottom-0 left-0 right-0 opacity-20">
          <FoxEars />
        </div>

        <div className="relative z-10 max-w-3xl mx-auto text-center">
          <div data-reveal className="opacity-0">
            <h2
              className="text-5xl md:text-8xl font-black text-white mb-8 leading-[0.9]"
              style={{ fontFamily: "'Bungee', sans-serif" }}
            >
              YOUR HOME
              <br />
              <span style={{ color: "#F6851B" }}>IN TRADING</span>
            </h2>
            <p className="text-purple-300 text-lg mb-10 max-w-lg mx-auto">
              Deploy capital in seconds. With institutional-grade precision and a zero-compromise risk gate.
            </p>
            <button
              onClick={onLaunch}
              className="px-12 py-5 bg-[#F6851B] text-white text-sm font-black tracking-widest rounded-full hover:bg-white hover:text-black transition-all duration-300 shadow-2xl shadow-orange-900/50 hover:scale-105"
            >
              LAUNCH TERMINAL NOW
            </button>

            {/* Meta info */}
            <div className="mt-10 flex items-center justify-center gap-8 text-purple-400 text-xs tracking-widest">
              <span>NSE · BSE</span>
              <span className="w-1 h-1 rounded-full bg-purple-600" />
              <span>MICRO-CAP FOCUS</span>
              <span className="w-1 h-1 rounded-full bg-purple-600" />
              <span>RISK GATE ACTIVE</span>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════ FOOTER ════════════════════════════ */}
      <footer className="py-8 px-6 bg-[#1A0A30] text-center">
        <div className="flex flex-col md:flex-row items-center justify-between max-w-6xl mx-auto gap-4">
          <div className="flex items-center gap-2">
            <div
              className="text-sm font-black text-white"
              style={{ fontFamily: "'Bungee', sans-serif" }}
            >
              Quantedge V2
            </div>
            <span className="text-[10px] text-purple-500 tracking-widest">INSTITUTIONAL TERMINAL</span>
          </div>
          <div className="text-[10px] text-purple-600 tracking-widest">
            ⚠ FOR EDUCATIONAL USE ONLY · NOT FINANCIAL ADVICE · TRADE AT YOUR OWN RISK
          </div>
          <div className="flex items-center gap-4 text-[11px] text-purple-500">
            {["Features", "Terminal", "Risk Engine", "Analytics"].map((l) => (
              <a key={l} href="#" className="hover:text-white transition-colors">{l}</a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
