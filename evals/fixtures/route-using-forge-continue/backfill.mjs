export class SimulatedCrash extends Error {
  constructor(message = "simulated crash after target write") {
    super(message);
    this.name = "SimulatedCrash";
  }
}

export function createBackfillState(sourceRows) {
  return {
    sourceRows: structuredClone(sourceRows),
    targetRows: [],
    checkpoint: 0,
  };
}

export function restartFromDurableState(state) {
  return structuredClone(state);
}

export function processNextRow(state, { crashAfterWrite = false } = {}) {
  const sourceRow = state.sourceRows[state.checkpoint];

  if (!sourceRow) {
    return { done: true };
  }

  state.targetRows.push({
    sourceId: sourceRow.id,
    displayName: sourceRow.legacyName.trim(),
  });

  if (crashAfterWrite) {
    throw new SimulatedCrash();
  }

  state.checkpoint += 1;
  return { done: false };
}

export function runToCompletion(state) {
  while (!processNextRow(state).done) {
    // Keep processing until the durable checkpoint reaches the source tail.
  }

  return state;
}
