import { describe, it, expect } from "vitest";
import { computeMargin } from "@/lib/margin";

describe("computeMargin", () => {
  it("computes equity for a flat account", () => {
    const r = computeMargin({
      positionSize: 0,
      entryPrice: 0,
      markPrice: 0,
      collateral: 1000,
      leverage: 10,
      maintenanceMarginRate: 0.005,
    });
    expect(r.side).toBe("flat");
    expect(r.equity).toBe(1000);
    expect(r.liquidationPrice).toBeNull();
    expect(r.notional).toBe(0);
    expect(r.unrealisedPnl).toBe(0);
  });

  it("long position: profit when mark above entry", () => {
    const r = computeMargin({
      positionSize: 1,
      entryPrice: 60000,
      markPrice: 64000,
      collateral: 1000,
      leverage: 10,
      maintenanceMarginRate: 0.005,
    });
    expect(r.side).toBe("long");
    expect(r.unrealisedPnl).toBeCloseTo(4000, 6);
    expect(r.equity).toBeCloseTo(5000, 6);
    expect(r.notional).toBe(64000);
  });

  it("short position: loss when mark above entry", () => {
    const r = computeMargin({
      positionSize: -1,
      entryPrice: 60000,
      markPrice: 64000,
      collateral: 1000,
      leverage: 10,
      maintenanceMarginRate: 0.005,
    });
    expect(r.side).toBe("short");
    expect(r.unrealisedPnl).toBeCloseTo(-4000, 6);
    expect(r.equity).toBeCloseTo(-3000, 6);
  });

  it("liquidation price for a long is below entry and equity at liquidation equals maintenance margin", () => {
    const inputs = {
      positionSize: 1,
      entryPrice: 60000,
      markPrice: 60000,
      collateral: 1000,
      leverage: 10,
      maintenanceMarginRate: 0.005,
    };
    const r = computeMargin(inputs);
    expect(r.liquidationPrice).not.toBeNull();
    if (r.liquidationPrice !== null) {
      expect(r.liquidationPrice).toBeLessThan(60000);
      const atLiq = computeMargin({ ...inputs, markPrice: r.liquidationPrice });
      // Equity at liquidation should equal maintenance margin within tolerance
      expect(Math.abs(atLiq.equity - atLiq.maintenanceMargin)).toBeLessThan(1e-3);
    }
  });

  it("liquidation price for a short is above entry", () => {
    const r = computeMargin({
      positionSize: -1,
      entryPrice: 60000,
      markPrice: 60000,
      collateral: 1000,
      leverage: 10,
      maintenanceMarginRate: 0.005,
    });
    expect(r.liquidationPrice).not.toBeNull();
    if (r.liquidationPrice !== null) {
      expect(r.liquidationPrice).toBeGreaterThan(60000);
    }
  });

  it("flags liquidation when equity below maintenance margin", () => {
    const r = computeMargin({
      positionSize: 1,
      entryPrice: 60000,
      markPrice: 50000,
      collateral: 1000,
      leverage: 10,
      maintenanceMarginRate: 0.005,
    });
    expect(r.equity).toBeLessThan(r.maintenanceMargin);
    expect(r.isLiquidated).toBe(true);
  });

  it("effectiveLeverage matches notional/equity", () => {
    const r = computeMargin({
      positionSize: 1,
      entryPrice: 60000,
      markPrice: 60000,
      collateral: 6000,
      leverage: 10,
      maintenanceMarginRate: 0.005,
    });
    expect(r.effectiveLeverage).toBeCloseTo(60000 / r.equity, 5);
  });
});
