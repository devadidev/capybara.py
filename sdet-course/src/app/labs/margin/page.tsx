"use client";

import * as React from "react";
import { computeMargin } from "@/lib/margin";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { formatNumber, formatUSD } from "@/lib/utils";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from "recharts";

export default function MarginLab() {
  const [side, setSide] = React.useState<"long" | "short">("long");
  const [size, setSize] = React.useState(1);
  const [entry, setEntry] = React.useState(64000);
  const [mark, setMark] = React.useState(64000);
  const [collateral, setCollateral] = React.useState(1000);
  const [leverage, setLeverage] = React.useState(10);
  const [mmRate, setMmRate] = React.useState(0.005);
  const [feeRate, setFeeRate] = React.useState(0.0005);

  const result = computeMargin({
    positionSize: side === "long" ? size : -size,
    entryPrice: entry,
    markPrice: mark,
    collateral,
    leverage,
    maintenanceMarginRate: mmRate,
    feeRate,
  });

  const equityRatio = result.maintenanceMargin > 0
    ? Math.max(0, Math.min(1, result.equity / (result.maintenanceMargin * 5)))
    : 1;

  const chartData = React.useMemo(() => {
    if (entry <= 0) return [];
    const range = entry * 0.2;
    const data: { mark: number; equity: number }[] = [];
    for (let i = 0; i <= 40; i++) {
      const m = entry - range + (range * 2 * i) / 40;
      const r = computeMargin({
        positionSize: side === "long" ? size : -size,
        entryPrice: entry,
        markPrice: m,
        collateral,
        leverage,
        maintenanceMarginRate: mmRate,
        feeRate,
      });
      data.push({ mark: Math.round(m), equity: Math.round(r.equity) });
    }
    return data;
  }, [side, size, entry, collateral, leverage, mmRate, feeRate]);

  return (
    <div className="container py-12" data-testid="margin-lab">
      <h1 className="text-3xl font-semibold tracking-tight">Margin / liquidation calculator</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        Compute equity, liquidation price and margin health under any input. Hover the chart to
        see equity at every mark price.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[400px_1fr]">
        <div className="rounded-lg border border-border bg-card p-4 text-sm">
          <h2 className="mb-3 text-sm font-semibold">Inputs</h2>
          <div className="grid grid-cols-2 gap-3">
            <label className="col-span-1">
              Side
              <select
                value={side}
                onChange={(e) => setSide(e.target.value as "long" | "short")}
                data-testid="m-side"
                className="mt-1 block w-full rounded-md border border-border bg-background px-2 py-1.5"
              >
                <option value="long">Long</option>
                <option value="short">Short</option>
              </select>
            </label>
            <NumInput label="Size (BTC)" testId="m-size" value={size} setValue={setSize} step={0.1} min={0} />
            <NumInput label="Entry (USD)" testId="m-entry" value={entry} setValue={setEntry} step={1} min={0} />
            <NumInput label="Mark (USD)" testId="m-mark" value={mark} setValue={setMark} step={1} min={0} />
            <NumInput label="Collateral (USD)" testId="m-collateral" value={collateral} setValue={setCollateral} step={50} min={0} />
            <NumInput label="Leverage" testId="m-leverage" value={leverage} setValue={setLeverage} step={1} min={1} />
            <NumInput label="MM rate" testId="m-mm" value={mmRate} setValue={setMmRate} step={0.001} min={0} />
            <NumInput label="Fee rate" testId="m-fee" value={feeRate} setValue={setFeeRate} step={0.0001} min={0} />
          </div>
        </div>

        <div className="grid gap-6">
          <div className="grid gap-3 md:grid-cols-3">
            <Stat label="Notional" value={formatUSD(result.notional, 0)} testId="m-out-notional" />
            <Stat label="Initial margin" value={formatUSD(result.initialMargin, 0)} testId="m-out-im" />
            <Stat label="Maintenance margin" value={formatUSD(result.maintenanceMargin, 2)} testId="m-out-mm" />
            <Stat label="Unrealised PnL" value={formatUSD(result.unrealisedPnl, 2)} testId="m-out-upnl" />
            <Stat label="Equity" value={formatUSD(result.equity, 2)} testId="m-out-equity" />
            <Stat
              label="Liquidation price"
              value={result.liquidationPrice ? formatUSD(result.liquidationPrice, 2) : "—"}
              testId="m-out-liq"
            />
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Margin health</CardTitle>
                <Badge
                  variant={result.isLiquidated ? "danger" : equityRatio > 0.5 ? "success" : "warning"}
                >
                  {result.isLiquidated ? "LIQUIDATED" : equityRatio > 0.5 ? "Healthy" : "At risk"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-3 rounded-full bg-primary transition-all"
                  style={{ width: `${equityRatio * 100}%` }}
                  data-testid="m-health-bar"
                />
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                Effective leverage: {formatNumber(result.effectiveLeverage, { maximumFractionDigits: 2 })}× ·
                {" "}
                Buffer: {formatNumber(result.bufferPct * 100, { maximumFractionDigits: 2 })}%
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Equity vs mark price</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 10, right: 10, bottom: 0, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="mark" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                    <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                    <Tooltip
                      contentStyle={{
                        background: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        fontSize: 12,
                      }}
                    />
                    <ReferenceLine
                      y={result.maintenanceMargin}
                      stroke="hsl(var(--danger))"
                      strokeDasharray="3 3"
                      label={{ value: "Maintenance", fill: "hsl(var(--danger))", fontSize: 10 }}
                    />
                    {result.liquidationPrice ? (
                      <ReferenceLine
                        x={Math.round(result.liquidationPrice)}
                        stroke="hsl(var(--warning))"
                        strokeDasharray="3 3"
                        label={{ value: "Liq", fill: "hsl(var(--warning))", fontSize: 10 }}
                      />
                    ) : null}
                    <Line type="monotone" dataKey="equity" stroke="hsl(var(--primary))" dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function NumInput({
  label,
  value,
  setValue,
  testId,
  step,
  min,
}: {
  label: string;
  value: number;
  setValue: (n: number) => void;
  testId: string;
  step: number;
  min?: number;
}) {
  return (
    <label className="col-span-1">
      {label}
      <input
        type="number"
        step={step}
        min={min}
        value={value}
        onChange={(e) => setValue(Number(e.target.value))}
        data-testid={testId}
        className="mt-1 block w-full rounded-md border border-border bg-background px-2 py-1.5"
      />
    </label>
  );
}

function Stat({ label, value, testId }: { label: string; value: string; testId: string }) {
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 text-lg font-semibold tabular-nums" data-testid={testId}>
        {value}
      </div>
    </div>
  );
}
