# Architecture and attribution

## Target-aware package

Follow the active target's Agent Skills specification. Keep the portable core independent of vendor-specific control planes. Put optional UI metadata in the runtime's designated file. Use only directories that contain useful material:

```text
skill-name/
├── SKILL.md
├── references/
│   ├── sources.md
│   ├── knowledge-base.md
│   ├── implementation-patterns.md
│   ├── examples.md
│   └── edge-cases.md
├── scripts/
├── assets/
└── agents/
    └── openai.yaml
```

The names above are options, not a checklist. A small skill may need only `SKILL.md` and `references/sources.md`. Never create empty directories or placeholder references. Every file must be directly discoverable from `SKILL.md`, with a reason and relative link.

`SKILL.md` contains portable `name` and `description` frontmatter, activation and exclusions, core invariants, workflow, decision rules, output contract, and stop conditions. Put extensive knowledge and examples in references. Keep the entrypoint within the target limit and preferably below 500 lines. Avoid absolute machine paths, undeclared runtime dependencies, and mandatory links to other installed skills.

## Source registry

Use the source record template or an equivalent structured registry. Record every original, referenced, supporting, and rejected source that materially affects the decision. Include:

- source ID, original title, canonical URL or authorized local identity;
- author or organization when available;
- publication date and access date, using `unknown` rather than guessing;
- source type, research mode/depth, and extraction status;
- relevant sections, page numbers, slide numbers, post positions, repository paths/revisions, or timestamps;
- extracted concepts and supporting instruction/pattern IDs;
- verification status and the authoritative evidence used;
- known limitations, inaccessible portions, contradictions, license/permission notes, and sensitive-content handling.

Use stable source IDs such as `S1`, `S2`, and claim IDs such as `C1`. Map material instructions and implementation patterns back to those IDs. Distinguish:

- **Source-derived:** accurately represented but not independently confirmed;
- **Independently verified:** checked against named authoritative evidence or an observed safe test;
- **Agent-recommended:** a design suggestion based on the evidence, not a source fact;
- **Unknown:** unverified, inaccessible, contradicted, or outside research scope.

Never invent a title, author, date, URL, version, quote, page, timestamp, or test result. Preserve the exact locator and access boundary.

## Traceability and licensing

Maintain a lightweight matrix:

| Instruction or pattern | Concept | Source IDs and locators | Verification | Limits |
| --- | --- | --- | --- | --- |
| `P1` | Bounded retry | `S1 §Reliability`, `S2 12:40-13:15` | Verified against `S2` current docs | Applies to idempotent operations only |

Record the source's license when known. Transform ideas into original instructions and minimal original examples. Do not copy substantial prose, transcripts, media, or code without permission. Attribute factual provenance without implying endorsement. Remove credentials, private URLs, personal data, and sensitive material from generated artifacts.
