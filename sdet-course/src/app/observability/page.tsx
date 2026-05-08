import { Card, CardDescription, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

const STEPS = [
  { name: "Lint + typecheck", detail: "Static gates: code shape, types, banned APIs." },
  { name: "Unit + property tests", detail: "Cheap, fast, run on every PR." },
  { name: "Contract tests", detail: "REST + WS schema validation gating breaking changes." },
  { name: "Integration tests", detail: "Service + neighbours in containers." },
  { name: "Build", detail: "Next.js build, image build with provenance." },
  { name: "Playwright E2E", detail: "Surgical journeys per surface." },
  { name: "Deploy canary", detail: "1% traffic; auto-revert on signal regression." },
  { name: "Promote", detail: "Ramp; observe; complete release." },
];

const PILLARS = [
  {
    title: "Logs",
    summary: "Structured JSON with correlation IDs across every service.",
  },
  {
    title: "Metrics",
    summary: "Counters, gauges, histograms; cardinality budgets enforced.",
  },
  {
    title: "Traces",
    summary: "Per-request span graphs; coverage gates on critical paths.",
  },
  {
    title: "Alerts",
    summary: "Actionable, runbook-linked, low-noise; reviewed quarterly.",
  },
];

export const metadata = { title: "CI/CD & Observability · Exchange SDET" };

export default function ObservabilityPage() {
  return (
    <div className="container py-12" data-testid="observability-page">
      <h1 className="text-3xl font-semibold tracking-tight">CI/CD and observability</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        How an exchange ships safely: layered CI gates plus continuous production validation.
      </p>

      <section className="mt-8">
        <h2 className="text-xl font-semibold tracking-tight">Pipeline stages</h2>
        <ol className="mt-4 grid gap-3 md:grid-cols-2">
          {STEPS.map((s, i) => (
            <li key={s.name} className="rounded-lg border border-border bg-card p-4">
              <div className="flex items-center justify-between">
                <span className="text-base font-semibold">
                  <span className="text-muted-foreground">{i + 1}.</span> {s.name}
                </span>
                <Badge variant="muted">{i < 5 ? "Gate" : "Deploy"}</Badge>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{s.detail}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-12">
        <h2 className="text-xl font-semibold tracking-tight">Observability pillars</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((p) => (
            <Card key={p.title}>
              <CardHeader>
                <CardTitle className="text-base">{p.title}</CardTitle>
                <CardDescription>{p.summary}</CardDescription>
              </CardHeader>
              <CardContent />
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
