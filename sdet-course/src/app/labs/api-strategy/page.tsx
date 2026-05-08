"use client";

import * as React from "react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";

const SURFACES = [
  "REST: place/cancel/amend orders",
  "REST: account/positions/history",
  "WS: public order book",
  "WS: public trades",
  "WS: private fills/positions",
  "On-chain: deposits/withdrawals",
  "Settlement / PnL pipeline",
  "Auth / API key management",
];

const LAYERS = [
  { id: "schema", label: "Contract / schema tests", risk: "Breaking changes ship silently" },
  { id: "unit", label: "Unit tests", risk: "Regression in core logic" },
  { id: "property", label: "Property-based tests", risk: "Edge inputs unhandled" },
  { id: "replay", label: "Replay tests", risk: "Output drift across releases" },
  { id: "integration", label: "Integration tests", risk: "Cross-service contract breaks" },
  { id: "e2e", label: "Surgical E2E", risk: "User journey failure on deploy" },
  { id: "chaos", label: "Chaos drills", risk: "Recovery worse than expected" },
  { id: "perf", label: "Performance / latency tests", risk: "Tail regression" },
  { id: "synthetic", label: "Synthetic monitors", risk: "Production silent failure" },
];

export default function ApiStrategyLab() {
  const [surface, setSurface] = React.useState(SURFACES[0]);
  const [chosen, setChosen] = React.useState<Record<string, boolean>>({});
  const toggle = (id: string) => setChosen((c) => ({ ...c, [id]: !c[id] }));
  const reset = () => setChosen({});
  const score = Object.values(chosen).filter(Boolean).length;

  return (
    <div className="container py-12" data-testid="api-strategy-lab">
      <h1 className="text-3xl font-semibold tracking-tight">API test strategy builder</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        Pick a surface, then check the layers you'd require before launch. Use this as a
        whiteboard prompt or as a personal review for your own systems.
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <label className="text-sm">
          Surface
          <select
            value={surface}
            onChange={(e) => setSurface(e.target.value)}
            data-testid="api-surface"
            className="mt-1 block rounded-md border border-border bg-background px-2 py-1.5"
          >
            {SURFACES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <Button variant="outline" onClick={reset} data-testid="api-reset">
          Reset
        </Button>
        <span className="ml-auto text-sm text-muted-foreground" data-testid="api-score">
          {score}/{LAYERS.length} layers selected
        </span>
      </div>

      <div className="mt-6 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {LAYERS.map((l) => (
          <Card key={l.id} className={chosen[l.id] ? "border-primary" : ""}>
            <CardHeader className="pb-3">
              <label className="flex items-start gap-2">
                <input
                  type="checkbox"
                  checked={!!chosen[l.id]}
                  onChange={() => toggle(l.id)}
                  data-testid={`api-layer-${l.id}`}
                  className="mt-1"
                />
                <span>
                  <CardTitle className="text-base">{l.label}</CardTitle>
                  <span className="mt-1 block text-xs text-muted-foreground">
                    Defends: {l.risk}
                  </span>
                </span>
              </label>
            </CardHeader>
          </Card>
        ))}
      </div>

      <div className="mt-8 rounded-lg border border-border bg-card p-4 text-sm">
        <h2 className="text-sm font-semibold">Suggested defenses for this surface</h2>
        <p className="mt-2 text-muted-foreground">{getGuidance(surface)}</p>
      </div>
    </div>
  );
}

function getGuidance(surface: string) {
  if (surface.startsWith("REST")) {
    return "Schema + idempotency property tests as the floor. Replay-driven contract tests gating PRs. Chaos around retries and rate limit boundaries. Synthetic monitor in production.";
  }
  if (surface.startsWith("WS: public")) {
    return "Sequence/dedup/freshness invariants. Long-lived consumer reconciler vs engine. Reconnect SLO drills. Chaos: drop, duplicate, stall.";
  }
  if (surface.startsWith("WS: private")) {
    return "Cross-tenant isolation tests. Reconcile against REST history per account. Forced reconnect drill with concurrent fills.";
  }
  if (surface.startsWith("On-chain")) {
    return "Forked-chain reorg drills. Continuous on-chain ↔ off-chain reconciliation. Property: total ledger debits = total on-chain transfers.";
  }
  if (surface.startsWith("Settlement")) {
    return "Replay over historic flow. Property tests on conservation. Reconciliation between fills, fees, funding and balance changes.";
  }
  if (surface.startsWith("Auth")) {
    return "Permission matrix tests auto-generated from routing config. Revocation propagation drills. Rotation tests with synthetic keys.";
  }
  return "Pick layers proportional to blast radius and time-to-detect of the surface.";
}
