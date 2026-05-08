import type { Module } from "../types";

export const moduleTradingFirstPrinciples: Module = {
  slug: "trading-first-principles",
  number: 1,
  title: "Trading From First Principles",
  tagline: "Markets, prices and order books explained without finance jargon.",
  description:
    "Build the mental model an SDET needs to test exchange systems: how prices form, how orders match, how liquidity emerges, and what every trader is implicitly asking the exchange to guarantee.",
  outcomes: [
    "Explain markets, spread, depth, slippage and volatility in plain English.",
    "Trace the trade lifecycle from intent to settlement.",
    "Identify the SDET-relevant invariants behind each concept.",
  ],
  lessons: [
    {
      slug: "what-is-a-market",
      title: "What is a Market",
      summary: "A market is a structured way for buyers and sellers to discover a price they both accept.",
      minutes: 8,
      firstPrinciples:
        "A market is two sets of people: those who want to buy, those who want to sell, and a mechanism for matching them at an agreed price. Everything else (order books, matching engines, market makers) is plumbing for that meeting.",
      simpleExample:
        "A farmers market. Sellers shout asking prices. Buyers shout offers. A trade happens when both sides cross. The 'price' is whatever the most recent matched pair agreed.",
      tradingExample:
        "On a derivatives exchange, this farmers-market chaos is replaced with a deterministic, programmatic order book that does the matching at microsecond speed and fairness.",
      qaAngle:
        "Markets fail when matching is non-deterministic, prices diverge from reality, or one side gets unfair priority. Each is a testable invariant.",
      commonBugs: [
        "Two clients see different last-traded prices.",
        "A matched trade is not reflected in either side's account immediately.",
        "Cross-market arbitrage gap because index price calculations diverge.",
      ],
      howToTest: [
        "Drive identical inputs into two replicas and assert identical state.",
        "Compare last-traded price across all client streams (web, mobile, public WS).",
      ],
      interviewAnswer:
        "A market is a coordination mechanism for buyers and sellers. As an SDET I treat it as a black box with measurable invariants: deterministic matching, equal information, and prices that converge to a fair reference. Every test I write defends one of those invariants.",
      exercise: {
        prompt: "Write three invariants every market must satisfy and one test design for each.",
      },
    },
    {
      slug: "bid-ask-spread",
      title: "Bid, Ask and Spread",
      summary: "Bid is the highest buyer; ask is the lowest seller; the gap is the spread.",
      minutes: 6,
      firstPrinciples:
        "Bid = best price someone is willing to pay. Ask (or offer) = best price someone is willing to sell at. Spread = ask − bid. A tight spread implies competition and liquidity; a wide one implies risk or scarcity.",
      simpleExample:
        "A used car listed at 11,000 (ask). A buyer offers 10,500 (bid). Spread is 500. The trade only happens if one side moves.",
      tradingExample:
        "BTC perpetual: best bid 64,210, best ask 64,212. Spread 2 USD; 0.003%. Market makers profit by capturing this spread thousands of times per second.",
      qaAngle:
        "Spread anomalies are leading indicators of system health. A widening spread on a quiet market means market makers are pulling out, often because they don't trust the venue.",
      commonBugs: [
        "Crossed book: best bid > best ask, indicating ordering or matching bug.",
        "Locked book: best bid = best ask but no fill, indicating matching engine stall.",
        "Stale top-of-book broadcast after a fill.",
      ],
      howToTest: [
        "Property test: at every event, best_bid <= best_ask.",
        "Replay test: after applying a sequence of orders, derived top-of-book matches engine output.",
      ],
      interviewAnswer:
        "Spread is the price of immediacy. As an SDET I treat best_bid <= best_ask as a hard invariant, a 'crossed book' alert as an immediate page, and spread distribution as a market health signal in dashboards.",
      exercise: {
        prompt:
          "Design a property-based test in pseudocode that drives random valid orders and asserts the book is never crossed.",
      },
    },
    {
      slug: "order-book",
      title: "The Order Book",
      summary: "A live, ranked list of all resting buy and sell orders at a venue.",
      minutes: 9,
      firstPrinciples:
        "The order book is a sorted data structure. Bids descend by price, asks ascend by price; orders at the same price are queued by arrival time. Every match consumes one or more levels until the incoming order is filled or rests.",
      simpleExample:
        "A queue at a sandwich shop where customers shout the price they're willing to pay. The cashier always serves the highest payer first; ties go to whoever lined up earlier.",
      tradingExample:
        "An L2 snapshot is the aggregate (price, size) per level. An L3 snapshot is per-order. Public market data usually exposes L2; matching engines reason at L3.",
      qaAngle:
        "Order book correctness is the single most important invariant. Drift between client view and engine view is a category-A bug.",
      commonBugs: [
        "Out-of-order delta application produces phantom levels.",
        "Decimal precision drift between engine and gateway.",
        "Snapshot-vs-delta race during reconnect creates duplicates.",
      ],
      howToTest: [
        "Replay deltas onto a snapshot and compare against engine state at every step.",
        "Inject duplicate, out-of-order, and dropped deltas and assert the client recovers.",
      ],
      interviewAnswer:
        "I'd test the order book as a state machine: snapshot is the initial state, deltas are transitions, and the engine is the oracle. I drive randomness and chaos against client implementations and assert eventual equivalence.",
      exercise: {
        prompt:
          "Sketch a TypeScript class that maintains an L2 book from snapshot+delta and explain how you'd unit-test reconnect handling.",
      },
    },
    {
      slug: "order-types",
      title: "Market, Limit and Stop Orders",
      summary: "Three primitive intents: take liquidity, set a price, or arm a trigger.",
      minutes: 9,
      firstPrinciples:
        "A market order says 'fill me now at the best available price'. A limit order says 'fill me only at this price or better, otherwise rest in the book'. A stop order says 'when the market touches this trigger, convert me into a market or limit order'.",
      simpleExample:
        "Market: 'just buy whatever is on the shelf'. Limit: 'I'll only buy if it drops to 9.99'. Stop: 'if the price hits 12, panic-sell what I have'.",
      tradingExample:
        "Stop-loss orders are a primary risk management tool. They are also a magnet for bugs: trigger price logic, race with mark-price updates, and slippage on conversion.",
      qaAngle:
        "Each type has its own risk surface. Market orders test slippage. Limits test resting and cancellation. Stops test trigger semantics under volatile mark-price flow.",
      commonBugs: [
        "Stop triggers fire on stale price or wrong reference (last vs mark vs index).",
        "Market order with no liquidity executes at terrible prices instead of partially filling and resting.",
        "Limit-IOC order rests instead of cancelling after no fill.",
      ],
      howToTest: [
        "Matrix tests across (order type × time-in-force × side × leverage).",
        "Property tests: a market order against an empty book should never produce a fill.",
        "Mock the price feed and replay sequences that should and should not trigger stops.",
      ],
      interviewAnswer:
        "I treat order type as a state machine input. Each combination of type and time-in-force has explicit allowed transitions. My test framework auto-generates the matrix and replays it against the engine to keep coverage honest as new types are added.",
      exercise: {
        prompt:
          "Write a coverage matrix for order type × time-in-force × side. Mark cells with at least one expected behavioural difference.",
      },
    },
    {
      slug: "maker-taker",
      title: "Makers and Takers",
      summary: "Makers add liquidity by resting orders; takers remove it by crossing.",
      minutes: 6,
      firstPrinciples:
        "If your order rests in the book, you make liquidity. If it crosses an existing order, you take it. Most venues charge takers and rebate or discount makers, because makers improve market quality.",
      simpleExample:
        "Makers stock the shelf; takers grab from it. The store thanks the stockers (rebates) and bills the grabbers (fees).",
      tradingExample:
        "Fee schedules incentivise market makers. A 0.02% taker fee and 0.005% maker rebate on 1B daily volume is meaningful revenue and meaningful pressure on calculation correctness.",
      qaAngle:
        "Maker/taker classification drives fees, rebates, VIP tiers and PnL. A misclassification leaks money in either direction.",
      commonBugs: [
        "An aggressive limit order that crosses the book classified as maker.",
        "Self-trade prevention firing classifies an order as taker even when no actual fill occurs.",
        "Post-only orders accidentally taking when a price update reorders the book.",
      ],
      howToTest: [
        "Replay every fill and reclassify maker/taker from the snapshot at the moment of execution.",
        "Reconcile fees billed against fees expected from classification rules.",
      ],
      interviewAnswer:
        "Maker/taker classification is a money-impacting derived field. I treat it as a separately verifiable computation: every fill produces a classification I can re-derive deterministically from the engine snapshot, and a reconciliation job pages on drift.",
      exercise: {
        prompt: "Define maker/taker classification as a pure function of (incoming order, book snapshot).",
      },
    },
    {
      slug: "liquidity",
      title: "Liquidity",
      summary: "Liquidity = how cheaply you can convert a position into another asset.",
      minutes: 7,
      firstPrinciples:
        "Liquidity has two faces: depth (size you can trade without moving price) and resilience (speed at which the book refills after you trade). A market is liquid when both are high.",
      simpleExample:
        "Selling a popular smartphone: cheap, fast, predictable price. Selling a rare antique: hard to find a buyer, price uncertain, large discount on speed.",
      tradingExample:
        "Top-tier perpetual venues quote tens of millions of depth at the top 10 levels and refill within milliseconds. Thin altcoin pairs can have one bid keeping the entire book aloft.",
      qaAngle:
        "Liquidity is not directly testable; proxies are: spread distribution, top-of-book depth, depth-weighted spread, and refill latency.",
      commonBugs: [
        "Aggregated venue depth claims size that never materialises in fills.",
        "Cross-venue liquidity routing miscounts internalised flow.",
        "Hidden / iceberg orders inflate visible depth artefacts on cancellation.",
      ],
      howToTest: [
        "Synthesise market data and assert depth-weighted spread under simulated load.",
        "Measure refill time after a sweep order and alert on regression.",
      ],
      interviewAnswer:
        "Liquidity is a measurable property I track via depth at top N levels, depth-weighted spread, and refill latency. I treat regressions in any of these as a quality signal even before any user complains.",
      exercise: {
        prompt:
          "Define a 'depth-weighted spread' metric and describe how it would behave during a flash crash.",
      },
    },
    {
      slug: "slippage",
      title: "Slippage",
      summary: "The difference between the price you expected and the price you got.",
      minutes: 6,
      firstPrinciples:
        "Slippage = (executed price − expected price) on a marketable order. It is caused by depth limits and by latency between decision and execution. It can be positive (price moved your way) or negative (it moved against you).",
      simpleExample:
        "You see a bus ticket priced at 10. By the time you reach the counter, the price is 12 because of demand. Slippage is 2.",
      tradingExample:
        "A trader sees BTC offered at 64,212 for 5 BTC. They submit a market buy for 50 BTC. The book is filled across 64,212 / 64,215 / 64,220 levels. Average fill price 64,217 is the slippage outcome.",
      qaAngle:
        "Worst-case slippage protections (max slippage parameter, IOC partial-fill handling) are easy to test and easy to forget.",
      commonBugs: [
        "Slippage protection bypassed when the engine internally falls back to a market path.",
        "Slippage calculated against last trade instead of expected fill price.",
        "Off-by-one when a max-slippage market order partially fills and converts.",
      ],
      howToTest: [
        "Property test: with a slippage cap of X bps, no fill ever exceeds expected ± X bps.",
        "Replay: high-volume orders against thin synthetic books and assert correct fallback to partial fill.",
      ],
      interviewAnswer:
        "I treat slippage protection as a contract: 'no executed leg deviates from expected by more than X bps'. I encode it as a property test and as a runtime invariant. Engineers love this because it pays for itself the first time they refactor the matching path.",
      exercise: {
        prompt:
          "Write a property statement for slippage protection covering market, IOC and FOK orders.",
      },
    },
    {
      slug: "volatility",
      title: "Volatility",
      summary: "How much prices swing per unit time.",
      minutes: 5,
      firstPrinciples:
        "Volatility quantifies dispersion of returns. Annualised, it lets you compare assets and time horizons. Risk engines use volatility to size margin requirements.",
      simpleExample:
        "Two stocks both averaged 5% annual return. One bobbed gently between 4-6%, the other crashed to -50% and rebounded. Same mean, very different volatility.",
      tradingExample:
        "Margin requirements widen during volatility spikes. A liquidation engine running on a stale volatility input will keep liquidating below the right threshold.",
      qaAngle:
        "Volatility inputs to risk and margin engines are a high-leverage test target: they are derived, slow-moving, and silently wrong.",
      commonBugs: [
        "Volatility computed on stale or incorrect window.",
        "Annualisation factor wrong for the data frequency.",
        "Outliers (single-tick wicks) dominate the realised volatility estimate.",
      ],
      howToTest: [
        "Reconcile the volatility input against an independently computed reference series.",
        "Inject extreme price wicks and assert robust estimators (median absolute deviation) cap their effect.",
      ],
      interviewAnswer:
        "Volatility is an input to money-moving decisions. I treat its calculation as a separately auditable component: scheduled, deterministic, with a shadow recomputation that compares results before any change goes live.",
      exercise: {
        prompt:
          "Outline two estimators of realised volatility and one risk an SDET should test for each.",
      },
    },
    {
      slug: "market-data",
      title: "Market Data",
      summary: "The continuous stream of prices, sizes and trades produced by the venue.",
      minutes: 8,
      firstPrinciples:
        "Market data is the public broadcast of what is happening on the matching engine. It exists in tiers: top-of-book, full L2, full L3, trades, and derived feeds (mark, index, funding). Every consumer has assumptions; the SDET's job is to make those assumptions explicit and testable.",
      simpleExample:
        "Imagine a sports stadium scoreboard. It shows the score, but also the inning, the count, the next batter. Each field has an update cadence and a freshness expectation.",
      tradingExample:
        "A trading bot subscribed to L2 might assume 'every snapshot is at most 50ms old'. If the SDET cannot test for this, the bot's risk model is built on sand.",
      qaAngle:
        "Test against contracts: schema, ordering, cadence, freshness, completeness. Each is a separate invariant.",
      commonBugs: [
        "Snapshot drift between WS and REST.",
        "Wrong sequence numbering breaks reconnect logic.",
        "Trade tape missing self-trade prevention events.",
      ],
      howToTest: [
        "Schema-validate every message at the gateway boundary.",
        "Run a long-running consumer that asserts strict monotonic sequence numbers.",
        "Reconcile total volume across REST historical and WS trade tape.",
      ],
      interviewAnswer:
        "I treat market data as a public contract. I encode the contract as machine-readable schemas and run continuous consumers in test environments and production that assert invariants and emit metrics on violations.",
      exercise: {
        prompt:
          "Define five testable invariants of a public order book WebSocket feed and describe one test for each.",
      },
    },
    {
      slug: "trade-lifecycle",
      title: "The Trade Lifecycle",
      summary: "From intent to settlement: every state transition is testable.",
      minutes: 9,
      firstPrinciples:
        "An order lives through stages: created, validated, accepted, queued, matched, partially filled or filled, cancelled or expired, and ultimately settled. Each transition is logged, audited and (in derivatives) updates risk and PnL.",
      simpleExample:
        "Pizza order: tap to order, payment authorised, order accepted, prepared, out for delivery, delivered, refundable for X minutes. Each transition is a state change.",
      tradingExample:
        "On a perpetual: create -> risk-check -> book -> match -> settle PnL -> update margin -> publish private and public events -> close.",
      qaAngle:
        "The lifecycle is the schema for everything else. A bug at any transition either creates or destroys money; you must be able to replay any order's transitions deterministically.",
      commonBugs: [
        "Risk check passes but settlement uses different price input.",
        "Cancel-after-fill race produces ghost cancellation events.",
        "Settlement double-applies fees.",
      ],
      howToTest: [
        "Drive synthetic orders through every state and assert the public + private events match a golden tape.",
        "Negative tests: try to skip a state and assert rejection.",
      ],
      interviewAnswer:
        "I model an order as a finite state machine, encode the transitions as a schema, and use replay-based property tests to assert the engine never enters an undefined state. I extend that into production via structured event logs and an invariant checker.",
      exercise: {
        prompt:
          "Draw the order state machine for a perpetual exchange. Mark each transition with the events emitted.",
      },
    },
    {
      slug: "settlement",
      title: "Settlement",
      summary: "Settlement is the moment a fill becomes permanent and balances move.",
      minutes: 7,
      firstPrinciples:
        "Settlement is the act of crystallising a trade: balances debited/credited, fees applied, PnL realised. In spot markets settlement may include custody transfer; in derivatives it usually updates margin accounts and an audit log.",
      simpleExample:
        "Buying coffee with a card: the swipe is the trade, the bank transfer that night is settlement.",
      tradingExample:
        "Perpetual fills update unrealised PnL in real time. Funding payments settle realised PnL on a schedule. Withdrawals settle on-chain.",
      qaAngle:
        "Settlement is the place where most money-impacting bugs cluster. Time, fees, and rounding all conspire here.",
      commonBugs: [
        "Off-by-one on timezone for daily settlement window.",
        "Banker's rounding vs half-up applied inconsistently across services.",
        "Settlement event emitted before persistent write completes.",
      ],
      howToTest: [
        "Reconcile settlement events vs balance deltas to the satoshi/cent.",
        "Property test rounding: total fees billed equal sum of per-fill fees.",
        "Chaos: kill the settlement worker mid-batch and assert idempotent recovery.",
      ],
      interviewAnswer:
        "I require that settlement be idempotent, observable and reconcilable. Idempotent so chaos doesn't double-debit; observable so I can prove it; reconcilable so I can explain any drift in seconds, not days.",
      exercise: {
        prompt:
          "Write a reconciliation query (any pseudo-SQL) that proves balance changes equal sum of settlement events for any account in any time window.",
      },
    },
  ],
};
