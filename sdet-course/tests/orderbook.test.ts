import { describe, it, expect } from "vitest";
import { OrderBook } from "@/lib/orderbook";

describe("OrderBook", () => {
  it("rests a non-crossing limit order", () => {
    const b = new OrderBook();
    const r = b.submit({ id: "a", side: "buy", price: 100, size: 1 });
    expect(r.fills).toEqual([]);
    expect(r.resting).toBe(true);
    expect(b.bestBid()?.price).toBe(100);
  });

  it("matches a crossing limit against the best ask", () => {
    const b = new OrderBook();
    b.submit({ id: "a1", side: "sell", price: 102, size: 2 });
    b.submit({ id: "a2", side: "sell", price: 103, size: 3 });
    const r = b.submit({ id: "b1", side: "buy", price: 102, size: 1 });
    expect(r.fills).toHaveLength(1);
    expect(r.fills[0]).toMatchObject({ price: 102, size: 1, makerId: "a1" });
    expect(r.resting).toBe(false);
    expect(b.bestAsk()?.size).toBe(1);
  });

  it("walks the book on partial fill across levels", () => {
    const b = new OrderBook();
    b.submit({ id: "a1", side: "sell", price: 102, size: 2 });
    b.submit({ id: "a2", side: "sell", price: 103, size: 3 });
    const r = b.submit({ id: "b1", side: "buy", price: 105, size: 4 });
    expect(r.fills.map((f) => f.price)).toEqual([102, 103]);
    expect(r.fills.map((f) => f.size)).toEqual([2, 2]);
    expect(b.bestAsk()?.price).toBe(103);
    expect(b.bestAsk()?.size).toBe(1);
  });

  it("preserves price-time priority (FIFO at same price)", () => {
    const b = new OrderBook();
    b.submit({ id: "a1", side: "sell", price: 100, size: 1 });
    b.submit({ id: "a2", side: "sell", price: 100, size: 1 });
    const r = b.submit({ id: "b1", side: "buy", price: 100, size: 1 });
    expect(r.fills[0].makerId).toBe("a1");
  });

  it("allows cancellation", () => {
    const b = new OrderBook();
    b.submit({ id: "x", side: "buy", price: 100, size: 5 });
    expect(b.bestBid()?.id).toBe("x");
    expect(b.cancel("x")).toBe(true);
    expect(b.bestBid()).toBeUndefined();
  });

  it("never reports a crossed book under valid inputs", () => {
    const b = new OrderBook();
    const submits: Array<{ side: "buy" | "sell"; price: number; size: number }> = [
      { side: "buy", price: 99, size: 1 },
      { side: "buy", price: 98, size: 2 },
      { side: "sell", price: 101, size: 3 },
      { side: "sell", price: 102, size: 1 },
      { side: "buy", price: 101, size: 1 },
      { side: "sell", price: 99, size: 2 },
    ];
    let i = 0;
    for (const s of submits) {
      b.submit({ id: `o${++i}`, ...s });
      expect(b.isCrossed()).toBe(false);
    }
  });

  it("market order against empty book does not fill", () => {
    const b = new OrderBook();
    const r = b.submit({ id: "m", side: "buy", price: Number.POSITIVE_INFINITY, size: 5 });
    expect(r.fills).toEqual([]);
    expect(r.resting).toBe(false); // market orders don't rest (price not finite)
  });
});
