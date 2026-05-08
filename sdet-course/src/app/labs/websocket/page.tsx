"use client";

import * as React from "react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

interface Event {
  seq: number;
  ts: number;
  data: { price: number; size: number; side: "buy" | "sell" };
}

interface ConsumerState {
  lastSeq: number;
  detected: { duplicates: number; gaps: number; resets: number; stale: number };
  freshnessMs: number;
}

export default function WebSocketLab() {
  const [running, setRunning] = React.useState(false);
  const [events, setEvents] = React.useState<Event[]>([]);
  const [consumer, setConsumer] = React.useState<ConsumerState>({
    lastSeq: 0,
    detected: { duplicates: 0, gaps: 0, resets: 0, stale: 0 },
    freshnessMs: 0,
  });
  const [chaos, setChaos] = React.useState({
    duplicate: false,
    drop: false,
    stall: false,
    reorder: false,
  });

  const seqRef = React.useRef(0);
  const tickRef = React.useRef<ReturnType<typeof setInterval> | null>(null);

  const reset = () => {
    if (tickRef.current) clearInterval(tickRef.current);
    tickRef.current = null;
    seqRef.current = 0;
    setEvents([]);
    setConsumer({
      lastSeq: 0,
      detected: { duplicates: 0, gaps: 0, resets: 0, stale: 0 },
      freshnessMs: 0,
    });
    setRunning(false);
  };

  React.useEffect(() => {
    if (!running) return;
    tickRef.current = setInterval(() => {
      const now = Date.now();
      const r = (n: number) => Math.floor(Math.random() * n);
      // Stall: don't emit but freshness should rise
      if (chaos.stall && Math.random() < 0.5) {
        setConsumer((c) => ({ ...c, freshnessMs: now - (events.at(-1)?.ts ?? now) }));
        return;
      }
      seqRef.current += 1;
      const newEvent: Event = {
        seq: seqRef.current,
        ts: now,
        data: {
          price: 64200 + r(20) - 10,
          size: 1 + r(5),
          side: Math.random() > 0.5 ? "buy" : "sell",
        },
      };

      const batch: Event[] = [newEvent];
      if (chaos.duplicate && Math.random() < 0.3) {
        batch.push({ ...newEvent });
      }
      if (chaos.drop && Math.random() < 0.3) {
        seqRef.current += 1; // skip a seq number
      }
      if (chaos.reorder && Math.random() < 0.3 && batch.length > 0) {
        // swap with last event
        const lastEvent = events.at(-1);
        if (lastEvent) {
          const reorderedNext: Event = {
            ...newEvent,
            seq: lastEvent.seq, // simulate out-of-order
          };
          batch[0] = reorderedNext;
        }
      }
      setEvents((prev) => {
        const next = [...prev, ...batch].slice(-30);
        // Update consumer based on latest event(s)
        let { lastSeq, detected, freshnessMs } = consumer;
        for (const e of batch) {
          if (e.seq === lastSeq) detected = { ...detected, duplicates: detected.duplicates + 1 };
          else if (e.seq > lastSeq + 1) {
            detected = { ...detected, gaps: detected.gaps + (e.seq - lastSeq - 1) };
            lastSeq = e.seq;
          } else if (e.seq < lastSeq) {
            detected = { ...detected, resets: detected.resets + 1 };
          } else {
            lastSeq = e.seq;
          }
        }
        freshnessMs = now - (batch.at(-1)?.ts ?? now);
        setConsumer({ lastSeq, detected, freshnessMs });
        return next;
      });
    }, 700);

    return () => {
      if (tickRef.current) clearInterval(tickRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, chaos]);

  const stale = consumer.freshnessMs > 2500;

  return (
    <div className="container py-12" data-testid="websocket-lab">
      <h1 className="text-3xl font-semibold tracking-tight">WebSocket stream simulator</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        Simulate a real-time trade tape. Inject duplicates, gaps, reordering and stalls; watch the
        consumer detect and report each anomaly.
      </p>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Button onClick={() => setRunning((r) => !r)} data-testid="ws-run">
          {running ? "Pause" : "Start"}
        </Button>
        <Button variant="outline" onClick={reset} data-testid="ws-reset">
          Reset
        </Button>
        <div className="flex flex-wrap gap-2 text-sm">
          {(["duplicate", "drop", "stall", "reorder"] as const).map((k) => (
            <label key={k} className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-2 py-1">
              <input
                type="checkbox"
                checked={chaos[k]}
                onChange={(e) => setChaos((c) => ({ ...c, [k]: e.target.checked }))}
                data-testid={`ws-chaos-${k}`}
              />
              <span className="text-xs uppercase tracking-wider">{k}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div className="rounded-lg border border-border bg-card p-4 text-sm">
          <h2 className="mb-2 text-sm font-semibold">Stream</h2>
          <ul className="space-y-1 font-mono text-xs" data-testid="ws-stream">
            {events.length === 0 && <li className="text-muted-foreground">Press Start.</li>}
            {events.slice(-12).map((e, i) => (
              <li key={`${e.seq}-${i}`} className="flex justify-between">
                <span className="text-muted-foreground">#{e.seq}</span>
                <span>{e.data.side} {e.data.size} @ {e.data.price}</span>
                <span className="text-muted-foreground">+{Date.now() - e.ts}ms</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-lg border border-border bg-card p-4 text-sm">
          <h2 className="mb-2 text-sm font-semibold">Consumer state</h2>
          <ul className="space-y-2 font-mono text-xs">
            <li className="flex justify-between">
              <span>last seq</span>
              <span data-testid="ws-last-seq">{consumer.lastSeq}</span>
            </li>
            <li className="flex justify-between">
              <span>duplicates</span>
              <span data-testid="ws-dup">{consumer.detected.duplicates}</span>
            </li>
            <li className="flex justify-between">
              <span>gaps detected</span>
              <span data-testid="ws-gaps">{consumer.detected.gaps}</span>
            </li>
            <li className="flex justify-between">
              <span>seq resets</span>
              <span data-testid="ws-resets">{consumer.detected.resets}</span>
            </li>
            <li className="flex justify-between">
              <span>freshness</span>
              <span className="flex items-center gap-2">
                {consumer.freshnessMs}ms
                <Badge variant={stale ? "danger" : "success"}>
                  {stale ? "STALE" : "fresh"}
                </Badge>
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
