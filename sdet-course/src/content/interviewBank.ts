import type { InterviewQuestion } from "./types";

export const interviewBank: InterviewQuestion[] = [
  {
    id: "recruiter-intro",
    category: "Recruiter",
    difficulty: "Warm-up",
    question: "Tell me about yourself in 90 seconds.",
    starterAnswer:
      "I'm a senior SDET focused on derivatives infrastructure. I've spent the last [N] years building test rigs and quality programs for systems where defects move money. Most recently I led [pick one win]. I'm targeting principal-level scope at a venue building on-chain.",
    followUps: ["Why now?", "What scope are you looking for?"],
  },
  {
    id: "recruiter-comp",
    category: "Recruiter",
    difficulty: "Warm-up",
    question: "What are your compensation expectations?",
    starterAnswer:
      "I'm targeting principal-level scope (gating releases on invariants, owning reconciliation, partnering with security) and would expect comp matched to that scope. I'd love to discuss the role first to make sure we're aligned on what 'principal' means here.",
  },
  {
    id: "why-paradex",
    category: "Why",
    difficulty: "Core",
    question: "Why Paradex specifically?",
    starterAnswer:
      "Paradex pairs the cleanest on-chain settlement story I've seen at scale with derivatives complexity I've spent years going deep on. I want my next decade of SDET work to be where on-chain truth and off-chain matching meet.",
  },
  {
    id: "why-crypto",
    category: "Why",
    difficulty: "Core",
    question: "Why crypto?",
    starterAnswer:
      "Crypto venues sit at the intersection of the toughest SDET problems: 24/7 money in motion, adversarial users, and on-chain reconciliation. The constraints sharpen me.",
  },
  {
    id: "test-matching-engine",
    category: "Test Strategy",
    difficulty: "Core",
    question: "How would you test a matching engine?",
    starterAnswer:
      "I name three invariants — determinism, conservation, price-time priority — then describe property tests for each, the replay rig over historic flow, chaos for snapshot-restore, and the observability that gates releases.",
    followUps: [
      "How do you defend against floating-point bugs?",
      "How do you test cancel-vs-fill races?",
      "What's your golden-tape strategy?",
    ],
  },
  {
    id: "test-websockets",
    category: "Test Strategy",
    difficulty: "Core",
    question: "How would you test a public WebSocket order book stream?",
    starterAnswer:
      "I cover ordering, dedupe, reconnect, freshness and backpressure with named SLOs and chaos drills, plus a continuous reconciliation harness against the engine.",
    followUps: ["How do you test reconnect?", "How do you measure freshness?"],
  },
  {
    id: "test-liquidations",
    category: "Test Strategy",
    difficulty: "Core",
    question: "How would you test liquidations?",
    starterAnswer:
      "I drive mark prices through the boundary in many shapes, including oracle outage and price gap, with property assertions on equity at every step and reconciliation across insurance and ADL.",
    followUps: ["How do you handle oracle failure?", "How do you reconcile insurance fund?"],
  },
  {
    id: "test-margin-engine",
    category: "Test Strategy",
    difficulty: "Stretch",
    question: "How would you test a margin engine across cross and isolated modes?",
    starterAnswer:
      "I'd treat margin as a pure function and recompute it independently. Boundary tests on every tier, transitions between cross and isolated, and continuous shadow recomputation in production are the three pillars.",
  },
  {
    id: "test-onchain-deposit",
    category: "Test Strategy",
    difficulty: "Stretch",
    question: "How would you test on-chain deposits and withdrawals?",
    starterAnswer:
      "I'd run a forked-chain rig in CI to drill reorgs, finality and gas spikes. Continuous reconciliation between off-chain ledger and on-chain balances pages on any drift.",
  },
  {
    id: "design-ws-gateway",
    category: "System Design",
    difficulty: "Core",
    question: "Design a WebSocket gateway for 100k concurrent connections with reconnect SLO under 2s.",
    starterAnswer:
      "Requirements (auth, ordering, freshness), capacity (100k conns × N msgs/sec), components (gateway, fanout, snapshot service, auth), data (snapshot+delta, sequence numbers), failure modes (reconnect, backpressure, slow consumers), observability (per-connection latency, freshness).",
    followUps: ["How do you shed slow consumers?", "How do you re-snapshot on reconnect?"],
  },
  {
    id: "design-replay",
    category: "System Design",
    difficulty: "Stretch",
    question: "Design a replay test rig for the matching engine.",
    starterAnswer:
      "Capture every input event with sequence and timestamp. Build a candidate-engine harness that replays inputs and compares output sequences to a golden tape. Diff per-event with shrinking. Gate every PR.",
  },
  {
    id: "design-reconciliation",
    category: "System Design",
    difficulty: "Core",
    question: "Design a reconciliation pipeline between off-chain ledger and on-chain state.",
    starterAnswer:
      "Periodic snapshot of on-chain balances; aggregate off-chain user balances, insurance and treasury; assert equality within tolerance; alert + page on persistent drift.",
  },
  {
    id: "behavioural-conflict",
    category: "Behavioural",
    difficulty: "Core",
    question: "Tell me about a time you disagreed with an engineering manager.",
    starterAnswer:
      "Use STAR. Pick a story where you escalated thoughtfully, drove a measurable outcome, and reflect on what you'd do differently.",
  },
  {
    id: "behavioural-failure",
    category: "Behavioural",
    difficulty: "Core",
    question: "Tell me about your biggest professional failure.",
    starterAnswer:
      "Pick a real failure with a clear retrospective lesson. Show the systemic fix you put in place, not just personal lessons.",
  },
  {
    id: "behavioural-leadership",
    category: "Behavioural",
    difficulty: "Stretch",
    question: "Tell me about a time you led without authority.",
    starterAnswer:
      "Frame as influence: building a coalition, defining shared metrics, shipping a measurable result.",
  },
  {
    id: "trading-spread",
    category: "Trading",
    difficulty: "Warm-up",
    question: "Define bid, ask and spread.",
    starterAnswer:
      "Bid is the highest buyer; ask is the lowest seller; spread is ask − bid. A tight spread implies competition and liquidity.",
  },
  {
    id: "trading-funding",
    category: "Trading",
    difficulty: "Core",
    question: "Explain the funding rate on a perpetual future.",
    starterAnswer:
      "Periodic payment between longs and shorts that anchors the perpetual price to spot. Rate combines premium and interest. Longs pay shorts when perp > index, and vice versa.",
  },
  {
    id: "trading-mark-vs-index",
    category: "Trading",
    difficulty: "Core",
    question: "Why is mark price different from index price?",
    starterAnswer:
      "Mark adds a bounded venue-specific premium to the index, giving a manipulation-resistant fair price for unrealised PnL and liquidation triggers.",
  },
  {
    id: "crypto-onchain-finality",
    category: "Crypto",
    difficulty: "Core",
    question: "Explain finality on an L2 vs L1.",
    starterAnswer:
      "L1 is probabilistic with confirmations. L2 finality depends on its proof system: optimistic rollups have a challenge window; ZK rollups finalise on proof submission. Engineering must reflect those windows in deposit/withdraw timing.",
  },
  {
    id: "crypto-eip712",
    category: "Crypto",
    difficulty: "Stretch",
    question: "Why does EIP-712 prevent cross-chain replay?",
    starterAnswer:
      "The EIP-712 domain separator includes chainId and verifyingContract; signatures hash the domain along with the typed data, so the same payload signed for chain A is not valid on chain B.",
  },
  {
    id: "reliability-slo",
    category: "Reliability",
    difficulty: "Core",
    question: "Difference between SLI, SLO and SLA?",
    starterAnswer:
      "SLI is the indicator measured. SLO is the goal value. SLA is the public commitment with consequences.",
  },
  {
    id: "reliability-canary",
    category: "Reliability",
    difficulty: "Stretch",
    question: "How would you design auto-revert criteria for a matching engine canary?",
    starterAnswer:
      "Pick fast-moving signals: rejection rate spike, latency p99 spike, reconciliation drift, error rate, audit-row gap. Auto-revert on any breach for N consecutive intervals.",
  },
  {
    id: "first-90-days",
    category: "Behavioural",
    difficulty: "Core",
    question: "What would you do in your first 30/60/90 days?",
    starterAnswer:
      "Day 30: map the systems, shadow incidents, audit suite shape. Day 60: ship a property test for one money-moving invariant. Day 90: own a release-gating risk visibly.",
  },
  {
    id: "test-strategy-from-scratch",
    category: "Test Strategy",
    difficulty: "Stretch",
    question: "You join an exchange with no automated tests. What do you do first?",
    starterAnswer:
      "Inventory invariants. Build the lowest-cost continuous reconciliation between two sources of truth (off-chain ledger and on-chain state, or audit log and balances). Use that as the first quality flywheel and grow from there.",
  },
];

export const interviewCategories = Array.from(new Set(interviewBank.map((q) => q.category)));
