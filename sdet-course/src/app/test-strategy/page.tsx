import { Card, CardDescription, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

const PROMPTS = [
  {
    title: "Test the matching engine",
    layers: [
      "Invariants: determinism, conservation, price-time priority.",
      "Unit + property tests over generated order sequences.",
      "Replay rig over historic flow (golden tape diff).",
      "Chaos: snapshot-restore, kill mid-batch, corrupt input.",
      "Observability: per-engine reconciliation, fill divergence alerts.",
      "Runbook: rollback path, on-call escalation, blast-radius shrinkers.",
    ],
  },
  {
    title: "Test public WebSocket order book",
    layers: [
      "Sequence monotonicity & dedupe.",
      "Snapshot+delta state machine reconciler vs engine.",
      "Reconnect SLO drills.",
      "Freshness & backpressure invariants.",
      "Synthetic monitor in production.",
    ],
  },
  {
    title: "Test liquidations under oracle outage",
    layers: [
      "Property: liquidation threshold respects mark-price clamp.",
      "Replay shock shapes: gap, wick, stair-step.",
      "Inject oracle outages and assert documented fallback.",
      "Reconciliation across insurance and ADL.",
      "Observability: liquidation latency, equity drift dashboards.",
    ],
  },
];

export const metadata = { title: "Test strategy lab · Exchange SDET" };

export default function TestStrategyLab() {
  return (
    <div className="container py-12" data-testid="test-strategy-page">
      <h1 className="text-3xl font-semibold tracking-tight">Test strategy lab</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        Layered answers to the most common 'how would you test X' interview prompts. Each one fits
        an 8-minute whiteboard.
      </p>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {PROMPTS.map((p) => (
          <Card key={p.title}>
            <CardHeader>
              <Badge variant="muted" className="w-fit">Prompt</Badge>
              <CardTitle className="mt-2">{p.title}</CardTitle>
              <CardDescription>Layered, 6–7 step framing.</CardDescription>
            </CardHeader>
            <CardContent>
              <ol className="space-y-1 text-sm text-muted-foreground">
                {p.layers.map((l, i) => (
                  <li key={i}>
                    <span className="text-foreground">{i + 1}.</span> {l}
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
