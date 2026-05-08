import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { modules } from "@/content/modules";

export const metadata = { title: "Modules · Exchange SDET" };

export default function ModulesPage() {
  return (
    <div className="container py-12" data-testid="modules-page">
      <h1 className="text-3xl font-semibold tracking-tight">All modules</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        13 modules from market fundamentals to interview mastery. Each lesson includes the SDET
        risk angle, common bugs, how to test, an interview answer and a hands-on exercise.
      </p>

      <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {modules.map((m) => (
          <Link
            key={m.slug}
            href={`/modules/${m.slug}`}
            data-testid={`module-card-${m.slug}`}
            className="block rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Card className="h-full transition-colors hover:border-primary">
              <CardHeader>
                <Badge variant="muted" className="w-fit">Module {m.number}</Badge>
                <CardTitle className="mt-2">{m.title}</CardTitle>
                <CardDescription>{m.tagline}</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-1 text-xs text-muted-foreground">
                  {m.outcomes.map((o) => (
                    <li key={o} className="flex gap-2">
                      <span aria-hidden>›</span>
                      <span>{o}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-xs text-muted-foreground">
                  {m.lessons.length} lessons · {m.lessons.reduce((a, l) => a + l.minutes, 0)} min
                </p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
