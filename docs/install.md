# Installation options

Use the [quick install](../README.md#install) for ordinary project installation. You need Node.js with `npx` and a compatible coding agent. See the [Skills CLI](https://github.com/vercel-labs/skills) for its current runtime and agent support.

Install only backend engineering:

```sh
npx skills add d4rkNinja/arcforge --skill backend-engineering
```

Install at user scope instead of project scope:

```sh
npx skills add d4rkNinja/arcforge -g
```

List skills without installing:

```sh
npx skills add d4rkNinja/arcforge --list
```

To install one skill alone, see [Context Doctor](../README.md#arcforge-context-doctor) or [SkillDistill](../README.md#skilldistill). For a reviewed source, follow the [security guidance](../SECURITY.md#consumer-guidance).
