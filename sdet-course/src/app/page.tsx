import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { AnimatedOrderBook } from "@/components/AnimatedOrderBook";
import { modules, totalLessonCount, totalMinutes } from "@/content/modules";

const FEATURES = [
  {
    title: "First-principles curriculum",
    body: "13 modules from market fundamentals to on-chain settlement, each lesson framed around testable invariants.",
  },
  {
    title: "Interactive labs",
    body: "Build intuition with order book, matching engine, margin and WebSocket simulators that run locally in your browser.",
  },
  {
    title: "Interview-ready",
    body: "Question bank, system-design and test-strategy prompts, plus a mock interview randomiser for drilling.",
  },
  {
    title: "Production-grade",
    body: "Next.js App Router, TypeScript, Vitest, Playwright and GitHub Actions out of the box. Vercel-ready.",
  },
];

export default function HomePage() {
  const lessons = totalLessonCount();
  const minutes = totalMinutes();

  return (
    <>
      <section className="relative overflow-hidden">
        <div className="grid-bg absolute inset-0 opacity-50" aria-hidden />
        <div className="hero-gradient absolute inset-0" aria-hidden />
        <div className="container relative grid gap-12 py-20 lg:grid-cols-[1.2fr_1fr] lg:py-28">
          <div className="flex flex-col items-start">
            <Badge variant="default" className="mb-6">
              Crypto derivatives · Senior / Principal SDET
            </Badge>
            <h1
              className="text-balance text-4xl font-semibold tracking-tight md:text-5xl lg:text-6xl"
              data-testid="hero-title"
            >
              Master the test surface of a crypto derivatives exchange.
            </h1>
            <p className="mt-6 max-w-xl text-pretty text-lg text-muted-foreground">
              An interactive, local-first course for senior testers preparing for principal-level
              SDET roles at venues like Paradex. From first principles to mock interviews, with
              interactive labs and rigorous test patterns.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/dashboard">
                <Button size="lg" data-testid="cta-start">Start the course</Button>
              </Link>
              <Link href="/labs">
                <Button size="lg" variant="outline" data-testid="cta-labs">
                  Open the labs
                </Button>
              </Link>
            </div>
            <dl className="mt-10 grid grid-cols-3 gap-6 text-sm">
              <div>
                <dt className="text-muted-foreground">Modules</dt>
                <dd className="text-2xl font-semibold">{modules.length}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Lessons</dt>
                <dd className="text-2xl font-semibold">{lessons}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Estimated</dt>
                <dd className="text-2xl font-semibold">{Math.round(minutes / 60)}h</dd>
              </div>
            </dl>
          </div>
          <div className="flex flex-col items-stretch justify-center gap-4">
            <AnimatedOrderBook />
            <p className="text-xs text-muted-foreground">
              Live preview of the order book lab. Built with Framer Motion; deterministic seed for testing.
            </p>
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-muted/40">
        <div className="container py-16">
          <h2 className="text-2xl font-semibold tracking-tight">Why this course</h2>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Built like the systems it teaches. Every lesson includes the SDET risk angle, common
            bugs, how to test, an interview-ready answer, and a hands-on exercise.
          </p>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {FEATURES.map((f) => (
              <Card key={f.title}>
                <CardHeader>
                  <CardTitle>{f.title}</CardTitle>
                  <CardDescription>{f.body}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border">
        <div className="container py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">Curriculum overview</h2>
              <p className="mt-2 max-w-2xl text-muted-foreground">
                13 modules. Click any module to drill into its lessons.
              </p>
            </div>
            <Link href="/modules">
              <Button variant="outline" data-testid="cta-modules">All modules</Button>
            </Link>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {modules.slice(0, 6).map((m) => (
              <Link
                key={m.slug}
                href={`/modules/${m.slug}`}
                className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <Card className="h-full transition-colors hover:border-primary">
                  <CardHeader>
                    <Badge variant="muted" className="w-fit">Module {m.number}</Badge>
                    <CardTitle className="mt-2">{m.title}</CardTitle>
                    <CardDescription>{m.tagline}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs text-muted-foreground">
                      {m.lessons.length} lessons ·
                      {" "}
                      {m.lessons.reduce((a, l) => a + l.minutes, 0)} min
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
