import { resolve } from "node:path";

import { inspectEvaluationIntegrity } from "./lib/evaluation-integrity.mjs";

if (process.argv.length > 2) {
  console.error("Usage: node scripts/validate-evaluations.mjs");
  process.exit(2);
}

const root = resolve(import.meta.dirname, "..");
const result = inspectEvaluationIntegrity({ root });

if (result.failures.length > 0) {
  console.error(`Evaluation validation failed with ${result.failures.length} issue(s):`);
  for (const failure of result.failures) console.error(`- ${failure}`);
  process.exit(1);
}

const summary = result.summary;
console.log(
  `Evaluation validation passed: ${summary.caseCount} cases (${summary.activeCaseCount} active), `
  + `${summary.resultCount} results, ${summary.rawOutputCount} raw outputs, `
  + `${summary.snapshotCount} case snapshots, ${summary.passCount} pass, `
  + `${summary.failCount} fail, ${summary.inconclusiveCount} inconclusive, `
  + `${summary.unrunCount} unrun, and ${summary.criterionOutcomeCount} criterion outcomes.`,
);
