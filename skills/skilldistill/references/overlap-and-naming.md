# Overlap and naming

## Discover before creating

Use the target runtime's supported skill discovery mechanism to inventory user-authorized available skills. Inspect each plausible match's full entrypoint and only the resources needed to compare behavior. Do not infer installation from unrelated directories or scan global paths without authorization.

Compare:

- activation requests and explicit exclusions;
- purpose, expected outputs, and user-facing workflow;
- source knowledge, version constraints, and verification freshness;
- prerequisites, tools, dependencies, and side effects;
- authority, approval boundaries, and failure behavior;
- references, scripts, assets, and downstream installation usage.

Keyword overlap alone does not prove duplication. Two skills can share a topic while owning different decisions.

## Relationship options

| Option | Recommend when | Required safeguard |
| --- | --- | --- |
| Extend | The existing skill owns the capability and new knowledge fills gaps | Preserve valid instructions; show additions and revalidation |
| Merge | Two skills are complementary parts of one activation and outcome | Obtain approval; reconcile triggers, authority, links, and tests |
| Specialize | The new workflow has a narrower distinct context or stricter constraints | Define non-overlapping activation and handoff expectations |
| Replace outdated knowledge | Specific existing instructions are demonstrably stale or wrong | Preserve valid requirements; cite version evidence; approve exact changes |
| Create new | No existing owner covers the capability | Explain why neighboring skills do not fit |

Never silently overwrite, delete, weaken, or duplicate a skill. General approval to “update skills” is not approval for destructive removal. If ownership or intended behavior is ambiguous, present the evidence and ask.

## Naming

Offer three to five meaningful candidates. Names must:

- use lowercase ASCII letters, digits, and single hyphens;
- start with a letter or digit, contain no path separators, and stay within the target specification's length limit;
- describe the capability rather than the source author, URL, or a generic label such as `useful-tips`;
- remain distinct from installed skill IDs unless replacement was explicitly approved;
- match the directory name and frontmatter `name` exactly.

Recommend one name with a brief activation and scope justification. Examples: `api-pagination-design`, `incident-timeline-reconstruction`, `accessible-chart-review`. Allow a valid custom name. Reject reserved names, ambiguous collisions, traversal, hidden paths, and names that imply unverified authority.

## Approval packet

Show the relationship recommendation, extracted capability, target location, proposed tree, source and research coverage, material limitations, validation status, and all name choices. Identify whether the action is create, extend, merge, specialize, or replace. Confirm overwrite intent separately when existing bytes will change.
