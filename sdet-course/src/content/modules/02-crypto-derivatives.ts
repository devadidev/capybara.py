import type { Module } from "../types";

export const moduleCryptoDerivatives: Module = {
  slug: "crypto-derivatives",
  number: 2,
  title: "Crypto Derivatives",
  tagline: "Perpetuals, margin and PnL — the products you must defend.",
  description:
    "From spot to options, with deep focus on perpetual futures: the dominant crypto derivative and the source of most exchange-side bugs. Master margin, mark price, funding, PnL and liquidation.",
  outcomes: [
    "Distinguish spot, futures, perpetuals and options end-to-end.",
    "Reason about margin mechanics under stress.",
    "Test funding, mark, and liquidation flows from first principles.",
  ],
  lessons: [
    {
      slug: "spot-vs-futures-vs-perpetuals-vs-options",
      title: "Spot vs Futures vs Perpetuals vs Options",
      summary: "Four distinct products with shared infrastructure but different invariants.",
      minutes: 9,
      firstPrinciples:
        "Spot delivers the asset at the trade. Futures contract delivery for a date. Perpetuals are futures with no expiry, kept aligned to spot via a funding mechanism. Options grant a right (not obligation) to buy or sell at a strike.",
      simpleExample:
        "Buying milk today is spot. Pre-ordering Christmas turkey is a future. Subscribing to weekly milk forever is a perpetual. Buying the right to claim a turkey if you want is an option.",
      tradingExample:
        "Crypto perpetuals dominate volume because they let traders hold leveraged exposure indefinitely without rolling expiries.",
      qaAngle:
        "Test design must respect product semantics. A bug benign in spot can wreck a perpetual; an options pricing error can be invisible until expiry.",
      commonBugs: [
        "Treating perpetuals as cash-settled futures with infinite expiry, ignoring funding.",
        "Spot withdrawal logic accidentally applied to derivative balance.",
        "Options' early exercise logic misfires under American-style assumptions.",
      ],
      howToTest: [
        "Build a per-product invariant matrix and require all features to map their behaviour to each row.",
        "Per product: lifecycle, settlement, fees, risk treatment.",
      ],
      interviewAnswer:
        "I separate testing concerns per product because their invariants differ. Perpetuals introduce funding; futures introduce roll/expiry; options introduce strike, expiry and exercise. The framework holds shared primitives (orders, accounts, fills) and product-specific test packs on top.",
      exercise: {
        prompt:
          "Write a 4×6 matrix: products × (lifecycle, fees, settlement, risk, public data, edge cases). Fill at least one bullet per cell.",
      },
    },
    {
      slug: "leverage",
      title: "Leverage",
      summary: "Leverage scales exposure without scaling capital.",
      minutes: 7,
      firstPrinciples:
        "Leverage = notional / collateral. 10× leverage means a 1% adverse move wipes 10% of your collateral. The exchange enforces leverage via margin and liquidation.",
      simpleExample:
        "Buying a 200,000 house with 20,000 down is 10× leverage on the property. A 5% home price move = 50% return or loss on your equity.",
      tradingExample:
        "Cross-margin sets account-wide leverage; isolated margin per position. UX must clearly distinguish them; risk engine must enforce them differently.",
      qaAngle:
        "Leverage controls are interactive: changing leverage on an open position changes margin requirements and liquidation prices in real time. Off-by-one bugs here are catastrophic.",
      commonBugs: [
        "Leverage change recomputed without re-running risk check.",
        "Cross/isolated toggle leaves stale margin allocation.",
        "Effective leverage display uses different formula than risk engine.",
      ],
      howToTest: [
        "Property test: notional / collateral always within configured leverage cap.",
        "Drive leverage changes during open positions and assert UI, risk and engine agree.",
      ],
      interviewAnswer:
        "Leverage is the multiplier that turns small price moves into large account moves. I treat any change in leverage as a transaction that must atomically update risk, UI display and the engine, and I gate any deploy with property tests over the cap invariant.",
      exercise: {
        prompt:
          "Sketch a unit test that asserts adjusting leverage on an open position never lets effective leverage exceed the user's tier cap.",
      },
    },
    {
      slug: "margin",
      title: "Margin",
      summary: "Collateral that backs a leveraged position.",
      minutes: 7,
      firstPrinciples:
        "Margin is collateral the exchange holds against potential losses. It comes in two roles: initial (to open) and maintenance (to keep open). Equity must always exceed maintenance margin or liquidation begins.",
      simpleExample:
        "A landlord requires a deposit equal to two months' rent to sign and one to keep the lease alive. The first is initial margin; the second is maintenance margin.",
      tradingExample:
        "On a 10× perpetual, opening 10,000 of notional may require 1,000 of initial margin and 500 of maintenance margin.",
      qaAngle:
        "Margin computation is the single most error-prone area. Inputs include leverage, position size, mark price, fees, funding accrual, and collateral haircuts.",
      commonBugs: [
        "Maintenance margin not refreshed after leverage tier change.",
        "Cross-margin equity calculation double-counts open orders.",
        "Margin returned as float instead of fixed-point integer.",
      ],
      howToTest: [
        "Recompute margin from raw inputs in a separate language and reconcile.",
        "Property test: equity − unrealised loss − maintenance margin >= 0 implies no liquidation.",
      ],
      interviewAnswer:
        "I treat margin as a derived quantity computed by a single canonical function. I write that function in pure code, fuzz it, and run a shadow recomputation in production that pages on drift.",
      exercise: {
        prompt:
          "Write the formula for cross-margin equity for a multi-asset account holding two perpetuals.",
      },
    },
    {
      slug: "initial-and-maintenance-margin",
      title: "Initial vs Maintenance Margin",
      summary: "Two thresholds, two purposes: opening trades and surviving them.",
      minutes: 6,
      firstPrinciples:
        "Initial margin gates new exposure. Maintenance margin gates liquidation. Initial > maintenance ensures a buffer between opening and being closed by the engine.",
      simpleExample:
        "Driving licences. You need a higher score to get the licence than to keep it.",
      tradingExample:
        "A tier-based schedule: notional <= 1m → 1% MM, 5% IM. Above thresholds margin scales up to discourage concentration.",
      qaAngle:
        "Tier transitions are bug-prone. Test at every boundary plus epsilon.",
      commonBugs: [
        "Tier table loaded from config but not reloaded after change.",
        "Boundary uses < instead of <= producing different results across services.",
        "Different rounding in IM vs MM.",
      ],
      howToTest: [
        "Boundary value tests at every tier edge: tier_max, tier_max + 1, tier_max - 1.",
        "Reconcile tier computation against authoritative config blob.",
      ],
      interviewAnswer:
        "I always test the boundaries explicitly and I require the tier table to be a single source of truth referenced by every service via versioned config. The SDET role here is to make that boundary table impossible to drift.",
      exercise: {
        prompt:
          "Given a tier table, write boundary tests for IM and MM at every tier edge.",
      },
    },
    {
      slug: "mark-price",
      title: "Mark Price",
      summary: "An exchange-internal fair price used to compute PnL and trigger liquidations.",
      minutes: 8,
      firstPrinciples:
        "Mark price is a smoothed, manipulation-resistant price the exchange uses for unrealised PnL and liquidation triggers. It typically blends index price with a bounded premium derived from the venue's own book.",
      simpleExample:
        "A real-estate agency that values your home at the average of three nearby comparables, not just the last sale on your street, so a one-off price can't move it dramatically.",
      tradingExample:
        "Mark price = clamp(index price + EMA(perpetual price − index price), index ± X bps). Liquidations trigger off mark, not last trade, to defend against wick attacks.",
      qaAngle:
        "Mark price is the single most attack-prone calculation on a derivatives exchange. Any input source is a potential vector.",
      commonBugs: [
        "EMA window persisted across deploys causes a discontinuity.",
        "Index outage falls back to last traded, opening manipulation surface.",
        "Mark price emitted faster than index updates and lags.",
      ],
      howToTest: [
        "Replay historical price feeds and recompute mark; assert engine matches.",
        "Inject oracle outages and assert documented fallback behaviour.",
        "Stress test with simulated wicks and verify clamp bounds hold.",
      ],
      interviewAnswer:
        "Mark price is the exchange's contract with users that liquidations are fair. I treat it as a versioned formula, with deterministic replay tests, oracle outage drills, and a runtime invariant that mark stays inside its declared band relative to index.",
      exercise: {
        prompt:
          "Write three test scenarios for mark price under (1) index outage, (2) extreme funding rate, (3) thin venue book.",
      },
    },
    {
      slug: "index-price",
      title: "Index Price",
      summary: "A reference spot price aggregated across external venues.",
      minutes: 6,
      firstPrinciples:
        "Index price is computed from a basket of external spot venues, often as a weighted median to resist manipulation. It feeds mark, funding and liquidation.",
      simpleExample:
        "Currency exchange rates: most banks reference a published mid-market rate aggregated from major dealers, not their own internal price.",
      tradingExample:
        "Index = weighted median of (Coinbase, Kraken, Binance, Bitstamp, OKX) with venue dropouts handled by a documented rule.",
      qaAngle:
        "Failure modes: stale source, contributor manipulation, currency mismatch (USD vs USDT), and weight tampering via config.",
      commonBugs: [
        "One contributor stuck stale; aggregation uses cached value instead of dropping.",
        "USDT-denominated contributor in a USD index without conversion.",
        "Weights add to >1 after a bug fix.",
      ],
      howToTest: [
        "Replay a window of contributor data and recompute index in a separate process.",
        "Drop each contributor in turn and assert documented behaviour.",
      ],
      interviewAnswer:
        "Index price is the only number on the venue that I cannot fully control, so I defend it via redundancy and reconciliation. I require at least N contributors, document fallback behaviour, and run continuous reconciliation against a recomputation pipeline.",
      exercise: {
        prompt:
          "Pseudocode an index calculation with weighted-median, stale-detection, and outlier dropout.",
      },
    },
    {
      slug: "oracle-price",
      title: "Oracle Price",
      summary: "Externally signed price feed used by on-chain components and bridges.",
      minutes: 6,
      firstPrinciples:
        "Oracles deliver signed prices to smart contracts. They are the on-chain analogue of an index. Their reliability is gated by signers, latency, and freshness windows.",
      simpleExample:
        "A weather station broadcasting signed temperature readings to public devices that depend on them; if the station goes dark, devices have to fall back gracefully.",
      tradingExample:
        "On Paradex (a Starknet appchain) the oracle posts signed prices used by the on-chain settlement contracts. A stale or wrong oracle = wrong on-chain state.",
      qaAngle:
        "Test against staleness, signer compromise, and divergence from off-chain index.",
      commonBugs: [
        "Oracle staleness window too long; price moves beyond bound.",
        "Signature scheme upgrade not coordinated with consumers.",
        "On-chain contract uses oracle without checking last-update timestamp.",
      ],
      howToTest: [
        "Mock signed feeds and assert contracts reject stale or unsigned prices.",
        "Reconcile oracle prices vs internal index continuously.",
      ],
      interviewAnswer:
        "I treat oracle integration as a contract test surface: signed payload schema, freshness window, and signer set are all version-controlled and tested against the on-chain consumer.",
      exercise: {
        prompt:
          "Outline test cases for: stale oracle, divergent oracle, malformed signature, replayed oracle update.",
      },
    },
    {
      slug: "funding-rate",
      title: "Funding Rate",
      summary: "A periodic payment that anchors perpetual price to spot.",
      minutes: 9,
      firstPrinciples:
        "Funding rate = (premium of perp over index) + interest component, applied periodically (often hourly or 8-hourly). Longs pay shorts when perp trades above index, and vice versa. This keeps perpetuals tethered to spot without expiry.",
      simpleExample:
        "A pool you can rent at any time, with the rental fee adjusted up or down hourly based on demand to keep the pool full but not over-booked.",
      tradingExample:
        "Funding payment = position size × mark price × funding rate × time fraction. A 100k long position with +0.01% funding pays 10 USD that period.",
      qaAngle:
        "Funding bugs are silent and continuous. They erode trust quietly. Reconciliation across the day catches them; eyeballing does not.",
      commonBugs: [
        "Funding rate sign flipped on UI versus engine.",
        "Funding charged on cancelled position due to race with funding tick.",
        "Compounding funding accrual instead of simple application across boundaries.",
      ],
      howToTest: [
        "Replay a session of trades and reconcile funding paid vs funding owed per account.",
        "Property test: sum of funding paid by longs equals sum received by shorts on each interval.",
      ],
      interviewAnswer:
        "Funding is a periodic, money-moving event with a deceptively simple formula and many edges (opening, closing, settlement boundary, collateral changes). I test it by reconciling longs paid vs shorts received and gating any change with replay over historical data.",
      exercise: {
        prompt:
          "Write a property test asserting net funding paid by longs equals net received by shorts in a window.",
      },
    },
    {
      slug: "pnl",
      title: "Profit and Loss (PnL)",
      summary: "Realised when you close; unrealised while you hold.",
      minutes: 8,
      firstPrinciples:
        "Unrealised PnL = (mark − entry) × position × side, marked continuously. Realised PnL = sum of fills closed against entry, after fees and funding. Equity = collateral + unrealised PnL.",
      simpleExample:
        "Buying a stock and watching its price daily without selling is unrealised gain or loss. Selling it crystallises the result.",
      tradingExample:
        "A long 1 BTC at 60,000 with mark 64,000 has 4,000 unrealised PnL. After closing, fees and funding apply.",
      qaAngle:
        "PnL is the most-reconciled number on the system. Every UI, every API, every event must agree.",
      commonBugs: [
        "Average entry price drift after partial closes due to wrong weighted average.",
        "Realised PnL records funding accrual instead of crystallising at close.",
        "UI subtracts fees twice.",
      ],
      howToTest: [
        "Continuous reconciliation: equity = collateral + unrealised PnL − fees − funding accrued.",
        "Replay a sequence of fills and assert realised PnL after every close.",
      ],
      interviewAnswer:
        "PnL is the single number users care about and the single number most likely to drift between UI, API and engine. I require an auditable formula, a deterministic recomputation, and live reconciliation that pages on any divergence.",
      exercise: {
        prompt: "Write the formula for average entry price after a sequence of partial fills.",
      },
    },
    {
      slug: "liquidation",
      title: "Liquidation",
      summary: "When equity falls below maintenance margin, the engine closes positions.",
      minutes: 10,
      firstPrinciples:
        "Liquidation protects the exchange (and counterparties) from negative balances. The engine monitors equity vs maintenance margin and force-closes when crossed. Mechanisms: full close, partial close, ADL, insurance fund top-up.",
      simpleExample:
        "Margin call in a brokerage: when collateral drops below threshold, the broker sells your shares to repay the loan.",
      tradingExample:
        "Liquidation engine listens to mark price ticks. On crossing, it generates a forced order routed to the engine, possibly across multiple positions for portfolio margin.",
      qaAngle:
        "Liquidation is the highest-stakes feature on the platform. False positives anger users; false negatives bankrupt the venue.",
      commonBugs: [
        "Race between user-initiated close and liquidation; both fire.",
        "Liquidation triggered on stale mark price.",
        "Insurance fund accounting not rolled back on a reverted liquidation.",
      ],
      howToTest: [
        "Replay-driven scenario tests around the liquidation boundary.",
        "Chaos: kill liquidation worker mid-batch and assert idempotent recovery.",
        "Property: post-liquidation equity equals pre-liquidation equity − closed-position PnL − fees.",
      ],
      interviewAnswer:
        "I'd build a liquidation test rig that drives mark prices through the boundary in every shape (smooth, gap, wick, oracle outage), and asserts that no user is liquidated above their actual liquidation price and no liquidation skips fees or insurance accounting.",
      exercise: {
        prompt:
          "Design five scenarios that should trigger liquidation and five that should not, including edge boundaries.",
      },
    },
    {
      slug: "insurance-fund",
      title: "Insurance Fund",
      summary: "Buffer against bankrupt accounts to prevent socialised loss.",
      minutes: 6,
      firstPrinciples:
        "When a liquidation cannot fully cover a loss (negative equity), the insurance fund absorbs it. If insurance is exhausted, the loss is socialised across profitable counterparties via ADL.",
      simpleExample:
        "An auto insurance pool that pays out catastrophic claims; if depleted, premiums adjust or claims partially pay.",
      tradingExample:
        "Bull-trap on a thinly-traded altcoin: liquidation closes below bankruptcy price, insurance fund tops up, system continues without socialised loss.",
      qaAngle:
        "Insurance fund accounting must be transactional. Every contribution and payout traceable to a liquidation event.",
      commonBugs: [
        "Insurance contribution recorded but not balance-applied on retry.",
        "ADL fired despite sufficient insurance balance due to stale read.",
      ],
      howToTest: [
        "Reconcile insurance balance vs sum of contributions − payouts.",
        "Inject simulated bankruptcies and verify insurance flow vs ADL trigger order.",
      ],
      interviewAnswer:
        "Insurance is a separately reconcilable ledger; I require every change to reference a liquidation ID, and I gate any change to the formula with replay.",
      exercise: {
        prompt: "Outline a daily reconciliation report for the insurance fund.",
      },
    },
    {
      slug: "adl-socialised-loss",
      title: "ADL and Socialised Loss",
      summary: "Last-resort mechanisms to absorb losses the insurance fund can't.",
      minutes: 6,
      firstPrinciples:
        "Auto-deleveraging (ADL) closes profitable counterparties' positions at the bankrupt price to absorb losses. Socialised loss spreads them across all positions on the side. Both are catastrophic UX events; they must be rare and clearly explained.",
      simpleExample:
        "If a casino can't cover all winners on a black-swan event, it pays out pro-rata; depositors take a haircut.",
      tradingExample:
        "ADL ranking by profit and leverage; top-ranked profitable positions closed first.",
      qaAngle:
        "Test the ranking algorithm, transparency to users, and reversibility.",
      commonBugs: [
        "ADL fires before insurance is verified depleted.",
        "Ranking uses outdated profitability snapshot.",
        "ADL events not surfaced in user statements.",
      ],
      howToTest: [
        "Simulate insurance exhaustion and assert ADL ordering matches policy.",
        "Reconcile ADL events vs user position changes.",
      ],
      interviewAnswer:
        "ADL is rare and high-impact. I treat it as a public commitment: documented policy, deterministic ranking, full auditability, and chaos drills against the trigger conditions.",
      exercise: {
        prompt: "Pseudocode an ADL ranking algorithm by (profit × leverage). List its failure modes.",
      },
    },
    {
      slug: "unified-portfolio-margin",
      title: "Unified and Portfolio Margin",
      summary: "Treating an account's positions as a portfolio for risk netting.",
      minutes: 8,
      firstPrinciples:
        "Unified margin uses one collateral pool across products. Portfolio margin further nets opposing risks (e.g., a hedged long+short) so margin requirements drop. Both raise the test surface dramatically.",
      simpleExample:
        "Insurance bundling: insuring car + home + life under one policy can be cheaper because the insurer nets risks.",
      tradingExample:
        "A trader long ETH spot and short ETH-PERP gets reduced margin on the short because the long offsets risk.",
      qaAngle:
        "Cross-product netting is bug-rich: settlement across asset types, currency conversion, edge cases when one leg closes.",
      commonBugs: [
        "Netting uses notional instead of risk-adjusted exposure.",
        "Closing one leg leaves stale cross-margin allocation.",
        "Currency conversion drift between products.",
      ],
      howToTest: [
        "Build per-portfolio scenario fixtures and assert margin matches policy.",
        "Reconcile per-product margin vs portfolio-margin using a separately implemented engine.",
      ],
      interviewAnswer:
        "Portfolio margin reduces capital cost but multiplies the test matrix. I push the team to define the netting rules as a pure function, test it independently, and shadow-run a recomputation in production for any change.",
      exercise: {
        prompt: "Define netting rules for an account holding (long BTC perp, short ETH perp, long ETH spot).",
      },
    },
  ],
};
