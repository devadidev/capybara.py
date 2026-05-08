"use client";

import * as React from "react";
import { interviewBank, interviewCategories } from "@/content/interviewBank";
import { Badge } from "@/components/ui/Badge";

export default function InterviewPage() {
  const [category, setCategory] = React.useState<string>("All");
  const [difficulty, setDifficulty] = React.useState<string>("All");
  const [query, setQuery] = React.useState("");

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return interviewBank.filter((qi) => {
      if (category !== "All" && qi.category !== category) return false;
      if (difficulty !== "All" && qi.difficulty !== difficulty) return false;
      if (q && !qi.question.toLowerCase().includes(q) && !qi.starterAnswer.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [category, difficulty, query]);

  return (
    <div className="container py-12" data-testid="interview-page">
      <h1 className="text-3xl font-semibold tracking-tight">Interview question bank</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        {interviewBank.length} prompts across recruiter, behavioural, system design, test strategy,
        trading, crypto and reliability. Each ships with a starter answer to refine and rehearse.
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        <input
          type="search"
          aria-label="Search interview questions"
          placeholder="Search questions…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          data-testid="interview-search"
          className="h-10 w-full max-w-xs rounded-md border border-border bg-background px-3 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          data-testid="interview-category"
          className="h-10 rounded-md border border-border bg-background px-3 text-sm"
        >
          <option value="All">All categories</option>
          {interviewCategories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
          data-testid="interview-difficulty"
          className="h-10 rounded-md border border-border bg-background px-3 text-sm"
        >
          <option value="All">All difficulties</option>
          <option value="Warm-up">Warm-up</option>
          <option value="Core">Core</option>
          <option value="Stretch">Stretch</option>
        </select>
      </div>

      <ul className="mt-8 space-y-4">
        {filtered.map((q) => (
          <li
            key={q.id}
            className="rounded-lg border border-border bg-card p-5"
            data-testid={`interview-q-${q.id}`}
          >
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="muted">{q.category}</Badge>
              <Badge variant="outline">{q.difficulty}</Badge>
            </div>
            <h2 className="mt-2 text-lg font-semibold">{q.question}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{q.starterAnswer}</p>
            {q.followUps && q.followUps.length > 0 && (
              <details className="mt-3 text-sm">
                <summary className="cursor-pointer text-muted-foreground">
                  Follow-ups ({q.followUps.length})
                </summary>
                <ul className="mt-2 space-y-1 pl-4 text-muted-foreground">
                  {q.followUps.map((f) => (
                    <li key={f}>· {f}</li>
                  ))}
                </ul>
              </details>
            )}
          </li>
        ))}
      </ul>
      {filtered.length === 0 && <p className="mt-8 text-sm text-muted-foreground">No matches.</p>}
    </div>
  );
}
