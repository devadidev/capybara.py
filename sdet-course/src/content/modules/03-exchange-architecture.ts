import type { Module } from "../types";

const lesson = (slug: string, title: string, summary: string, body: Partial<{
  firstPrinciples: string;
  simpleExample: string;
  tradingExample: string;
  qaAngle: string;
  commonBugs: string[];
  howToTest: string[];
  interviewAnswer: string;
  exercise: { prompt: string; hint?: string };
}>) => ({
  slug,
  title,
  summary,
  minutes: 6,
  firstPrinciples: body.firstPrinciples ?? "",
  simpleExample: body.simpleExample ?? "",
  tradingExample: body.tradingExample ?? "",
  qaAngle: body.qaAngle ?? "",
  commonBugs: body.commonBugs ?? [],
  howToTest: body.howToTest ?? [],
  interviewAnswer: body.interviewAnswer ?? "",
  exercise: body.exercise ?? { prompt: "" },
});

export const moduleExchangeArchitecture: Module = {
  slug: "exchange-architecture",
  number: 3,
  title: "Exchange Architecture",
  tagline: "Tour every component you'll be asked to test in a system design interview.",
  description:
    "An exchange is a federation of strict-purpose services connected by event streams. Walk through each tier, learn its contract, and see where SDET attention pays off.",
  outcomes: [
    "Diagram a full exchange from client UI to on-chain settlement.",
    "Identify failure modes per service.",
    "Speak the architecture in interviews with concrete defenses.",
  ],
  lessons: [
    lesson(
      "client-ui",
      "Client UI",
      "The trader-facing app: web, mobile and desktop terminals.",
      {
        firstPrinciples:
          "The UI is the place where humans express intent and receive state. It must reconcile its view with authoritative server state continuously, not optimistically.",
        simpleExample: "Online banking apps display 'last updated' timestamps for the same reason.",
        tradingExample:
          "Position page must reconcile against private WS, REST snapshot and the matching engine; any drift is reported.",
        qaAngle:
          "UI bugs cost money when users trade against stale state. Visual regression alone doesn't catch them.",
        commonBugs: [
          "Stale price displayed during reconnect.",
          "Order action enabled before account is fully loaded.",
          "Optimistic updates not rolled back on rejection.",
        ],
        howToTest: [
          "Playwright + WS interception harness drives the UI under network failures.",
          "Snapshot-vs-displayed-state reconciliation in E2E.",
        ],
        interviewAnswer:
          "I treat the UI as a derived view of authoritative server state. My E2E tests verify every state change against the canonical event stream, not just the screen.",
        exercise: {
          prompt: "List five UI invariants that should never be violated regardless of network state.",
        },
      },
    ),
    lesson("rest-api", "REST API", "The request/response surface for the exchange.", {
      firstPrinciples:
        "REST is synchronous and idempotent. It's the API for state mutation (place order, cancel, set leverage) and snapshots (positions, history).",
      simpleExample: "An ATM: each transaction is request/response with a printed receipt.",
      tradingExample:
        "POST /v1/orders carries client_order_id for idempotency; idempotent retries are mandatory under flaky networks.",
      qaAngle: "REST contract = schemas + idempotency + rate limits + auth + error model.",
      commonBugs: [
        "Idempotency key dropped on retry path.",
        "5xx hides a side effect already applied.",
        "Pagination skips records when filtered concurrently.",
      ],
      howToTest: [
        "Contract suite covering all schemas, error codes, and idempotency under retries.",
        "Property test: same client_order_id submitted N times produces exactly one order.",
      ],
      interviewAnswer:
        "I codify the REST contract as machine-checkable schemas and idempotency property tests, and gate every deploy with the suite. The hardest defects come from retry handling, so I attack that explicitly.",
      exercise: { prompt: "Design idempotency tests for POST /orders, POST /cancel, and POST /amend." },
    }),
    lesson(
      "websocket-gateway",
      "WebSocket Gateway",
      "The push channel for order book, trades and account updates.",
      {
        firstPrinciples:
          "WS is asynchronous and stateful. It is the API for streaming. The gateway authenticates, authorises, multiplexes, and reconnects.",
        simpleExample:
          "Live sports app streaming match events: missed events must be recoverable on reconnect.",
        tradingExample:
          "Public order book stream ships snapshot then deltas; private streams ship account, order, and position updates.",
        qaAngle:
          "Critical invariants: monotonic sequence, snapshot+delta consistency, clean reconnect, no message loss/duplication, backpressure handling.",
        commonBugs: [
          "Sequence number resets on reconnect without snapshot replay.",
          "Two streams from the same user double-bill rate limit.",
          "Backpressure drops messages silently.",
        ],
        howToTest: [
          "Long-running consumers asserting sequence and reconciliation.",
          "Forced disconnect/reconnect drills; assert recovery within SLO.",
          "Synthetic burst tests for backpressure.",
        ],
        interviewAnswer:
          "I design WS testing around invariants: sequence monotonicity, snapshot+delta equivalence, recoverability and bounded latency. I treat the gateway as the most likely place for silent data loss.",
        exercise: {
          prompt: "Design a chaos drill that forces 3 reconnects per minute and asserts no event loss.",
        },
      },
    ),
    lesson("auth-session", "Auth and Session Service", "Identity and permissioning.", {
      firstPrinciples:
        "Every request must answer: who are you, what can you do, and is your credential still valid? Sessions are the cheap cache; auth is the source of truth.",
      simpleExample: "Hotel keycards: encoded credentials with an expiry, revocable from the front desk.",
      tradingExample:
        "API keys with scoped permissions (read, trade, withdraw) and IP allowlists; revocation must propagate within seconds.",
      qaAngle:
        "Auth bugs are existential. Test every permission boundary, every revocation path, every refresh case.",
      commonBugs: [
        "Cached permission set survives a revocation.",
        "Refresh token reuse not detected.",
        "Cross-tenant data leakage via missing user_id filter.",
      ],
      howToTest: [
        "Permission matrix tests across roles.",
        "Revoke-and-replay tests measuring revocation propagation latency.",
      ],
      interviewAnswer:
        "I build a permission-matrix test suite that asserts every API enforces the documented role; I gate revocation latency with an SLO, and I run continuous synthetic tests for cross-tenant leakage.",
      exercise: { prompt: "Define a permission matrix for keys with scopes (read, trade, withdraw)." },
    }),
    lesson("order-gateway", "Order Gateway", "The fast path from client to matching engine.", {
      firstPrinciples:
        "The gateway accepts orders, applies pre-trade checks, assigns sequencing, and forwards to the matching engine. Latency budget is microseconds.",
      simpleExample: "Air traffic control: every plane funnels through one queue with strict ordering.",
      tradingExample:
        "Risk pre-checks here: sufficient margin, valid order type, post-only invariants. Failures must be returned with explicit reason codes.",
      qaAngle:
        "Latency, fairness, and back-pressure are testable. Every reject path is testable. Sequence integrity is a hard invariant.",
      commonBugs: [
        "Risk pre-check uses cached margin.",
        "Burst of orders for a user exceeds rate limit but partial set leaks through.",
        "Sequence number wraps and engine accepts stale order.",
      ],
      howToTest: [
        "Property: all sequenced orders fed to engine in monotonic order.",
        "Burst tests with mixed valid/invalid orders to verify ordering and rejection cleanliness.",
      ],
      interviewAnswer:
        "The gateway is the fairness layer. I assert sequenced ordering as a hard invariant, test every reject reason, and run latency SLO tests in CI.",
      exercise: { prompt: "List five invariants the order gateway must hold under burst load." },
    }),
    lesson("matching-engine", "Matching Engine", "The deterministic core of the exchange.", {
      firstPrinciples:
        "The matching engine consumes a sequenced stream of orders and produces a sequenced stream of fills. Determinism is the most important property: same input, same output, replayable forever.",
      simpleExample: "An auctioneer who follows strict price-time priority and never improvises.",
      tradingExample:
        "Single-threaded core engine with input queue and output queue. Snapshots taken periodically for restart.",
      qaAngle:
        "Replay testing, property tests, and snapshot-restore are the three pillars of matching engine quality.",
      commonBugs: [
        "Floating point arithmetic in price comparison.",
        "Cancel ordering races with partial fill.",
        "Snapshot misses an in-flight order at restart.",
      ],
      howToTest: [
        "Replay every production session through a shadow engine.",
        "Property tests: price-time priority, conservation of size, idempotent replays.",
      ],
      interviewAnswer:
        "I treat the matching engine as a pure state machine with a contract: deterministic, conservative of size and money, replayable. My SDET work is to make those properties visible and continuously checked.",
      exercise: {
        prompt: "Write three property statements: determinism, price-time priority, conservation.",
      },
    }),
    lesson("risk-engine", "Risk Engine", "Real-time evaluator of account safety.", {
      firstPrinciples:
        "The risk engine evaluates account state continuously and against every event. It approves new orders, monitors for liquidations, and adjusts margin requirements.",
      simpleExample: "Anti-fraud at a credit card company: a continuous scoring model that approves or blocks each charge.",
      tradingExample:
        "Risk engine reads mark price ticks, position updates, and margin changes; emits liquidation triggers and approve/reject for new orders.",
      qaAngle:
        "Risk engine bugs are silent and catastrophic. Test every input source for staleness, every transition for atomicity.",
      commonBugs: [
        "Margin recomputed without including in-flight order.",
        "Mark price tick missed; risk uses stale value.",
        "Liquidation deferred to next tick incorrectly.",
      ],
      howToTest: [
        "Replay-driven scenario tests over historical data.",
        "Property: equity ≥ maintenance ⇒ no liquidation in this tick.",
      ],
      interviewAnswer:
        "Risk engine quality is built on replayability. I require a deterministic shadow run on production data and treat any divergence as a release blocker.",
      exercise: {
        prompt: "Outline a shadow-replay rig comparing a candidate risk engine to production output.",
      },
    }),
    lesson("margin-engine", "Margin Engine", "Calculates initial and maintenance margin per account.", {
      firstPrinciples:
        "Margin engine computes account-wide and position-wide margin requirements based on positions, leverage, and risk parameters. It feeds the risk engine.",
      simpleExample: "Loan officer continuously revaluing collateral as the market moves.",
      tradingExample:
        "Switching from cross to isolated margin recomputes per-position requirements; results must be transactional.",
      qaAngle: "Test every leverage tier boundary and every cross/isolated transition.",
      commonBugs: [
        "Margin recomputation not triggered by leverage change.",
        "Tier table loaded once at startup; never refreshed.",
      ],
      howToTest: [
        "Boundary tests on every tier.",
        "Reconcile margin in a recomputation pipeline against engine output.",
      ],
      interviewAnswer:
        "Margin computation is one of the most error-prone money-touching pieces. I make it a pure function, fuzz it, and run a continuous recomputation reconciler.",
      exercise: { prompt: "Recompute margin for a 3-position account in pseudocode." },
    }),
    lesson("liquidation-engine", "Liquidation Engine", "Force-closes under-margined accounts.", {
      firstPrinciples:
        "The liquidation engine reacts to risk-engine triggers and submits forced orders, possibly across multiple positions for portfolio margin.",
      simpleExample: "Auto-pilot disengaging fly-by-wire when stall detected.",
      tradingExample:
        "Triggered by mark price crossing maintenance threshold; coordinates with insurance fund and ADL.",
      qaAngle: "Idempotency, atomicity and ordering are everything.",
      commonBugs: [
        "Liquidation fires twice on retry.",
        "Insurance contribution computed before bankruptcy price reached.",
      ],
      howToTest: [
        "Drive mark prices through the boundary in many shapes.",
        "Chaos: kill liquidation worker mid-batch and assert idempotent recovery.",
      ],
      interviewAnswer:
        "I'd build a deterministic test rig that replays liquidation flow under every shape of mark-price stress, including oracle outage, and asserts no double-liquidation and full insurance accounting.",
      exercise: { prompt: "Draw the liquidation event flow including insurance fund and ADL." },
    }),
    lesson("market-data-service", "Market Data Service", "Publishes public state to clients.", {
      firstPrinciples:
        "Market data fans out matching engine state to thousands of clients. It is the bandwidth-heaviest tier on the venue.",
      simpleExample: "Stadium scoreboard ↔ multiple displays around the venue, all showing the same canonical state.",
      tradingExample:
        "Snapshot+delta order book streams; trade tape; ticker; mark price feed.",
      qaAngle:
        "Schema correctness, sequence integrity, fanout reliability, latency SLO and backpressure.",
      commonBugs: [
        "Different replicas publish different sequence numbers.",
        "Trade tape missed events on a deploy.",
      ],
      howToTest: [
        "Continuous consumers in test envs reconciling across replicas.",
        "Burst load tests against SLO.",
      ],
      interviewAnswer:
        "Market data is an SLO-driven public contract. I monitor and gate releases on per-stream latency, ordering, and replica equivalence.",
      exercise: { prompt: "Define SLO targets for top-of-book latency and trade tape completeness." },
    }),
    lesson("index-oracle-service", "Index and Oracle Service", "Aggregates external prices and posts to consumers.", {
      firstPrinciples:
        "Index service computes the venue's reference price; oracle service signs and broadcasts it to on-chain or external consumers.",
      simpleExample: "Ratings agency: aggregates external data and publishes a signed score.",
      tradingExample: "Outage of one contributor must be tolerated; signers rotated periodically.",
      qaAngle: "Reconciliation against an independent recomputation; staleness alerts.",
      commonBugs: ["Stale contributor not dropped.", "Signer key rotated mid-flight without coordination."],
      howToTest: ["Recompute index in a separate pipeline and reconcile.", "Replay oracle outages."],
      interviewAnswer:
        "Index/oracle is an external-facing source of truth; I require redundancy, recomputation reconciliation, and explicit fallback documentation.",
      exercise: { prompt: "List the SLO and degradation policy for index service under contributor outage." },
    }),
    lesson(
      "wallet-custody-onchain-settlement",
      "Wallet, Custody and On-chain Settlement",
      "Where deposits, withdrawals and on-chain proofs live.",
      {
        firstPrinciples:
          "Custody is the physical location of funds. Wallet service tracks balances; on-chain settlement contracts enforce them; bridges move them.",
        simpleExample: "Bank vault + ledger book + wire transfer rails.",
        tradingExample:
          "On Paradex, on-chain settlement uses Starknet contracts; deposits are bridged from L1.",
        qaAngle: "Reconciliation of off-chain ledger vs on-chain state is a primary SDET responsibility.",
        commonBugs: [
          "Off-chain credit before on-chain confirmation finalised.",
          "Withdrawal allowed during chain reorg window.",
        ],
        howToTest: [
          "Continuous reconciliation: off-chain balance vs on-chain balance.",
          "Forked-chain testing for reorg behaviour.",
        ],
        interviewAnswer:
          "On-chain reconciliation is the single most important defense for an on-chain venue. I'd run continuous proofs that off-chain ledger equals on-chain state to the wei, and I'd treat any divergence as a P0 page.",
        exercise: { prompt: "Define a reconciliation job comparing off-chain and on-chain balances." },
      },
    ),
    lesson(
      "database-event-store",
      "Database and Event Store",
      "Source-of-truth persistence for state and events.",
      {
        firstPrinciples:
          "The exchange persists immutable events (fills, orders) and derived state. Event store is the audit trail; database is the queryable view.",
        simpleExample: "Accounting system: journal of transactions plus running balances.",
        tradingExample: "Append-only event log per market drives derived state and analytics.",
        qaAngle:
          "Event ordering, idempotency, replay and schema evolution are testable. Derived state must be regeneratable from events.",
        commonBugs: [
          "Event ordering broken by parallel consumers.",
          "Schema migration loses field via missing default.",
        ],
        howToTest: [
          "Regenerate derived state from events and reconcile.",
          "Schema evolution drills with old + new consumers.",
        ],
        interviewAnswer:
          "I require derived state to be regeneratable from the event log. That gives me a continuous test for correctness and a recovery path under disaster.",
        exercise: { prompt: "Outline a derived-state regeneration test for the position table." },
      },
    ),
    lesson("audit-trail", "Audit Trail", "Permanent record for ops, support and regulators.", {
      firstPrinciples:
        "The audit trail is the immutable history of every money-touching event. Used for support, dispute resolution, regulator queries and post-mortems.",
      simpleExample: "Banking ledger that you can never edit, only append corrections.",
      tradingExample: "Every order, fill, funding, liquidation and settlement event recorded with correlation IDs.",
      qaAngle: "Completeness and correlation. Every event traceable end-to-end across services.",
      commonBugs: [
        "Correlation ID lost between gateway and engine.",
        "Audit log missing under chaos restart.",
      ],
      howToTest: [
        "Trace test that drives one order and asserts every expected audit row.",
        "Chaos drills asserting no audit loss.",
      ],
      interviewAnswer:
        "I treat the audit trail as a public commitment. Every test I design checks that the audit row exists and is correlatable across services.",
      exercise: { prompt: "Design a trace test that validates one order produces the expected audit chain." },
    }),
    lesson("observability-stack", "Observability Stack", "Logs, metrics, traces and dashboards.", {
      firstPrinciples:
        "Observability turns the system into an instrument: logs are the narrative, metrics the dashboard, traces the X-ray. Each is tunable; together they let you ask any question of production.",
      simpleExample:
        "Cars combine speedometer (metric), dashboard warnings (alerts), event recorder (logs) and OBD diagnostics (traces).",
      tradingExample:
        "Trade-rate metric per market; correlation IDs from REST through gateway, engine, settlement; dashboards per service.",
      qaAngle:
        "Observability gaps are quality gaps. SDETs should treat them as test-coverage gaps and own dashboards for shipped features.",
      commonBugs: [
        "Logs leak PnL or API keys.",
        "Trace span missing on retried path.",
      ],
      howToTest: [
        "Synthetic transactions verifying trace and log coverage.",
        "Log scrubber tests asserting no sensitive data leaks.",
      ],
      interviewAnswer:
        "Every feature I ship has dashboards, traces, and logs covering its happy path and its failure modes. I treat observability as a gating requirement, not a follow-up.",
      exercise: { prompt: "List the dashboards and alerts you'd require before launching a new market." },
    }),
  ],
};
