"use client";

import * as React from "react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

type Axis = {
  key: string;
  label: string;
  values: (string | number)[];
};

const AXES: Axis[] = [
  { key: "side", label: "Side", values: ["long", "short"] },
  { key: "leverage", label: "Leverage", values: [1, 5, 10, 25, 50] },
  { key: "shape", label: "Mark price shape", values: ["smooth", "gap", "wick", "step"] },
  { key: "magnitude", label: "Magnitude", values: ["1%", "5%", "10%", "20%"] },
  { key: "oracle", label: "Oracle health", values: ["healthy", "stale", "outage", "divergent"] },
  { key: "fees", label: "Fees", values: ["off", "on"] },
];

type Scenario = Record<string, string | number>;

function rng(seed: number) {
  return function () {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
}

function generate(seed: number, count: number, axes: Axis[]): Scenario[] {
  const r = rng(seed);
  const seen = new Set<string>();
  const out: Scenario[] = [];
  while (out.length < count) {
    const s: Scenario = {};
    for (const a of axes) {
      s[a.key] = a.values[Math.floor(r() * a.values.length)];
    }
    const key = JSON.stringify(s);
    if (!seen.has(key)) {
      seen.add(key);
      out.push(s);
    }
    if (seen.size > count * 4) break;
  }
  return out;
}

export default function ScenarioGeneratorLab() {
  const [count, setCount] = React.useState(8);
  const [seed, setSeed] = React.useState(42);
  const [scenarios, setScenarios] = React.useState<Scenario[]>(() => generate(42, 8, AXES));

  const regenerate = () => setScenarios(generate(seed, count, AXES));

  const totalCombos = AXES.reduce((acc, a) => acc * a.values.length, 1);

  return (
    <div className="container py-12" data-testid="scenario-generator-lab">
      <h1 className="text-3xl font-semibold tracking-tight">Test case generator</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        A simple combinatorial generator for liquidation testing. Pick the axes, sample
        deterministically, and lift any failing case into your regression suite.
      </p>

      <div className="mt-6 flex flex-wrap items-end gap-3">
        <label className="text-sm">
          Count
          <input
            type="number"
            min={1}
            max={64}
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            data-testid="sg-count"
            className="mt-1 block w-24 rounded-md border border-border bg-background px-2 py-1.5"
          />
        </label>
        <label className="text-sm">
          Seed
          <input
            type="number"
            value={seed}
            onChange={(e) => setSeed(Number(e.target.value))}
            data-testid="sg-seed"
            className="mt-1 block w-24 rounded-md border border-border bg-background px-2 py-1.5"
          />
        </label>
        <Button onClick={regenerate} data-testid="sg-generate">
          Generate
        </Button>
        <Badge variant="muted">Total possible combinations: {totalCombos}</Badge>
      </div>

      <div className="mt-6 overflow-x-auto rounded-lg border border-border">
        <table className="min-w-full text-sm" data-testid="sg-table">
          <thead className="bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-3 py-2 text-left">#</th>
              {AXES.map((a) => (
                <th key={a.key} className="px-3 py-2 text-left">
                  {a.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {scenarios.map((s, i) => (
              <tr key={i} className="border-t border-border">
                <td className="px-3 py-2 text-muted-foreground">{i + 1}</td>
                {AXES.map((a) => (
                  <td key={a.key} className="px-3 py-2 font-mono text-xs">
                    {String(s[a.key])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
