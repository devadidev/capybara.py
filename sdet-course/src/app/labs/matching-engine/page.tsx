"use client";

import * as React from "react";
import { OrderBook, type Fill, type Side } from "@/lib/orderbook";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { formatNumber } from "@/lib/utils";

interface ScenarioOrder {
  side: Side;
  price: number;
  size: number;
  label: string;
}

const SCENARIO: ScenarioOrder[] = [
  { side: "sell", price: 64205, size: 3, label: "Maker A: sell 3 @ 64,205" },
  { side: "sell", price: 64203, size: 2, label: "Maker B: sell 2 @ 64,203" },
  { side: "buy", price: 64198, size: 4, label: "Maker C: buy 4 @ 64,198" },
  { side: "buy", price: 64200, size: 1, label: "Maker D: buy 1 @ 64,200" },
  { side: "buy", price: 64205, size: 4, label: "Taker E: aggressive buy 4 @ 64,205" },
  { side: "sell", price: 64199, size: 5, label: "Taker F: aggressive sell 5 @ 64,199" },
];

export default function MatchingEngineLab() {
  const [book, setBook] = React.useState(() => new OrderBook());
  const [step, setStep] = React.useState(0);
  const [history, setHistory] = React.useState<{ event: string; fills: Fill[] }[]>([]);
  const [running, setRunning] = React.useState(false);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const advance = React.useCallback(() => {
    setStep((s) => {
      const idx = s;
      if (idx >= SCENARIO.length) return s;
      const order = SCENARIO[idx];
      const result = book.submit({ id: `s${idx + 1}`, ...order });
      setHistory((h) => [...h, { event: order.label, fills: result.fills }]);
      return idx + 1;
    });
  }, [book]);

  const reset = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
    setBook(new OrderBook());
    setStep(0);
    setHistory([]);
    setRunning(false);
  };

  React.useEffect(() => {
    if (!running) return;
    if (step >= SCENARIO.length) {
      setRunning(false);
      return;
    }
    timerRef.current = setTimeout(advance, 900);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [running, step, advance]);

  const snapshot = book.snapshot();
  const totalFills = history.reduce((acc, h) => acc + h.fills.length, 0);

  return (
    <div className="container py-12" data-testid="matching-engine-lab">
      <h1 className="text-3xl font-semibold tracking-tight">Matching engine simulator</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        Walk through a deterministic scenario step-by-step. Observe price-time priority, partial
        fills, and the conservation invariant (sum of fill sizes ≤ taker order size).
      </p>

      <div className="mt-8 flex flex-wrap gap-3">
        <Button onClick={advance} disabled={step >= SCENARIO.length} data-testid="me-step">
          Step ({step}/{SCENARIO.length})
        </Button>
        <Button
          variant="outline"
          onClick={() => setRunning((r) => !r)}
          disabled={step >= SCENARIO.length}
          data-testid="me-run"
        >
          {running ? "Pause" : "Run"}
        </Button>
        <Button variant="ghost" onClick={reset} data-testid="me-reset">
          Reset
        </Button>
        <div className="ml-auto flex items-center gap-2 text-sm text-muted-foreground">
          <Badge variant="muted">Total fills: {totalFills}</Badge>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-border bg-card p-4 font-mono text-xs">
          <h2 className="mb-2 text-sm font-semibold not-italic">Order book</h2>
          <div className="grid grid-cols-2 gap-x-4">
            <div>
              <div className="mb-1 text-[10px] uppercase text-muted-foreground">bids</div>
              <ul>
                {[...snapshot.bids]
                  .sort((a, b) => b.price - a.price)
                  .map((b) => (
                    <li key={b.price} className="flex justify-between">
                      <span className="text-success">{formatNumber(b.price)}</span>
                      <span>{formatNumber(b.size)}</span>
                    </li>
                  ))}
                {snapshot.bids.length === 0 && (
                  <li className="text-muted-foreground">empty</li>
                )}
              </ul>
            </div>
            <div>
              <div className="mb-1 text-[10px] uppercase text-muted-foreground">asks</div>
              <ul>
                {[...snapshot.asks]
                  .sort((a, b) => a.price - b.price)
                  .map((a) => (
                    <li key={a.price} className="flex justify-between">
                      <span className="text-danger">{formatNumber(a.price)}</span>
                      <span>{formatNumber(a.size)}</span>
                    </li>
                  ))}
                {snapshot.asks.length === 0 && (
                  <li className="text-muted-foreground">empty</li>
                )}
              </ul>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card p-4 text-sm">
          <h2 className="mb-2 text-sm font-semibold">Event log</h2>
          <ol className="space-y-2 font-mono text-xs" data-testid="me-event-log">
            {history.length === 0 && (
              <li className="text-muted-foreground">Press Step or Run to begin.</li>
            )}
            {history.map((h, i) => (
              <li key={i}>
                <div>
                  <span className="text-muted-foreground">{i + 1}.</span> {h.event}
                </div>
                {h.fills.length > 0 && (
                  <ul className="mt-1 ml-4 space-y-0.5 text-foreground/80">
                    {h.fills.map((f, j) => (
                      <li key={j}>
                        ↳ filled {formatNumber(f.size)} @ {formatNumber(f.price)}
                        {" "}
                        ({f.takerId} ⇄ {f.makerId})
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
