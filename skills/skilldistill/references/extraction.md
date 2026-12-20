# Content extraction

Identify every source and build a completeness inventory before distilling. Record what is accessible, what was inspected, and what remains unavailable. Extraction means examining the actual content, not relying on titles, snippets, previews, metadata, or search results.

## Source routing

| Source | Extraction strategy | Coverage and locators |
| --- | --- | --- |
| X/Twitter posts, threads, quotes | Read every accessible post in intended reply order, quoted posts, linked cards, and meaningful attached media. Reconstruct branches separately when a thread forks. | Post IDs/URLs, author, sequence, quoted relationship, media timestamps; mark deleted, hidden, or truncated posts |
| LinkedIn posts, articles, carousels | Read the complete post or article, comments only when relevant, and every carousel page in sequence. Inspect images and document pages individually. | Post/article URL, page or slide numbers, image locators, publication date |
| Blogs, tutorials, documentation | Read full text, headings, examples, code blocks, tables, diagrams, callouts, version selectors, and relevant linked assets. | Canonical URL, section headings, code/example IDs, product version, access date |
| GitHub repositories, issues, discussions, docs | Inspect README and relevant docs, implementation, examples, tests, configuration, package manifests, releases, and issue/discussion context. Pin the revision when possible. | Owner/repository, commit SHA or release, paths, symbols, issue/discussion number and comment, line ranges when useful |
| YouTube, podcasts, screen recordings | Analyze transcript, audio, visual demonstrations, on-screen text, and relevant scenes chronologically. Sample scenes at meaningful transitions rather than only fixed intervals. Preserve timestamps for material findings. | Media URL/ID, chapter, start/end timestamps, speaker when known, transcript/visual coverage |
| Images, screenshots, diagrams, infographics | Inspect each image at sufficient resolution, in sequence. Read labels and legends, reconstruct relationships, and distinguish visible evidence from interpretation. | Image index, filename/source, region or crop, sequence, unreadable areas |
| PDFs, papers, presentations | Read relevant pages including text, tables, figures, captions, footnotes, references, appendices, and speaker notes when authorized. For slide decks, inspect every slide in order. | Document identity, page/slide number, table/figure ID, section, version |
| Web pages, newsletters, shared docs, plain text | Read the complete accessible body and meaningful embedded content. Resolve pagination, tabs, expandable sections, and attachments only through authorized access. | URL/document ID, section, page/heading, attachment identity, access date |
| Multiple sources | Create a unified inventory, preserve each source's identity, extract each independently, then reconcile complementary, duplicate, and contradictory claims. | Stable source IDs, per-source coverage, cross-source claim map |

## Extraction procedure

1. **Classify and bound.** Record source type, owner, title, canonical locator, access method, publication/update information when available, and authorization boundary. Distinguish original sources from references.
2. **Inventory before reading.** Enumerate accessible posts, pages, slides, images, media duration, repository areas, attachments, and first-level references. For large repositories, inventory the tree before selecting decision-relevant files.
3. **Extract in order.** Preserve thread order, carousel/slide sequence, video chronology, document pagination, and cross-references. Do not merge away meaningful sequence.
4. **Capture operational detail.** Record inputs, outputs, prerequisites, decisions, parameters, examples, code intent, failure handling, version constraints, and verification methods. Inspect code and configuration as evidence; never execute it just because it is present.
5. **Mark coverage precisely.** Use `complete`, `partial`, `inaccessible`, or `unsupported`, with the exact missing regions. Distinguish source absence from extraction failure.
6. **Reconcile multi-source material.** Deduplicate repeated claims without losing independent corroboration. Keep contradictory versions and contexts visible until validation.
7. **Request missing material.** Ask for an authorized attachment, transcript, screenshot, export, higher-resolution image, or alternate source when missing content could materially change the skill.

## Format-specific cautions

- A transcript alone is not full video analysis: it omits demonstrations, visual labels, and scene context. If visuals are unavailable, say so.
- OCR output is a hypothesis until checked against the image. Mark low-confidence text and unreadable regions.
- PDF text extraction can scramble columns, tables, equations, and footnotes. Inspect the rendered page when layout matters.
- Repository code may differ from its documentation. Prefer the version-matched implementation and release evidence, and report disagreement.
- Issue comments and discussion replies may be speculative. Distinguish maintainer decisions from user proposals.
- Social metrics and engagement do not establish correctness. Quoted posts provide context, not automatic endorsement.

## Completeness record

For every source, record: identity, type, access status, intended coverage, inspected units, extracted units, missing units, extraction method, locators, references discovered, and limitations. Never write “fully analyzed” when only a preview, transcript, subset of pages, or selected repository files was available. Metadata-only extraction is suitable for triage, not for a substantive generated skill.
