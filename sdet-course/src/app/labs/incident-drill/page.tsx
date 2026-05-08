"use client";

import * as React from "react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

interface Step {
  title: string;
  body: string;
  ttd?: string;
}

const SCENARIO: Step[] = [
  {
    title: "Symptom: WS order book latency p99 spikes from 20ms to 1.5s",
    body:
      "Synthetic monitor pages. Customer reports start trickling in. You acknowledge.",
    ttd: "0:00",
  },
  {
    title: "Triage: confirm scope",
    body:
      "Check public dashboards. Latency spike global, not per-symbol. Trades still flowing. Order placement REST p99 normal.",
    ttd: "0:02",
  },
  {
    title: "Hypothesis: WS gateway backpressure",
    body:
      "One pod's outbound queue at 80%, climbing. CPU normal. Suspect a noisy consumer or fanout bottleneck.",
    ttd: "0:05",
  },
  {
    title: "Mitigate: shed slow consumers",
    body:
      "Engage documented mitigation: drop consumers above 5s queue depth. Latency starts recovering within 60s.",
    ttd: "0:07",
  },
  {
    title: "Stabilise: scale fanout pool",
    body:
      "Add two pods to the fanout layer. Latency back inside SLO. Customers updated via status page.",
    ttd: "0:18",
  },
  {
    title: "Decide: continue or rollback",
    body:
      "No release in last 24h. No code change suspected. No rollback needed. Continue under elevated alerting.",
    ttd: "0:22",
  },
  {
    title: "Postmortem prep",
    body:
      "Capture timeline, screenshots, traces. Schedule blameless postmortem within 48h with action items owned and dated.",
    ttd: "1:00",
  },
];

export default function IncidentDrillLab() {
  const [step, setStep] = React.useState(0);
  const [running, setRunning] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    if (!running || step >= SCENARIO.length) return;
    timer.current = setTimeout(() => setStep((s) => s + 1), 1500);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [running, step]);

  const reset = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    setStep(0);
    setRunning(false);
  };

  return (
    <div className="container py-12" data-testid="incident-drill-lab">
      <h1 className="text-3xl font-semibold tracking-tight">Incident response drill</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        Walk through a representative WebSocket gateway incident. Use it solo, or run it as a
        timed team drill.
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        <Button onClick={() => setRunning((r) => !r)} disabled={step >= SCENARIO.length} data-testid="id-run">
          {running ? "Pause" : "Run drill"}
        </Button>
        <Button
          variant="outline"
          onClick={() => setStep((s) => Math.min(SCENARIO.length, s + 1))}
          disabled={step >= SCENARIO.length}
          data-testid="id-step"
        >
          Step
        </Button>
        <Button variant="ghost" onClick={reset} data-testid="id-reset">
          Reset
        </Button>
      </div>

      <ol className="mt-8 space-y-4" data-testid="id-timeline">
        {SCENARIO.map((s, i) => {
          const active = i < step;
          return (
            <li
              key={i}
              className={`rounded-lg border p-4 transition-colors ${
                active ? "border-primary bg-card" : "border-border bg-muted/30"
              }`}
            >
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold">{i + 1}. {s.title}</h2>
                {s.ttd ? <Badge variant="muted">T+{s.ttd}</Badge> : null}
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{s.body}</p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
