"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn, formatNumber } from "@/lib/utils";

interface Level {
  price: number;
  size: number;
}

function generateBook(seed: number) {
  const rand = (i: number) => {
    const x = Math.sin(seed + i * 17.31) * 10000;
    return x - Math.floor(x);
  };
  const mid = 64200 + Math.floor(rand(0) * 50);
  const bids: Level[] = [];
  const asks: Level[] = [];
  for (let i = 0; i < 8; i++) {
    bids.push({
      price: mid - 1 - i * (1 + Math.floor(rand(i + 1) * 2)),
      size: 1 + Math.floor(rand(i + 11) * 12),
    });
    asks.push({
      price: mid + 1 + i * (1 + Math.floor(rand(i + 21) * 2)),
      size: 1 + Math.floor(rand(i + 31) * 12),
    });
  }
  return { bids, asks, mid };
}

export function AnimatedOrderBook({
  className,
  intervalMs = 1500,
}: {
  className?: string;
  intervalMs?: number;
}) {
  const [tick, setTick] = React.useState(0);
  React.useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);

  const { bids, asks, mid } = React.useMemo(() => generateBook(tick * 7 + 11), [tick]);
  const maxSize = Math.max(...bids.map((b) => b.size), ...asks.map((a) => a.size));

  return (
    <div
      data-testid="animated-order-book"
      className={cn(
        "rounded-lg border border-border bg-card p-4 font-mono text-xs",
        className,
      )}
    >
      <div className="mb-3 flex items-center justify-between text-muted-foreground">
        <span>BTC-USD-PERP</span>
        <span className="text-foreground">mid {formatNumber(mid)}</span>
      </div>
      <div className="grid grid-cols-2 gap-x-4">
        <div>
          <div className="mb-1 flex justify-between text-[10px] uppercase tracking-wider text-muted-foreground">
            <span>bid</span>
            <span>size</span>
          </div>
          <AnimatePresence initial={false}>
            {bids.map((b) => (
              <motion.div
                key={`bid-${b.price}`}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.25 }}
                className="relative flex justify-between rounded-sm py-0.5"
              >
                <span
                  className="absolute inset-y-0 right-0 rounded-sm bg-success/10"
                  style={{ width: `${(b.size / maxSize) * 100}%` }}
                />
                <span className="relative text-success">{formatNumber(b.price)}</span>
                <span className="relative text-foreground">{b.size}</span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        <div>
          <div className="mb-1 flex justify-between text-[10px] uppercase tracking-wider text-muted-foreground">
            <span>ask</span>
            <span>size</span>
          </div>
          <AnimatePresence initial={false}>
            {asks.map((a) => (
              <motion.div
                key={`ask-${a.price}`}
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 8 }}
                transition={{ duration: 0.25 }}
                className="relative flex justify-between rounded-sm py-0.5"
              >
                <span
                  className="absolute inset-y-0 left-0 rounded-sm bg-danger/10"
                  style={{ width: `${(a.size / maxSize) * 100}%` }}
                />
                <span className="relative text-danger">{formatNumber(a.price)}</span>
                <span className="relative text-foreground">{a.size}</span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
