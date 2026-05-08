export type Side = "buy" | "sell";

export interface Order {
  id: string;
  side: Side;
  price: number;
  size: number;
  /** Monotonic timestamp/sequence for time priority. */
  ts: number;
}

export interface Fill {
  takerId: string;
  makerId: string;
  price: number;
  size: number;
}

export interface Level {
  price: number;
  size: number;
  orderCount: number;
}

export class OrderBook {
  private bids: Order[] = [];
  private asks: Order[] = [];
  private seq = 0;

  /**
   * Add an order. Returns the resulting fills and whether the order rests in the book.
   * Implements price-time priority. Market orders use price = +/- Infinity.
   */
  submit(input: Omit<Order, "ts">): { fills: Fill[]; resting: boolean } {
    const order: Order = { ...input, ts: ++this.seq };
    const fills: Fill[] = [];
    const opposite = order.side === "buy" ? this.asks : this.bids;
    const own = order.side === "buy" ? this.bids : this.asks;

    while (order.size > 0 && opposite.length > 0) {
      const top = opposite[0];
      const crosses =
        order.side === "buy" ? order.price >= top.price : order.price <= top.price;
      if (!crosses) break;
      const size = Math.min(order.size, top.size);
      fills.push({ takerId: order.id, makerId: top.id, price: top.price, size });
      order.size -= size;
      top.size -= size;
      if (top.size <= 0) opposite.shift();
    }

    let resting = false;
    if (order.size > 0 && Number.isFinite(order.price)) {
      // Insert preserving price-time priority
      own.push(order);
      this.sortSide(own, order.side);
      resting = true;
    }
    return { fills, resting };
  }

  cancel(id: string): boolean {
    for (const arr of [this.bids, this.asks]) {
      const i = arr.findIndex((o) => o.id === id);
      if (i >= 0) {
        arr.splice(i, 1);
        return true;
      }
    }
    return false;
  }

  private sortSide(arr: Order[], side: Side) {
    arr.sort((a, b) => {
      if (side === "buy") {
        if (a.price !== b.price) return b.price - a.price;
      } else {
        if (a.price !== b.price) return a.price - b.price;
      }
      return a.ts - b.ts;
    });
  }

  bestBid(): Order | undefined {
    return this.bids[0];
  }

  bestAsk(): Order | undefined {
    return this.asks[0];
  }

  spread(): number | null {
    const a = this.bestAsk();
    const b = this.bestBid();
    if (!a || !b) return null;
    return a.price - b.price;
  }

  /** L2 snapshot: aggregated by price. */
  snapshot(): { bids: Level[]; asks: Level[] } {
    return {
      bids: aggregate(this.bids),
      asks: aggregate(this.asks),
    };
  }

  /** Total resting size; conservation invariant helper. */
  totalSize(): number {
    return (
      this.bids.reduce((s, o) => s + o.size, 0) + this.asks.reduce((s, o) => s + o.size, 0)
    );
  }

  isCrossed(): boolean {
    const a = this.bestAsk();
    const b = this.bestBid();
    if (!a || !b) return false;
    return b.price >= a.price;
  }
}

function aggregate(orders: Order[]): Level[] {
  const map = new Map<number, Level>();
  for (const o of orders) {
    const prev = map.get(o.price);
    if (prev) {
      prev.size += o.size;
      prev.orderCount += 1;
    } else {
      map.set(o.price, { price: o.price, size: o.size, orderCount: 1 });
    }
  }
  return Array.from(map.values());
}
