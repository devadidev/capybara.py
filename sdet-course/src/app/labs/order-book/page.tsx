"use client";

import * as React from "react";
import { OrderBook, type Fill, type Level } from "@/lib/orderbook";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { formatNumber } from "@/lib/utils";

let counter = 0;
const nextId = () => `o-${++counter}`;

function seed(book: OrderBook) {
  // Seed with a typical book around 64,200
  const base = 64200;
  for (let i = 0; i < 8; i++) {
    book.submit({ id: nextId(), side: "buy", price: base - 1 - i, size: 1 + i });
    book.submit({ id: nextId(), side: "sell", price: base + 1 + i, size: 1 + i });
  }
}

export default function OrderBookLab() {
  const [book] = React.useState(() => {
    const b = new OrderBook();
    seed(b);
    return b;
  });
  const [tick, setTick] = React.useState(0);
  const [side, setSide] = React.useState<"buy" | "sell">("buy");
  const [type, setType] = React.useState<"limit" | "market">("limit");
  const [price, setPrice] = React.useState<number>(64200);
  const [size, setSize] = React.useState<number>(1);
  const [recentFills, setRecentFills] = React.useState<Fill[]>([]);

  const snap = React.useMemo(() => {
    void tick; // recompute on tick
    return book.snapshot();
  }, [book, tick]);

  const bestBid = book.bestBid()?.price;
  const bestAsk = book.bestAsk()?.price;
  const spread = book.spread();

  const submit = () => {
    const p = type === "market" ? (side === "buy" ? Number.POSITIVE_INFINITY : 0) : price;
    const result = book.submit({ id: nextId(), side, price: p, size });
    if (result.fills.length > 0) {
      setRecentFills((rf) => [...result.fills, ...rf].slice(0, 12));
    }
    setTick((t) => t + 1);
  };

  const reset = () => {
    // Re-seed: empty the book by rebuilding via a new instance is simpler; mutate cancel
    // Fresh state by clearing then seeding
    while (book.bestBid()) book.cancel(book.bestBid()!.id);
    while (book.bestAsk()) book.cancel(book.bestAsk()!.id);
    seed(book);
    setRecentFills([]);
    setTick((t) => t + 1);
  };

  const crossed = book.isCrossed();
  const total = book.totalSize();

  return (
    <div className="container py-12" data-testid="orderbook-lab">
      <h1 className="text-3xl font-semibold tracking-tight">Order book simulator</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        Submit orders against a deterministic, in-memory order book. Verify invariants live: book
        is never crossed, total size is conserved, and fills reflect price-time priority.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[420px_1fr]">
        <div className="space-y-4">
          <div className="rounded-lg border border-border bg-card p-4">
            <h2 className="text-sm font-semibold">Submit order</h2>
            <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
              <label>
                Side
                <select
                  value={side}
                  onChange={(e) => setSide(e.target.value as "buy" | "sell")}
                  data-testid="ob-side"
                  className="mt-1 block w-full rounded-md border border-border bg-background px-2 py-1.5"
                >
                  <option value="buy">Buy</option>
                  <option value="sell">Sell</option>
                </select>
              </label>
              <label>
                Type
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as "limit" | "market")}
                  data-testid="ob-type"
                  className="mt-1 block w-full rounded-md border border-border bg-background px-2 py-1.5"
                >
                  <option value="limit">Limit</option>
                  <option value="market">Market</option>
                </select>
              </label>
              <label>
                Price
                <input
                  type="number"
                  value={price}
                  disabled={type === "market"}
                  onChange={(e) => setPrice(Number(e.target.value))}
                  data-testid="ob-price"
                  className="mt-1 block w-full rounded-md border border-border bg-background px-2 py-1.5 disabled:opacity-50"
                />
              </label>
              <label>
                Size
                <input
                  type="number"
                  min={1}
                  value={size}
                  onChange={(e) => setSize(Math.max(1, Number(e.target.value)))}
                  data-testid="ob-size"
                  className="mt-1 block w-full rounded-md border border-border bg-background px-2 py-1.5"
                />
              </label>
            </div>
            <div className="mt-4 flex gap-2">
              <Button onClick={submit} data-testid="ob-submit">Submit</Button>
              <Button variant="outline" onClick={reset} data-testid="ob-reset">
                Reset book
              </Button>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-4 text-sm">
            <h2 className="text-sm font-semibold">Invariants</h2>
            <ul className="mt-2 space-y-1 font-mono text-xs">
              <li className="flex justify-between">
                <span>best_bid &lt;= best_ask</span>
                <Badge variant={crossed ? "danger" : "success"}>
                  {crossed ? "VIOLATED" : "ok"}
                </Badge>
              </li>
              <li className="flex justify-between">
                <span>spread</span>
                <span data-testid="ob-spread">{spread !== null ? formatNumber(spread) : "—"}</span>
              </li>
              <li className="flex justify-between">
                <span>total resting size</span>
                <span data-testid="ob-total-size">{formatNumber(total)}</span>
              </li>
              <li className="flex justify-between">
                <span>best bid / ask</span>
                <span>
                  {bestBid !== undefined ? formatNumber(bestBid) : "—"} /
                  {" "}
                  {bestAsk !== undefined ? formatNumber(bestAsk) : "—"}
                </span>
              </li>
            </ul>
          </div>

          <div className="rounded-lg border border-border bg-card p-4 text-sm">
            <h2 className="text-sm font-semibold">Recent fills</h2>
            <ul className="mt-2 space-y-1 font-mono text-xs" data-testid="ob-recent-fills">
              {recentFills.length === 0 && (
                <li className="text-muted-foreground">No fills yet.</li>
              )}
              {recentFills.map((f, i) => (
                <li key={i} className="flex justify-between">
                  <span>
                    {f.takerId} ⇄ {f.makerId}
                  </span>
                  <span>
                    {formatNumber(f.size)} @ {formatNumber(f.price)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <BookView snapshot={snap} />
      </div>
    </div>
  );
}

function BookView({ snapshot }: { snapshot: { bids: Level[]; asks: Level[] } }) {
  const sortedBids = [...snapshot.bids].sort((a, b) => b.price - a.price);
  const sortedAsks = [...snapshot.asks].sort((a, b) => a.price - b.price);
  const max = Math.max(
    ...sortedBids.map((b) => b.size),
    ...sortedAsks.map((a) => a.size),
    1,
  );
  return (
    <div className="rounded-lg border border-border bg-card p-4 font-mono text-xs">
      <div className="grid grid-cols-2 gap-x-4">
        <div>
          <div className="mb-1 flex justify-between text-[10px] uppercase tracking-wider text-muted-foreground">
            <span>bid</span>
            <span>size</span>
          </div>
          <ul data-testid="ob-bids">
            {sortedBids.map((b) => (
              <li
                key={`b-${b.price}`}
                className="relative flex justify-between rounded-sm py-0.5"
              >
                <span
                  className="absolute inset-y-0 right-0 rounded-sm bg-success/10"
                  style={{ width: `${(b.size / max) * 100}%` }}
                />
                <span className="relative text-success">{formatNumber(b.price)}</span>
                <span className="relative">{formatNumber(b.size)}</span>
              </li>
            ))}
            {sortedBids.length === 0 && <li className="text-muted-foreground">empty</li>}
          </ul>
        </div>
        <div>
          <div className="mb-1 flex justify-between text-[10px] uppercase tracking-wider text-muted-foreground">
            <span>ask</span>
            <span>size</span>
          </div>
          <ul data-testid="ob-asks">
            {sortedAsks.map((a) => (
              <li
                key={`a-${a.price}`}
                className="relative flex justify-between rounded-sm py-0.5"
              >
                <span
                  className="absolute inset-y-0 left-0 rounded-sm bg-danger/10"
                  style={{ width: `${(a.size / max) * 100}%` }}
                />
                <span className="relative text-danger">{formatNumber(a.price)}</span>
                <span className="relative">{formatNumber(a.size)}</span>
              </li>
            ))}
            {sortedAsks.length === 0 && <li className="text-muted-foreground">empty</li>}
          </ul>
        </div>
      </div>
    </div>
  );
}
