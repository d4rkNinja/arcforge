# Security Policy

## Reporting

Report suspected malicious instructions, unsafe executable behavior, secret exposure, cross-tenant risk, or supply-chain concerns through [private vulnerability reporting](https://github.com/d4rkNinja/arcforge/security/advisories/new). Do not include live credentials, personal data, or exploitable customer information in a public issue.

## Scope

Security-sensitive surfaces include:

- skill instructions, references, examples, and templates;
- installation paths, symlinks/copies, and repository distribution;
- examples that could normalize unsafe production behavior.

## Consumer guidance

Review skill source before installation, pin trusted commits for production use, treat model-generated reviews as advisory evidence, keep provider credentials in secret bindings, and apply least privilege to every agent runtime.

The quick install follows the repository's default branch. For a production
installation, check out an exact reviewed ArcForge commit, verify the repository
manifest, and install selected skills from that local checkout. Read their
`SKILL.md` files, linked instructions, and scripts before granting tools access.
The repository's `.gitattributes` keeps text files at LF so the recorded hashes
remain portable across fresh Windows and POSIX checkouts:

```bash
git clone https://github.com/d4rkNinja/arcforge.git
cd arcforge
git checkout --detach <reviewed-commit>
shasum -a 256 -c MANIFEST.sha256
npx skills add . --skill context-doctor
```

Review a new revision before changing the checkout. Do not execute skill output
with broader filesystem, network, shell, database, cloud, or deployment authority
than the requested task requires.

Skills are instructions and reference material, not a security certification. Agent behavior, tool permissions, data access, and approval policies remain the responsibility of the consuming runtime and its operators.
