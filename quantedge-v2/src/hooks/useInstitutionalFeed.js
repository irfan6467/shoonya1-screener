/**
 * NODE 1: useInstitutionalFeed
 * WebSocket hook connecting to ws://localhost:8000/ws/live_feed
 * - Exponential backoff reconnection
 * - Force 'disconnected' if no tick received in 2000ms
 */

import { useState, useEffect, useRef, useCallback } from "react";

const WS_URL = "ws://localhost:8000/ws/live_feed";
const STALE_TIMEOUT_MS = 2000;
const MAX_BACKOFF_MS = 30000;

export function useInstitutionalFeed() {
  const [marketData, setMarketData] = useState({});
  // { [symbol]: { cmp, volume, rsi, ema, prevCmp } }

  const [connectionStatus, setConnectionStatus] = useState("disconnected");
  const [lastTickTime, setLastTickTime] = useState(null);

  const wsRef = useRef(null);
  const staleTimerRef = useRef(null);
  const reconnectTimerRef = useRef(null);
  const attemptRef = useRef(0);
  const mountedRef = useRef(true);

  const resetStaleTimer = useCallback(() => {
    if (staleTimerRef.current) clearTimeout(staleTimerRef.current);
    staleTimerRef.current = setTimeout(() => {
      if (mountedRef.current) {
        setConnectionStatus("disconnected");
      }
    }, STALE_TIMEOUT_MS);
  }, []);

  const connect = useCallback(() => {
    if (!mountedRef.current) return;

    // Close any existing socket
    if (wsRef.current) {
      wsRef.current.onclose = null;
      wsRef.current.close();
    }

    try {
      const ws = new WebSocket(WS_URL);
      wsRef.current = ws;

      ws.onopen = () => {
        if (!mountedRef.current) return;
        attemptRef.current = 0;
        setConnectionStatus("connected");
        resetStaleTimer();
      };

      ws.onmessage = (event) => {
        if (!mountedRef.current) return;
        try {
          const payload = JSON.parse(event.data);
          // Expected payload: { symbol, cmp, volume, rsi, ema }
          // or array: [{ symbol, cmp, volume, rsi, ema }, ...]
          const ticks = Array.isArray(payload) ? payload : [payload];

          setMarketData((prev) => {
            const next = { ...prev };
            for (const tick of ticks) {
              const { symbol, cmp, volume, rsi, ema } = tick;
              if (!symbol) continue;
              next[symbol] = {
                cmp: parseFloat(cmp ?? 0),
                volume: parseInt(volume ?? 0, 10),
                rsi: parseFloat(rsi ?? 0),
                ema: parseFloat(ema ?? 0),
                prevCmp: prev[symbol]?.cmp ?? parseFloat(cmp ?? 0),
              };
            }
            return next;
          });

          const now = Date.now();
          setLastTickTime(now);
          setConnectionStatus("connected");
          resetStaleTimer();
        } catch {
          // malformed JSON — ignore but reset stale timer
          resetStaleTimer();
        }
      };

      ws.onerror = () => {
        if (!mountedRef.current) return;
        setConnectionStatus("disconnected");
      };

      ws.onclose = () => {
        if (!mountedRef.current) return;
        setConnectionStatus("disconnected");

        // Exponential backoff reconnect
        const attempt = attemptRef.current;
        const delay = Math.min(500 * 2 ** attempt, MAX_BACKOFF_MS);
        attemptRef.current = attempt + 1;

        reconnectTimerRef.current = setTimeout(() => {
          if (mountedRef.current) connect();
        }, delay);
      };
    } catch {
      setConnectionStatus("disconnected");
      const delay = Math.min(500 * 2 ** attemptRef.current, MAX_BACKOFF_MS);
      attemptRef.current += 1;
      reconnectTimerRef.current = setTimeout(() => {
        if (mountedRef.current) connect();
      }, delay);
    }
  }, [resetStaleTimer]);

  useEffect(() => {
    mountedRef.current = true;
    connect();

    return () => {
      mountedRef.current = false;
      if (staleTimerRef.current) clearTimeout(staleTimerRef.current);
      if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current);
      if (wsRef.current) {
        wsRef.current.onclose = null;
        wsRef.current.close();
      }
    };
  }, [connect]);

  return { marketData, connectionStatus, lastTickTime };
}
