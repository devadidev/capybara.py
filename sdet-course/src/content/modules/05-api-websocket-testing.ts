import type { Module } from "../types";
import { lesson } from "../lessonHelper";

export const moduleApiWebSocketTesting: Module = {
  slug: "api-websocket-testing",
  number: 5,
  title: "API and WebSocket Testing",
  tagline: "REST and WebSocket as testable contracts under chaos.",
  description:
    "Treat the public API as a binding contract: schemas, semantics, latency, recovery and failure modes. Build a reliable harness that fails noisily when the contract is broken.",
  outcomes: [
    "Specify REST and WS contracts as testable invariants.",
    "Design WS reconnection, ordering and deduplication tests.",
    "Run chaos experiments without breaking production.",
  ],
  lessons: [
    lesson({
      slug: "rest-vs-websocket",
      title: "REST vs WebSocket from First Principles",
      summary: "Synchronous request/response vs persistent streams. Pick on semantics, not preference.",
      firstPrinciples:
        "REST: client owns the request. Stateless. Idempotent if designed well. WS: server pushes events. Stateful. Order and recovery are the client's problem.",
      simpleExample: "REST is a phone call; WS is a walkie-talkie.",
      tradingExample: "Place order via REST (need a confirmed ack). Subscribe to fills via WS (real-time push).",
      qaAngle: "Different test surfaces. REST: schemas, errors, idempotency. WS: ordering, recovery, completeness.",
      commonBugs: ["Using WS where REST is needed (no ack semantics).", "REST polling instead of WS, missing fills."],
      howToTest: ["Contract suite per channel.", "Cross-channel reconciliation."],
      interviewAnswer:
        "I treat REST and WS as separate contract surfaces with different invariants. My harness tests them independently and reconciles them against each other on the same account.",
      exercise: { prompt: "List five REST endpoints and three WS streams; document the contract for each." },
    }),
    lesson({
      slug: "snapshot-delta-model",
      title: "Snapshot + Delta Model",
      summary: "Initial full state, then incremental updates with strict ordering.",
      firstPrinciples:
        "On connect, server sends a snapshot. After that, deltas with sequence numbers. Client applies deltas to the snapshot. Reconnect re-syncs.",
      simpleExample: "Live sports app: initial scoreboard plus incremental events.",
      tradingExample: "Order book stream: full snapshot first, then 'add', 'change', 'delete' events.",
      qaAngle: "Replay deltas onto a snapshot and assert match with engine.",
      commonBugs: [
        "Delta arrives before snapshot finished applying.",
        "Sequence number reset without resynchronisation.",
      ],
      howToTest: ["Long-running consumer reconciles vs engine state.", "Forced disconnect/reconnect drills."],
      interviewAnswer:
        "I codify snapshot+delta as a state machine in the test harness and continuously reconcile the consumer's view against the engine.",
      exercise: { prompt: "Sketch a TS class that maintains book state from snapshot+delta with reconnect handling." },
    }),
    lesson({
      slug: "order-book-stream-correctness",
      title: "Order Book Stream Correctness",
      summary: "The single most important public stream on the venue.",
      firstPrinciples:
        "Correctness = (no crossed/locked book) ∧ (sequence monotonic) ∧ (snapshot at connect equals engine state).",
      simpleExample: "Map app: location pin matches GPS. Anything else is wrong.",
      tradingExample: "Continuous reconcilers compare WS order book to a REST snapshot every minute.",
      qaAngle: "Reconciliation is a permanent test in the platform.",
      commonBugs: ["Engine view differs from WS view by up to 50ms.", "Snapshot received with stale sequence number."],
      howToTest: ["Long-lived consumer + reconciler.", "Property: book never crossed."],
      interviewAnswer:
        "I run an always-on reconciler that compares WS-derived state to the engine state and pages on persistent drift.",
      exercise: { prompt: "Define the alert thresholds for an order-book reconciliation drift." },
    }),
    lesson({
      slug: "account-update-streams",
      title: "Account Update Streams",
      summary: "Private push channel for orders, fills, balances.",
      firstPrinciples:
        "Account streams must be authoritative for the user's view. Drift between streams and REST history is dangerous.",
      simpleExample: "Bank push notifications: every transaction surfaces, with reconciliation against the statement.",
      tradingExample: "Fills arrive via private WS; user app must reconcile against REST history on reconnect.",
      qaAngle: "Fewer eyeballs but bigger impact when wrong: missed fills mean missed PnL.",
      commonBugs: ["Fill missed across reconnect.", "Balance update order wrong."],
      howToTest: [
        "Synthetic accounts trade continuously; assert WS = REST history at every interval.",
        "Reconnect drills with concurrent fills.",
      ],
      interviewAnswer:
        "I run synthetic-account chaos drills that trade continuously and assert WS and REST agree at all times.",
      exercise: { prompt: "Design a reconciliation routine for a private account stream after a forced reconnect." },
    }),
    lesson({
      slug: "reconnect-handling",
      title: "Reconnect Handling",
      summary: "Backoff, snapshot resync, and gap detection.",
      firstPrinciples:
        "On disconnect, client backs off, reconnects, re-authenticates, resubscribes, re-snapshots. Gaps are detected via sequence numbers.",
      simpleExample: "Phone call drops; you redial, re-establish, ask 'where were we?'",
      tradingExample: "Trader's market-making bot must resynchronise within X seconds; longer means SLO breach.",
      qaAngle: "Test backoff, jitter, snapshot replay, and post-reconnect equivalence.",
      commonBugs: ["Reconnect storm at recovery time.", "Backoff never resets after success."],
      howToTest: ["Forced disconnect drills with varied durations.", "Assert SLO on re-sync time."],
      interviewAnswer:
        "I bake reconnect SLOs into CI as a Playwright-driven chaos drill and require client libraries to ship with their own conformance suite.",
      exercise: { prompt: "Define a reconnect-time SLO for an order book client and write the test harness assertion." },
    }),
    lesson({
      slug: "duplicate-messages",
      title: "Duplicate Messages",
      summary: "Stream may emit a duplicate; client must dedupe by sequence or id.",
      firstPrinciples: "At-least-once delivery is the default. The client deduplicates; the server doesn't promise.",
      simpleExample: "Email server retry sending; you delete the duplicate.",
      tradingExample: "WS may resend last events on reconnect; ids and sequence numbers identify duplicates.",
      qaAngle: "Inject duplicates and assert client behaviour. Verify documented contract.",
      commonBugs: ["Dedupe key chosen poorly (timestamp).", "No dedupe; stream drift."],
      howToTest: ["Inject duplicates and assert state equivalence.", "Property: applying a duplicate is a no-op."],
      interviewAnswer:
        "I treat dedupe as a documented contract: the client dedupes by id; my tests inject duplicates and verify no state change.",
      exercise: { prompt: "Pick a dedupe key for a fills stream and justify it." },
    }),
    lesson({
      slug: "missing-messages",
      title: "Missing Messages",
      summary: "If a message is missed, the client must detect and recover.",
      firstPrinciples:
        "Sequence numbers + heartbeats are the gap-detection toolkit. Recovery is a snapshot replay.",
      simpleExample: "Reading a serial novel with chapter numbers; if chapter 4 is missing you know to ask the publisher.",
      tradingExample: "Sequence gap detected → client reconnects and resnapshots.",
      qaAngle: "Inject gaps; assert detection and recovery.",
      commonBugs: ["No sequence number; gap invisible.", "Heartbeat too long; gap detected too late."],
      howToTest: ["Drop messages in test harness; assert recovery.", "Set heartbeat SLO and test it."],
      interviewAnswer:
        "I require sequence numbers and heartbeats with documented gap-detection thresholds, and I drill the recovery path in CI.",
      exercise: { prompt: "Define heartbeat and gap-detection SLOs for a public WS stream." },
    }),
    lesson({
      slug: "stale-data",
      title: "Stale Data",
      summary: "Connection alive but data not fresh.",
      firstPrinciples:
        "A connection can be open but the publisher stuck. Heartbeats catch some cases; freshness assertions catch the rest.",
      simpleExample: "TV tuner stuck on a frozen frame; the channel is on but nothing is moving.",
      tradingExample: "Mark price stream stuck; risk engine still acts on it. Catastrophic.",
      qaAngle: "Freshness assertions: 'no event older than X ms; no gap longer than Y ms'.",
      commonBugs: ["Pub frozen but heartbeat alive.", "Consumer caches a stale value as 'last good'."],
      howToTest: [
        "Inject silence in publisher; assert detection.",
        "Reconcile timestamps in stream against wall clock.",
      ],
      interviewAnswer:
        "Freshness is a hard SLO. I publish freshness metrics for every stream and page when violated.",
      exercise: { prompt: "Write a freshness assertion for the mark-price stream." },
    }),
    lesson({
      slug: "ordering-guarantees",
      title: "Ordering Guarantees",
      summary: "Per-stream, per-key, per-account ordering must be explicit.",
      firstPrinciples: "Total order is expensive; partial orders are usually enough. Document what's guaranteed.",
      simpleExample: "Mail delivery: per-recipient order is preserved; cross-recipient is not.",
      tradingExample: "Per-account event order is preserved; cross-account is best-effort.",
      qaAngle: "Test the documented guarantee, not assumptions.",
      commonBugs: ["Cross-stream order assumed by client.", "Per-key reordering on retried delivery."],
      howToTest: ["Property tests on per-key sequence.", "Replay tests across reconnects."],
      interviewAnswer:
        "I document the ordering guarantee per stream, encode it as a property test, and reject any change that weakens it without comms.",
      exercise: { prompt: "List the ordering guarantees of all public WS streams on your venue." },
    }),
    lesson({
      slug: "latency-measurement",
      title: "Latency Measurement",
      summary: "p50, p95, p99 of every hop, with calibration.",
      firstPrinciples:
        "Latency is end-to-end timing per event class. Measure per service, end-to-end, and per percentile, with calibrated clocks.",
      simpleExample: "Track 100m sprint times: knowing only the average is useless; you want the distribution.",
      tradingExample: "Order ack p99 < 5ms is a typical SLO; mark price publish p99 < 20ms.",
      qaAngle: "Latency tests in CI catch regressions before customers do.",
      commonBugs: ["Aggregating latency hides per-account spikes.", "Server-side timestamping lies under load."],
      howToTest: ["Synthetic load with histogram capture.", "Compare client and server timestamps."],
      interviewAnswer:
        "I publish per-percentile latency dashboards per surface, and I gate releases on synthetic latency budgets.",
      exercise: { prompt: "Define latency SLOs for order ack, public top-of-book, and trade tape." },
    }),
    lesson({
      slug: "backpressure",
      title: "Backpressure",
      summary: "When publishers outrun consumers, who drops?",
      firstPrinciples:
        "Backpressure is the policy when buffers fill. Options: drop oldest, drop newest, slow producer, kill connection. Each has trade-offs.",
      simpleExample: "Highway merging: meter incoming cars vs queue them on the on-ramp.",
      tradingExample: "Public WS may drop slow consumers; private WS must queue.",
      qaAngle: "Test the documented policy under burst.",
      commonBugs: ["Silent drop with no metric.", "All consumers slowed by one slow consumer."],
      howToTest: ["Synthetic slow consumer; assert documented behaviour.", "Burst tests measure drop rate."],
      interviewAnswer:
        "I require documented backpressure policy per stream and I test burst behaviour in CI; silent drops are a release blocker.",
      exercise: { prompt: "Write a backpressure policy for a public order book WS stream." },
    }),
    lesson({
      slug: "chaos-scenarios",
      title: "Chaos Scenarios",
      summary: "Inject failures deliberately to verify recovery.",
      firstPrinciples:
        "Chaos = pre-failure injection of conditions you'll meet in production: network drops, slow disks, GC pauses, restarts.",
      simpleExample: "Fire drills in offices: deliberate, scheduled, with a checklist.",
      tradingExample: "Kill the WS gateway pod every 6 hours in staging; assert no observable impact.",
      qaAngle: "Treat chaos as a permanent CI workload.",
      commonBugs: ["Chaos staged but not asserted.", "Chaos coverage limited to happy path."],
      howToTest: ["Define a chaos catalogue.", "Run a subset in every CI pipeline."],
      interviewAnswer:
        "I'd run a chaos catalogue continuously in staging, assert recovery SLOs and surface impact in dashboards.",
      exercise: { prompt: "Design five chaos scenarios for a WS gateway and assert observable behaviour." },
    }),
    lesson({
      slug: "test-harness-design",
      title: "Test Harness Design",
      summary: "Build the harness to match the contract surface.",
      firstPrinciples:
        "A good harness enables: deterministic input, captured output, repeatable runs, parallelism, and clear failure reports.",
      simpleExample: "Wind tunnel: precise air, instrumented model, repeatable runs.",
      tradingExample:
        "TS-based harness: WS clients, REST clients, fixture builders, scenario DSL, golden output diffs.",
      qaAngle: "The harness IS the leverage. Invest in it.",
      commonBugs: [
        "Harness has more flake than the system under test.",
        "Setup time dwarfs test execution.",
      ],
      howToTest: ["Treat the harness as production code.", "Property test the harness itself."],
      interviewAnswer:
        "I treat my harness as a production system. I version it, document it, write contract tests for it, and refactor it with the same rigour as the engine it tests.",
      exercise: { prompt: "Sketch a TypeScript scenario DSL for a WS subscription test." },
    }),
  ],
};
