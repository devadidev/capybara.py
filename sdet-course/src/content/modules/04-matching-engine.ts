import type { Module } from "../types";
import { lesson } from "../lessonHelper";

export const moduleMatchingEngine: Module = {
  slug: "matching-engine",
  number: 4,
  title: "Matching Engine Deep Dive",
  tagline: "The deterministic core: where most invariants are won or lost.",
  description:
    "Master the matching engine as a finite state machine. Learn replay testing, property-based testing and recovery, and design the rig that proves correctness across releases.",
  outcomes: [
    "Specify a matching engine as a state machine.",
    "Design replay and property-based tests.",
    "Reason about race conditions, recovery and event sourcing.",
  ],
  lessons: [
    lesson({
      slug: "deterministic-state-machines",
      title: "Deterministic State Machines",
      summary:
        "The matching engine is a function from (state, event) → (state, output). Determinism makes it testable.",
      firstPrinciples:
        "Determinism means: same input sequence always yields the same output sequence. Anything non-deterministic (system clock, random, parallelism) must be injected as input or eliminated.",
      simpleExample:
        "A vending machine: same coin sequence and selection always yields the same product.",
      tradingExample:
        "Engine takes a sequenced order stream and emits sequenced fills. Time and randomness, when needed, are passed in as data.",
      qaAngle:
        "Replay is the strongest test you can run. If your engine isn't deterministic, you can't run replay.",
      commonBugs: [
        "Hashmap iteration ordering leaking into output.",
        "Wall-clock used directly inside the engine.",
        "Concurrent writes from background goroutine.",
      ],
      howToTest: [
        "Replay every production session and assert byte-for-byte equality with prior output.",
        "Inject deliberate clock advances and verify behaviour.",
      ],
      interviewAnswer:
        "I make the engine a pure function over an explicit input log. Determinism is the precondition for the test rig that catches everything else.",
      exercise: {
        prompt: "List all sources of non-determinism in a typical matching engine and propose how to neutralise each.",
      },
    }),
    lesson({
      slug: "price-time-priority",
      title: "Price-Time Priority",
      summary: "The two-key sort order that defines a fair limit order book.",
      firstPrinciples:
        "Better price wins. Same price, earlier timestamp wins. Anything else (pro-rata, broker priority) is a deliberate variant tested separately.",
      simpleExample: "Concert ticket queue: highest bidder wins; ties broken by earliest in line.",
      tradingExample:
        "Two limit buys at the same price: the older one fills first regardless of size.",
      qaAngle: "Test exhaustively: same price, same time, partial fills, post-only, IOC.",
      commonBugs: [
        "Time priority reset on amend instead of preserved on size-down only.",
        "Price comparison on float types causes wrong ordering at boundary.",
      ],
      howToTest: [
        "Property: priority order respected for any random valid input sequence.",
        "Boundary: zero-size amends, simultaneous arrivals.",
      ],
      interviewAnswer:
        "I encode price-time priority as a property and run it on randomly generated order books, plus a curated set of edge cases like simultaneous arrivals and amend-down.",
      exercise: { prompt: "Define amend rules: which amends preserve time priority and which reset it." },
    }),
    lesson({
      slug: "partial-fills",
      title: "Partial Fills",
      summary: "An order may match across multiple resting orders and price levels.",
      firstPrinciples:
        "Partial fills decompose one order into multiple fills. Conservation: total filled size never exceeds order size; total notional balances per price level.",
      simpleExample: "Filling a 10-litre tank from three smaller jerry cans: each pour is a partial fill.",
      tradingExample:
        "Market order for 100 BTC matches 30 at level 1, 50 at level 2, 20 at level 3. Three fills, three audit rows.",
      qaAngle: "Conservation properties + audit row correctness.",
      commonBugs: ["Partial fill larger than order size due to floating-point math.", "Audit row missing for the last leg."],
      howToTest: [
        "Property: sum of fill sizes ≤ order size.",
        "Replay tests over historic flow.",
      ],
      interviewAnswer:
        "I assert conservation as a property: every order that produces fills has a sum-of-fill-sizes ≤ size, and matching fills exist on the resting side.",
      exercise: { prompt: "Pseudocode a partial-fill conservation test." },
    }),
    lesson({
      slug: "cancellations",
      title: "Cancellations",
      summary: "Cancel before fill is the most common race condition on the venue.",
      firstPrinciples:
        "Cancel removes an order from the book if and only if it has not fully filled. The race window between fill and cancel must be deterministic and idempotent.",
      simpleExample: "Cancelling a pizza order; if it's already in the oven, you can't.",
      tradingExample:
        "User clicks cancel just as a fill arrives. The engine must reject one and accept the other deterministically.",
      qaAngle: "Race tests, idempotency on duplicate cancels, ordering with amends.",
      commonBugs: [
        "Cancel-after-fill produces an audit row that contradicts the fill.",
        "Duplicate cancel double-decrements an exposure counter.",
      ],
      howToTest: [
        "Replay race scenarios at the boundary.",
        "Property: post-cancel order book never contains the cancelled order id.",
      ],
      interviewAnswer:
        "I model cancel as a transition that may fail; I property-test the resulting state and run a chaos rig that races cancels with fills at the boundary.",
      exercise: { prompt: "List all ways a cancel can race with another order operation, and outline tests." },
    }),
    lesson({
      slug: "amend-replace",
      title: "Amend and Replace",
      summary: "Two patterns for modifying a resting order, with different priority semantics.",
      firstPrinciples:
        "Amend modifies in place; size-down typically preserves time priority, size-up does not. Replace cancels and resubmits; new priority. The semantics must be explicit.",
      simpleExample: "Editing a draft email vs deleting and rewriting: identical content, different metadata.",
      tradingExample:
        "Amend price up: priority resets. Amend size down: priority preserved. Replace: explicit cancel-create.",
      qaAngle: "Specify the rules; tests assert them across all combinations.",
      commonBugs: [
        "Amend preserves priority when it shouldn't (price changed).",
        "Replace not cancel-then-create atomically; brief gap with no order.",
      ],
      howToTest: [
        "Combinatoric tests over (amend dimension × side × type).",
        "Atomicity: replace produces no observable gap.",
      ],
      interviewAnswer:
        "I draft an amend/replace truth table with the team and turn it into a property test that runs on every PR.",
      exercise: { prompt: "Write the truth table for amend (price up/down/equal × size up/down/equal)." },
    }),
    lesson({
      slug: "precision-and-rounding",
      title: "Precision and Rounding",
      summary: "Money in floats is malpractice. Use fixed-point everywhere.",
      firstPrinciples:
        "Decimal types or scaled integers preserve money invariants. Floats accumulate error and break determinism.",
      simpleExample: "Calculator giving 0.1 + 0.2 = 0.30000000000000004 — funny on a phone, fatal in finance.",
      tradingExample:
        "Use scaled integers (e.g. 1e18 for ETH wei) or BigDecimal. Tick size and lot size enforced as integer multiples.",
      qaAngle: "Test boundary tick sizes, conversions across services, and rounding direction.",
      commonBugs: [
        "Mixed fixed-point and floating point in different services.",
        "Inconsistent rounding (banker's vs half-up).",
      ],
      howToTest: ["Property: roundtrip serialization preserves value.", "Boundary: prices at exact tick boundaries."],
      interviewAnswer:
        "I push fixed-point arithmetic everywhere and gate any change with property tests over conservation. I also run a continuous reconciliation across services to catch precision drift.",
      exercise: { prompt: "Choose a precision strategy for a venue listing 0.0001-tick BTC and 1-cent USD pairs." },
    }),
    lesson({
      slug: "replay-testing",
      title: "Replay Testing",
      summary: "Re-run historic input through the engine and compare outputs.",
      firstPrinciples:
        "Capture every input the engine ever saw. Re-run on a candidate engine. Diff the outputs. Any divergence is a regression candidate.",
      simpleExample: "Black-box test of a pinball machine: feed the same plunger force, expect the same path.",
      tradingExample:
        "Last 30 days of order flow re-played against the candidate; any output mismatch blocks deploy.",
      qaAngle: "Replay is the cheapest extreme-coverage tool you have. Build it.",
      commonBugs: ["Replay sources include time-of-day clocks.", "Replay output non-deterministic due to map ordering."],
      howToTest: ["Build the rig and gate every PR on it.", "Maintain golden tapes and version them with engine."],
      interviewAnswer:
        "Replay is the highest-leverage test for a matching engine. I'd own the harness, the golden tapes, and the diff tool, and gate releases on full-day replay.",
      exercise: { prompt: "Sketch a replay harness in TypeScript pseudocode." },
    }),
    lesson({
      slug: "event-sourcing",
      title: "Event Sourcing",
      summary: "Make events the source of truth; derived state is regeneratable.",
      firstPrinciples:
        "Persist immutable events; derive state via replay. Recovery is replay-from-snapshot. Audit is reading the event log. Tests run by feeding events through the engine.",
      simpleExample: "Accountant's journal: never edit a row, append a correction.",
      tradingExample: "Order events, fill events, account events all written append-only.",
      qaAngle: "Event schema evolution and replay correctness are the two hardest test surfaces.",
      commonBugs: ["Schema migration leaves null in old events.", "Replay reaches a deprecated event type."],
      howToTest: ["Replay across schema versions.", "Property: derived state regenerated from log equals current state."],
      interviewAnswer:
        "I require derived state to be regeneratable from the event log. That guarantees recoverability and gives me a continuous correctness test.",
      exercise: { prompt: "Outline a contract test for an event schema migration." },
    }),
    lesson({
      slug: "failure-recovery",
      title: "Failure Recovery",
      summary: "The engine must restart in seconds without losing or duplicating events.",
      firstPrinciples:
        "Snapshot + log replay is the typical pattern. The snapshot is a checkpoint; the log fills the gap to live. Idempotency is required for any replay path.",
      simpleExample: "Resuming a video from a checkpoint plus the next few seconds of buffered playback.",
      tradingExample: "Snapshot every 10s; replay 30s of log on restart; engine catches up before public traffic resumes.",
      qaAngle: "Drill it. SLO it. Page on regression.",
      commonBugs: ["Snapshot omits in-flight orders.", "Replay applies events twice on restart races."],
      howToTest: ["Chaos restarts in CI; assert state matches pre-restart.", "Property: restart is idempotent."],
      interviewAnswer:
        "I build chaos drills into CI: kill the engine, restart it, replay, and assert byte-for-byte state equivalence. Recovery time has its own SLO.",
      exercise: { prompt: "Design a recovery drill that runs nightly in CI." },
    }),
    lesson({
      slug: "race-conditions",
      title: "Race Conditions",
      summary: "Cancel-vs-fill, amend-vs-fill, and order-of-arrival ambiguities.",
      firstPrinciples:
        "Race conditions are the difference between a deterministic queue and 'whichever arrived first wins'. Make races impossible by sequencing inputs centrally; assert no observable race in the output.",
      simpleExample: "Two cashiers for one queue: one queue with discipline beats two cashiers without.",
      tradingExample:
        "User cancel arrives the same microsecond as a fill from the matcher. The engine sees a sequenced input; user sees one outcome only.",
      qaAngle: "Replay-driven race tests + property tests on the resulting state.",
      commonBugs: ["Out-of-order ack to user before fill applied.", "Cancel race produces inconsistent audit row."],
      howToTest: ["Stress tests interleaving cancel/fill/amend at the boundary.", "Property: outputs match invariants under any interleaving."],
      interviewAnswer:
        "I treat the order gateway as the sequencer. I ensure the engine never sees concurrent state; the only race is at the gateway, and I property-test the resulting outputs.",
      exercise: { prompt: "List six race scenarios at the matching engine and one test for each." },
    }),
    lesson({
      slug: "property-based-tests-for-matching-engines",
      title: "Property-Based Tests for Matching Engines",
      summary: "Generate inputs randomly; assert invariants always hold.",
      firstPrinciples:
        "Property tests describe what must be true regardless of input. Generators produce inputs; the engine produces outputs; assertions check invariants. They scale where examples don't.",
      simpleExample: "Reverse a list twice equals the list — true for any list, no example needed.",
      tradingExample: "Place N random valid orders; assert: no crossed book, conservation, deterministic priority.",
      qaAngle: "The most powerful tool in the SDET kit for state machines.",
      commonBugs: ["Generators not biased toward edge cases.", "Properties too weak to catch real bugs."],
      howToTest: ["Use a property test framework; bias generators toward boundaries.", "Shrink failures to minimal counterexamples."],
      interviewAnswer:
        "Property tests are how I make a matching engine robust. I bias generators toward known edges (zero, max, tick boundaries), shrink failures, and add every counterexample to a regression suite.",
      exercise: { prompt: "Write three property statements: priority, conservation, idempotency of cancel." },
    }),
  ],
};
