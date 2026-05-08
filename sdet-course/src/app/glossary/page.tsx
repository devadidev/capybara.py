"use client";

import * as React from "react";
import { glossary } from "@/content/glossary";
import { Badge } from "@/components/ui/Badge";

export default function GlossaryPage() {
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState<string>("All");

  const categories = React.useMemo(
    () => ["All", ...Array.from(new Set(glossary.map((g) => g.category))).sort()],
    [],
  );

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return glossary
      .filter((g) => (category === "All" ? true : g.category === category))
      .filter(
        (g) =>
          q === "" ||
          g.term.toLowerCase().includes(q) ||
          g.definition.toLowerCase().includes(q),
      )
      .sort((a, b) => a.term.localeCompare(b.term));
  }, [query, category]);

  return (
    <div className="container py-12" data-testid="glossary-page">
      <h1 className="text-3xl font-semibold tracking-tight">Glossary</h1>
      <p className="mt-2 text-muted-foreground">
        {glossary.length} terms covering trading, derivatives, exchange architecture, on-chain
        validation, reliability and security.
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        <input
          type="search"
          aria-label="Search glossary"
          placeholder="Search terms…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          data-testid="glossary-search"
          className="h-10 w-full max-w-xs rounded-md border border-border bg-background px-3 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        />
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`rounded-md border px-3 py-1 text-xs ${
                category === c
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <ul className="mt-8 grid gap-4 md:grid-cols-2">
        {filtered.map((g) => (
          <li
            key={g.term}
            className="rounded-lg border border-border bg-card p-4"
            data-testid={`glossary-entry-${g.term.toLowerCase().replace(/\s+/g, "-")}`}
          >
            <div className="flex items-start justify-between gap-2">
              <h2 className="font-semibold">{g.term}</h2>
              <Badge variant="muted">{g.category}</Badge>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{g.definition}</p>
          </li>
        ))}
      </ul>
      {filtered.length === 0 && (
        <p className="mt-8 text-sm text-muted-foreground">No matches.</p>
      )}
    </div>
  );
}
