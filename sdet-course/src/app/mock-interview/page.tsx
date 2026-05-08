"use client";

import * as React from "react";
import { interviewBank, interviewCategories } from "@/content/interviewBank";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import type { InterviewQuestion } from "@/content/types";

function pickRandom(pool: InterviewQuestion[], seed: number): InterviewQuestion {
  return pool[seed % pool.length];
}

export default function MockInterviewPage() {
  const [category, setCategory] = React.useState<string>("All");
  const [seed, setSeed] = React.useState(() => Math.floor(Math.random() * 1e9));
  const [reveal, setReveal] = React.useState(false);
  const [timer, setTimer] = React.useState<number>(0);
  const [running, setRunning] = React.useState(false);

  const pool = React.useMemo(
    () => (category === "All" ? interviewBank : interviewBank.filter((q) => q.category === category)),
    [category],
  );
  const question = React.useMemo(() => pickRandom(pool, seed), [pool, seed]);

  React.useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setTimer((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, [running]);

  const next = () => {
    setSeed((s) => s + Math.floor(Math.random() * 1000) + 1);
    setReveal(false);
    setTimer(0);
    setRunning(false);
  };

  const minutes = Math.floor(timer / 60);
  const secs = timer % 60;

  return (
    <div className="container py-12" data-testid="mock-interview-page">
      <h1 className="text-3xl font-semibold tracking-tight">Mock interview randomiser</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        Drill recall and timing. Pick a category, start the timer, talk for two minutes, then
        reveal the starter answer.
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <label className="text-sm">
          Category
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            data-testid="mock-category"
            className="ml-2 rounded-md border border-border bg-background px-2 py-1.5"
          >
            <option value="All">All</option>
            {interviewCategories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <Button onClick={next} data-testid="mock-next">Next prompt</Button>
        <Button variant="outline" onClick={() => setRunning((r) => !r)} data-testid="mock-timer">
          {running ? "Pause" : "Start"} timer
        </Button>
        <span className="font-mono text-sm tabular-nums" data-testid="mock-time">
          {String(minutes).padStart(2, "0")}:{String(secs).padStart(2, "0")}
        </span>
      </div>

      <div className="mt-8 rounded-lg border border-border bg-card p-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="muted">{question.category}</Badge>
          <Badge variant="outline">{question.difficulty}</Badge>
        </div>
        <h2 className="mt-3 text-2xl font-semibold tracking-tight" data-testid="mock-question">
          {question.question}
        </h2>
        {!reveal ? (
          <Button
            className="mt-4"
            variant="ghost"
            onClick={() => setReveal(true)}
            data-testid="mock-reveal"
          >
            Reveal starter answer
          </Button>
        ) : (
          <div className="mt-4">
            <p className="text-foreground/90">{question.starterAnswer}</p>
            {question.followUps && (
              <div className="mt-3 text-sm">
                <h3 className="font-semibold">Follow-ups</h3>
                <ul className="mt-1 list-disc pl-5 text-muted-foreground">
                  {question.followUps.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
