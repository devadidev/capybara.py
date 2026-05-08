import { Card, CardDescription, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

const PROMPTS = [
  {
    title: "WebSocket gateway for 100k connections",
    summary: "Reconnect SLO < 2s; per-stream sequence integrity; backpressure shedding.",
    framing: [
      "Requirements: auth, ordering, freshness, reconnect SLO.",
      "Capacity: 100k connections × N msgs/s; bandwidth budget.",
      "Components: gateway, fanout pool, snapshot service, auth.",
      "Data: snapshot+delta with sequence numbers and heartbeats.",
      "Failure: slow consumer, restart, network drop.",
      "Observability: per-connection latency, freshness, drop rate.",
    ],
  },
  {
    title: "Match engine replay rig",
    summary: "Deterministic, gated on every PR.",
    framing: [
      "Capture: every input event with seq + timestamp.",
      "Replay: deterministic harness, golden tape diff.",
      "Coverage: full-day session as the floor.",
      "Failure modes: schema migration, snapshot drift, non-determinism.",
      "Reporting: per-event diff, shrinking, regression suite ingestion.",
    ],
  },
  {
    title: "On-chain ↔ off-chain reconciliation",
    summary: "Continuous proof that ledger equals on-chain state.",
    framing: [
      "Snapshot on-chain balances by block.",
      "Aggregate off-chain user balances + insurance + treasury.",
      "Tolerance band; alert and page on persistent drift.",
      "Reorg handling; stale block detection.",
      "Audit trail of every reconciliation cycle.",
    ],
  },
  {
    title: "Synthetic monitoring harness",
    summary: "Continuous proof that critical journeys work in production.",
    framing: [
      "Synthetic accounts with isolated keys.",
      "Order placement, fill, position, withdraw flows on cadence.",
      "SLO assertions per step.",
      "Alert routing + runbook links.",
      "Cost and noise control.",
    ],
  },
];

export const metadata = { title: "System design lab · Exchange SDET" };

export default function SystemDesignLab() {
  return (
    <div className="container py-12" data-testid="system-design-page">
      <h1 className="text-3xl font-semibold tracking-tight">System design lab</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        Whiteboard prompts you'll get on senior interviews, with a six-step framing template per
        question. Practise with a timer.
      </p>

      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        {PROMPTS.map((p) => (
          <Card key={p.title}>
            <CardHeader>
              <Badge variant="muted" className="w-fit">Prompt</Badge>
              <CardTitle className="mt-2">{p.title}</CardTitle>
              <CardDescription>{p.summary}</CardDescription>
            </CardHeader>
            <CardContent>
              <ol className="space-y-1 text-sm text-muted-foreground">
                {p.framing.map((f, i) => (
                  <li key={i}>
                    <span className="text-foreground">Step {i + 1}.</span> {f}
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
