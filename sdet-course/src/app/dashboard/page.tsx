import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { modules, totalLessonCount, totalMinutes } from "@/content/modules";
import { interviewBank } from "@/content/interviewBank";
import { glossary } from "@/content/glossary";

export const metadata = { title: "Course dashboard · Exchange SDET" };

export default function DashboardPage() {
  return (
    <div className="container py-12" data-testid="dashboard">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Course dashboard</h1>
          <p className="mt-2 text-muted-foreground">
            Your hub for modules, labs, glossary, and interview prep.
          </p>
        </div>
        <div className="grid grid-cols-3 gap-6 text-sm">
          <div>
            <div className="text-muted-foreground">Modules</div>
            <div className="text-2xl font-semibold">{modules.length}</div>
          </div>
          <div>
            <div className="text-muted-foreground">Lessons</div>
            <div className="text-2xl font-semibold">{totalLessonCount()}</div>
          </div>
          <div>
            <div className="text-muted-foreground">Estimated</div>
            <div className="text-2xl font-semibold">{Math.round(totalMinutes() / 60)}h</div>
          </div>
        </div>
      </div>

      <section className="mt-10">
        <h2 className="text-lg font-semibold tracking-tight">Modules</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {modules.map((m) => (
            <Link
              key={m.slug}
              href={`/modules/${m.slug}`}
              data-testid={`dashboard-module-${m.slug}`}
              className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg"
            >
              <Card className="h-full transition-colors hover:border-primary">
                <CardHeader>
                  <Badge variant="muted" className="w-fit">Module {m.number}</Badge>
                  <CardTitle className="mt-2">{m.title}</CardTitle>
                  <CardDescription>{m.tagline}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-muted-foreground">
                    {m.lessons.length} lessons · {m.lessons.reduce((a, l) => a + l.minutes, 0)} min
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Link href="/labs" className="block">
          <Card className="h-full transition-colors hover:border-primary">
            <CardHeader>
              <CardTitle>Interactive labs</CardTitle>
              <CardDescription>Order book, matching engine, margin and WS simulators.</CardDescription>
            </CardHeader>
          </Card>
        </Link>
        <Link href="/glossary" className="block">
          <Card className="h-full transition-colors hover:border-primary">
            <CardHeader>
              <CardTitle>Glossary</CardTitle>
              <CardDescription>{glossary.length} crisp definitions of every term.</CardDescription>
            </CardHeader>
          </Card>
        </Link>
        <Link href="/interview" className="block">
          <Card className="h-full transition-colors hover:border-primary">
            <CardHeader>
              <CardTitle>Interview question bank</CardTitle>
              <CardDescription>{interviewBank.length} prompts with starter answers.</CardDescription>
            </CardHeader>
          </Card>
        </Link>
      </section>
    </div>
  );
}
