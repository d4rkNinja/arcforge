const STARTING = "starting";
const READY = "ready";
const DRAINING = "draining";
const STOPPED = "stopped";

export class RuntimeError extends Error {}

function settleWithin(promises, timeoutMs) {
  if (promises.length === 0) return Promise.resolve(true);
  return new Promise((resolve) => {
    let settled = 0;
    let finished = false;
    const timer = setTimeout(() => finish(false), timeoutMs);
    function finish(value) {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      resolve(value);
    }
    for (const promise of promises) {
      promise.then(() => {
        settled += 1;
        if (settled === promises.length) finish(true);
      }, () => {
        settled += 1;
        if (settled === promises.length) finish(true);
      });
    }
  });
}

function withTimeout(work, timeoutMs, label) {
  let timer;
  return Promise.race([
    Promise.resolve().then(work),
    new Promise((_, reject) => {
      timer = setTimeout(() => reject(new RuntimeError(`${label} timed out`)), timeoutMs);
    }),
  ]).finally(() => clearTimeout(timer));
}

export function createRuntime({ shutdownTimeoutMs = 1000, cleanupTimeoutMs = 500, logger = () => {} } = {}) {
  if (!Number.isInteger(shutdownTimeoutMs) || shutdownTimeoutMs <= 0) throw new RuntimeError("shutdownTimeoutMs must be positive");
  if (!Number.isInteger(cleanupTimeoutMs) || cleanupTimeoutMs <= 0) throw new RuntimeError("cleanupTimeoutMs must be positive");

  let state = STARTING;
  let shutdownPromise = null;
  let nextId = 1;
  let completed = 0;
  let failed = 0;
  const inflight = new Map();
  const cleanup = [];
  const events = [];

  function record(type, detail = {}) {
    const event = { type, detail };
    events.push(event);
    logger(event);
  }

  function markReady() {
    if (state !== STARTING) throw new RuntimeError(`cannot become ready from ${state}`);
    state = READY;
    record("ready");
  }

  function assertAccepting() {
    if (state !== READY) throw new RuntimeError(`not accepting work in state ${state}`);
  }

  function handleRequest(work) {
    assertAccepting();
    if (typeof work !== "function") throw new RuntimeError("work must be a function");
    const id = nextId++;
    const controller = new AbortController();
    record("admitted", { id });
    const promise = Promise.resolve()
      .then(() => work({ id, signal: controller.signal }))
      .then((value) => {
        completed += 1;
        record("completed", { id });
        return value;
      }, (error) => {
        failed += 1;
        record("failed", { id, error: String(error?.message ?? error) });
        throw error;
      })
      .finally(() => inflight.delete(id));
    // Keep an ignored request from surfacing as an unhandled rejection.
    promise.catch(() => {});
    inflight.set(id, { promise, controller });
    return promise;
  }

  function onCleanup(name, fn) {
    if (state !== STARTING && state !== READY) throw new RuntimeError(`cannot register cleanup in ${state}`);
    if (typeof name !== "string" || typeof fn !== "function") throw new RuntimeError("cleanup needs a name and function");
    cleanup.push({ name, fn });
  }

  function shutdown(reason = "signal") {
    if (shutdownPromise) return shutdownPromise;
    shutdownPromise = (async () => {
      record("draining", { reason });
      state = DRAINING;
      const pending = [...inflight.values()].map(({ promise }) => promise);
      const drained = await settleWithin(pending, shutdownTimeoutMs);
      let aborted = 0;
      if (!drained) {
        for (const { controller } of inflight.values()) {
          controller.abort();
          aborted += 1;
        }
        await settleWithin([...inflight.values()].map(({ promise }) => promise), cleanupTimeoutMs);
      }
      const cleanupResults = [];
      for (const { name, fn } of [...cleanup].reverse()) {
        try {
          await withTimeout(fn, cleanupTimeoutMs, `cleanup ${name}`);
          cleanupResults.push({ name, status: "ok" });
        } catch (error) {
          cleanupResults.push({ name, status: "failed", error: String(error?.message ?? error) });
        }
      }
      state = STOPPED;
      const report = {
        drained, forced: aborted > 0, aborted, completed, failed, cleanup: cleanupResults,
      };
      record("stopped", report);
      return report;
    })();
    return shutdownPromise;
  }

  return {
    markReady,
    handleRequest,
    onCleanup,
    shutdown,
    handleSignal: (signal) => shutdown(signal),
    readiness: () => state === READY,
    liveness: () => state !== STOPPED,
    state: () => state,
    events: () => [...events],
  };
}
