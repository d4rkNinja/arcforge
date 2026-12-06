# Context assembly under an explicit budget

## Engineering problem

A prompt is a shared resource: policy, task instructions, history, retrieved
evidence, tool output, and reserved output space compete for one context window.
Naive concatenation silently truncates in the middle, lets low-value text evict
policy, and loses the provenance needed to debug a bad answer. This example makes
selection, trust ordering, truncation, and dropping explicit and testable.

## Research basis

- 140 AI/LLM Backend Fundamentals §7.5-7.6: count with the real tokenizer, price
  input and output separately, and treat the window as one budget with explicit
  truncation policy and reserved output.
- 141 Agent Execution §5-7: persist run state outside the model and bound steps,
  context, and cost.
- 142 AI Memory §7 and 143 RAG Infrastructure §7: derived context carries scope,
  version, provenance, and deletion rules.
- 123 Source of Truth: a summary or cached context never outranks its source.

## Invariants

1. `usedTokens` never exceeds `maxTokens - reserveOutput`.
2. Policy and instruction items are never dropped or truncated; if they cannot
   fit, assembly fails with `ContextBudgetError`.
3. Higher-authority content is considered before lower-authority content, and a
   duplicate keeps the highest-authority copy.
4. Optional content is either truncated (when allowed) or dropped whole, and every
   exclusion is recorded with a reason.
5. Output is deterministic for the same items, budget, and tokenizer.
6. Provenance records id, kind, source, and cost for every included item.
7. Untrusted content is rendered inside a delimited data wrapper with angle
   brackets escaped, so it cannot close the wrapper.

## Contract

```js
assembleContext({ items, maxTokens, reserveOutput = 0, tokenizer = wordTokenizer, maxItems = 64 })
// -> { items, usedTokens, budget, dropped, provenance }

renderContext(result): string
```

Each item is `{ id, kind, content, source?, priority?, truncatable? }` where kind is
one of `policy`, `instruction`, `user`, `tool`, `evidence`, or `history`.

## Failure cases covered

- Protected item cannot fit.
- Duplicate content across trust levels.
- Low-authority history evicting nothing important.
- Truncation versus whole-item drop.
- Item-count limit versus protected minimum.
- Delimiter escape in untrusted content.
- Invalid budget, reserve, kind, and identity.

Run with `node --test context_budget.test.mjs`.

## Known limitations

- The default tokenizer is a deterministic word counter for tests. Production
  must pass the deployed model's tokenizer; this example makes no claim about
  model-specific token counts.
- This is a deterministic unit test of assembly logic, not an AI evaluation. It
  does not measure answer quality, grounding, or model behavior.
- The authority ranking is a policy choice, not a universal taxonomy. Real
  systems should encode their own instruction hierarchy.
- Truncation is prefix-only. Chunk-aware or sentence-aware clipping would be
  better for retrieval content.
- No model, provider, cache, or persistence is involved; those boundaries are
  covered by the skill's other references.
