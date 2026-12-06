const AUTHORITY = {
  policy: 100,
  instruction: 80,
  user: 60,
  tool: 30,
  evidence: 30,
  history: 10,
};
const ITEM_OVERHEAD = 4;
const PROTECTED = AUTHORITY.instruction;

export class ContextBudgetError extends Error {}

// Approximate word count for deterministic tests. Production must pass the
// deployed model's real tokenizer; character ratios misestimate code and prose.
export function wordTokenizer(text) {
  return String(text).trim().split(/\s+/u).filter(Boolean).length;
}

function requireItem(item) {
  if (!item || typeof item.id !== "string" || item.id.length === 0) {
    throw new ContextBudgetError("every item needs a non-empty id");
  }
  if (!(item.kind in AUTHORITY)) throw new ContextBudgetError(`unknown kind: ${item.kind}`);
  if (typeof item.content !== "string") throw new ContextBudgetError("content must be a string");
  if (item.source !== undefined && typeof item.source !== "string") {
    throw new ContextBudgetError("source must be a string when present");
  }
  return {
    ...item,
    authority: AUTHORITY[item.kind],
    priority: Number.isInteger(item.priority) ? item.priority : 0,
    truncatable: item.truncatable === true,
  };
}

function compare(a, b) {
  return b.authority - a.authority || b.priority - a.priority || a.id.localeCompare(b.id);
}

function truncateToBudget(item, remaining, tokenizer) {
  const budget = remaining - ITEM_OVERHEAD;
  if (budget <= 0) return null;
  let kept = item.content;
  while (kept.length > 0 && tokenizer(kept) > budget) {
    const scale = budget / Math.max(1, tokenizer(kept));
    const nextLength = Math.max(0, Math.min(kept.length - 1, Math.floor(kept.length * scale)));
    kept = kept.slice(0, nextLength);
  }
  return kept.length > 0 ? kept : null;
}

export function assembleContext({ items, maxTokens, reserveOutput = 0, tokenizer = wordTokenizer, maxItems = 64 }) {
  if (!Array.isArray(items)) throw new ContextBudgetError("items must be an array");
  if (!Number.isInteger(maxTokens) || maxTokens <= 0) throw new ContextBudgetError("maxTokens must be positive");
  if (!Number.isInteger(reserveOutput) || reserveOutput < 0 || reserveOutput >= maxTokens) {
    throw new ContextBudgetError("reserveOutput must leave a positive input budget");
  }
  if (!Number.isInteger(maxItems) || maxItems <= 0) throw new ContextBudgetError("maxItems must be positive");
  const budget = maxTokens - reserveOutput;
  const ordered = items.map(requireItem).sort(compare);
  const seen = new Set();
  const included = [];
  const dropped = [];
  let usedTokens = 0;

  for (const item of ordered) {
    if (seen.has(item.content)) {
      dropped.push({ id: item.id, reason: "duplicate" });
      continue;
    }
    seen.add(item.content);
    const cost = tokenizer(item.content) + ITEM_OVERHEAD;
    if (usedTokens + cost <= budget) {
      included.push({ ...item, tokens: cost });
      usedTokens += cost;
      continue;
    }
    if (item.authority >= PROTECTED) {
      throw new ContextBudgetError(`protected item does not fit: ${item.id}`);
    }
    if (item.truncatable) {
      const kept = truncateToBudget(item, budget - usedTokens, tokenizer);
      if (kept !== null) {
        const tokens = tokenizer(kept) + ITEM_OVERHEAD;
        included.push({ ...item, content: kept, tokens, truncatedFrom: cost });
        usedTokens += tokens;
        dropped.push({ id: item.id, reason: "truncated" });
        continue;
      }
    }
    dropped.push({ id: item.id, reason: "budget" });
  }

  while (included.length > maxItems) {
    const index = included.map((item, at) => ({ item, at }))
      .filter(({ item }) => item.authority < PROTECTED)
      .sort((a, b) => compare(a.item, b.item)).pop();
    if (!index) throw new ContextBudgetError("protected items exceed maxItems");
    dropped.push({ id: index.item.id, reason: "item-limit" });
    usedTokens -= index.item.tokens;
    included.splice(index.at, 1);
  }

  return {
    items: included,
    usedTokens,
    budget,
    dropped,
    provenance: included.map(({ id, kind, source, tokens }) => ({ id, kind, source: source ?? null, tokens })),
  };
}

export function renderContext(result) {
  return result.items.map((item) => {
    const body = JSON.stringify(item.content).replaceAll("<", "\\u003c");
    if (item.authority >= AUTHORITY.user) return body;
    const source = JSON.stringify(item.source ?? "unknown").replaceAll("<", "\\u003c");
    return `<untrusted kind="${item.kind}" source=${source}>\n${body}\n</untrusted>`;
  }).join("\n");
}
