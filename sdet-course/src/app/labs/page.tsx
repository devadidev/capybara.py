import Link from "next/link";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";

const LABS = [
  {
    href: "/labs/order-book",
    title: "Order book simulator",
    description: "Place limit and market orders against a live local book; verify invariants.",
    badge: "Trading",
  },
  {
    href: "/labs/matching-engine",
    title: "Matching engine simulator",
    description: "Watch price-time priority play out across a sequence of orders.",
    badge: "Engine",
  },
  {
    href: "/labs/margin",
    title: "Margin / liquidation calculator",
    description: "Compute liquidation price, equity and margin under any input.",
    badge: "Risk",
  },
  {
    href: "/labs/websocket",
    title: "WebSocket stream simulator",
    description: "Inject duplicates, gaps, stale data and reconnects; observe consumer behaviour.",
    badge: "Streaming",
  },
  {
    href: "/labs/scenario-generator",
    title: "Test case generator",
    description: "Generate trading scenarios across leverage, side, oracle health and more.",
    badge: "Test design",
  },
  {
    href: "/labs/api-strategy",
    title: "API test strategy builder",
    description: "Pick the layers, gates and contracts for a given exchange surface.",
    badge: "Strategy",
  },
  {
    href: "/labs/incident-drill",
    title: "Incident response drill",
    description: "Walk through an exchange incident timeline with checklists.",
    badge: "Reliability",
  },
  {
    href: "/mock-interview",
    title: "Mock interview randomiser",
    description: "Random prompts for whiteboard practice across categories and difficulty.",
    badge: "Interview",
  },
];

export const metadata = { title: "Labs · Exchange SDET" };

export default function LabsPage() {
  return (
    <div className="container py-12" data-testid="labs-page">
      <h1 className="text-3xl font-semibold tracking-tight">Interactive labs</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        Hands-on simulators and exercises that build real intuition. Everything runs locally — no
        external services or accounts required.
      </p>
      <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {LABS.map((lab) => (
          <Link
            key={lab.href}
            href={lab.href}
            data-testid={`lab-card-${lab.href.split("/").pop()}`}
            className="block rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Card className="h-full transition-colors hover:border-primary">
              <CardHeader>
                <span className="inline-flex w-fit rounded-md border border-border bg-muted px-2 py-0.5 text-xs">
                  {lab.badge}
                </span>
                <CardTitle className="mt-2">{lab.title}</CardTitle>
                <CardDescription>{lab.description}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
