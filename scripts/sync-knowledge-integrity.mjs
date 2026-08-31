import { resolve } from "node:path";

import {
  inspectKnowledgeIntegrity,
  writeKnowledgeIntegrity,
} from "./lib/knowledge-integrity.mjs";

const repositoryRoot = resolve(import.meta.dirname, "..");
const corpusRoot = resolve(
  repositoryRoot,
  "backend-engineering-knowledge-base",
);
const args = process.argv.slice(2);
const mode = args.length === 0 || (args.length === 1 && args[0] === "--check")
  ? "check"
  : args.length === 1 && args[0] === "--write"
    ? "write"
    : undefined;

if (!mode) {
  console.error("Usage: node scripts/sync-knowledge-integrity.mjs [--check|--write]");
  process.exit(2);
}

let result;
try {
  result = mode === "write"
    ? writeKnowledgeIntegrity({ corpusRoot })
    : inspectKnowledgeIntegrity({ corpusRoot });
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

if (result.failures.length > 0) {
  console.error(
    `Knowledge integrity failed with ${result.failures.length} issue(s):`,
  );
  for (const failure of result.failures) console.error(`- ${failure}`);
  process.exit(1);
}

const verb = mode === "write" ? "Updated and verified" : "Verified";
console.log(
  `${verb} knowledge integrity: ${result.paperCount} paper records and ${result.checksumCount} checksum paths.`,
);
