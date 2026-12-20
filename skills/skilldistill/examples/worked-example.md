# Worked example

This synthetic example calibrates the workflow. It is not evidence that a real source was accessed.

## Request

> Turn this API pagination tutorial into a reusable skill. The article links its current API reference, an unrelated sponsor, and itself. Use default research.

## Discover and extract

- Record the article as `S1`, inventory its sections and code examples, and read it fully.
- Inventory first-level links. Keep the current API reference as `S2`, reject the sponsor as unrelated, and mark the self-link circular.
- Use Standard mode: `S1` plus relevant `S2`, with no deeper crawl. If `S2` links a valuable migration guide beyond the approved boundary, explain its relevance and ask before following it.

## Verify and transform

| ID | Material instruction | Evidence | Status |
| --- | --- | --- | --- |
| `P1` | Preserve filters and stable ordering across pages | `S1 §Cursor pagination`, `S2 §List parameters` | Source-derived; API names independently checked if accessible |
| `P2` | Treat a deleted cursor as an explicit restart decision, not silent data loss | `S1 §Expired cursors` | Source-derived |
| `P3` | Verify the next request with boundary and mutation cases | Agent recommendation based on `P1` and `P2` | Agent-recommended |

If the reference cannot be accessed, keep `P1` source-derived, disclose the gap, and request an export. Do not claim verification.

## Propose before saving

```text
Capability: Design and verify stable cursor-paginated API clients.
Research: Standard; S1 complete, S2 relevant sections, 1 sponsor excluded, 1 circular link.
Limits: Exact SDK behavior not verified; mutation-during-pagination needs a test.
Overlap: No installed owner found in the authorized discovery scope.
Structure:
  api-cursor-pagination/
  ├── SKILL.md
  └── references/
      ├── sources.md
      └── implementation-patterns.md
Names: api-cursor-pagination (recommended), stable-pagination, paginated-api-clients.
```

Wait for approval of the name and scope. Then validate links, activation, source mappings, examples, and safe scripts; test realistic positive and negative requests; save through the supported mechanism; and report observed results separately from unrun behavioral trials.
