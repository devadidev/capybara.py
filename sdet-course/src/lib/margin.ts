export interface MarginInputs {
  /** Position size in base asset units (e.g., BTC). Positive = long; negative = short. */
  positionSize: number;
  /** Average entry price in quote (e.g., USD). */
  entryPrice: number;
  /** Current mark price in quote. */
  markPrice: number;
  /** Collateral in quote. */
  collateral: number;
  /** Leverage cap selected by the user. */
  leverage: number;
  /** Maintenance margin rate (fraction, e.g., 0.005 = 0.5%). */
  maintenanceMarginRate: number;
  /** Trading fee rate applied on close (fraction). */
  feeRate?: number;
}

export interface MarginOutputs {
  side: "long" | "short" | "flat";
  notional: number;
  initialMargin: number;
  maintenanceMargin: number;
  unrealisedPnl: number;
  equity: number;
  effectiveLeverage: number;
  liquidationPrice: number | null;
  isLiquidated: boolean;
  /** Distance from liquidation as fraction of entry. Negative = past liquidation. */
  bufferPct: number;
}

export function computeMargin(input: MarginInputs): MarginOutputs {
  const {
    positionSize,
    entryPrice,
    markPrice,
    collateral,
    leverage,
    maintenanceMarginRate,
    feeRate = 0,
  } = input;

  const side: MarginOutputs["side"] =
    positionSize > 0 ? "long" : positionSize < 0 ? "short" : "flat";
  const sign = side === "long" ? 1 : side === "short" ? -1 : 0;

  const absSize = Math.abs(positionSize);
  const notional = absSize * markPrice;
  const initialMargin = leverage > 0 ? notional / leverage : 0;
  const maintenanceMargin = notional * maintenanceMarginRate;
  const unrealisedPnl = sign * absSize * (markPrice - entryPrice);
  const closeFee = notional * feeRate;
  const equity = collateral + unrealisedPnl - closeFee;
  const effectiveLeverage = equity > 0 ? notional / equity : Number.POSITIVE_INFINITY;

  // Liquidation price: where equity == maintenanceMargin
  // collateral + sign * size * (P_liq - entry) - size * P_liq * feeRate = size * P_liq * mmRate
  // Solve for P_liq:
  // sign*size*P_liq - size*feeRate*P_liq - size*mmRate*P_liq = -collateral + sign*size*entry
  // P_liq * (sign - feeRate - mmRate) * size = -collateral + sign*size*entry
  // P_liq = (-collateral + sign*size*entry) / (size * (sign - feeRate - mmRate))
  let liquidationPrice: number | null = null;
  if (absSize > 0) {
    const denom = absSize * (sign - feeRate - sign * maintenanceMarginRate);
    if (Math.abs(denom) > 1e-12) {
      liquidationPrice = (-collateral + sign * absSize * entryPrice) / denom;
    }
  }

  const isLiquidated = equity <= maintenanceMargin;
  const bufferPct =
    liquidationPrice && entryPrice > 0
      ? ((markPrice - liquidationPrice) * sign) / entryPrice
      : 0;

  return {
    side,
    notional,
    initialMargin,
    maintenanceMargin,
    unrealisedPnl,
    equity,
    effectiveLeverage,
    liquidationPrice,
    isLiquidated,
    bufferPct,
  };
}
