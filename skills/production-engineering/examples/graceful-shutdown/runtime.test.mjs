import assert from "node:assert/strict";
import test from "node:test";
import { RuntimeError, createRuntime } from "./runtime.mjs";

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => { resolve = res; reject = rej; });
  return { promise, resolve, reject };
}

test("readiness gates admission and liveness stays true while draining", async () => {
  const runtime = createRuntime({ shutdownTimeoutMs: 100 });
  assert.equal(runtime.readiness(), false);
  assert.throws(() => runtime.handleRequest(async () => 1), RuntimeError);
  runtime.markReady();
  assert.equal(runtime.readiness(), true);
  const report = await runtime.shutdown("SIGTERM");
  assert.equal(report.drained, true);
  assert.equal(runtime.readiness(), false);
  assert.equal(runtime.liveness(), false);
});

test("draining rejects new work but finishes admitted work", async () => {
  const gate = deferred();
  const runtime = createRuntime({ shutdownTimeoutMs: 200 });
  runtime.markReady();
  const request = runtime.handleRequest(async () => gate.promise);
  const shutdown = runtime.shutdown();
  assert.equal(runtime.readiness(), false);
  assert.throws(() => runtime.handleRequest(async () => 2), RuntimeError);
  gate.resolve("ok");
  assert.equal(await request, "ok");
  const report = await shutdown;
  assert.equal(report.drained, true);
  assert.equal(report.completed, 1);
});

test("an unfinished request is aborted at the deadline and reported", async () => {
  const runtime = createRuntime({ shutdownTimeoutMs: 20, cleanupTimeoutMs: 100 });
  runtime.markReady();
  const request = runtime.handleRequest(({ signal }) => new Promise((_, reject) => {
    signal.addEventListener("abort", () => reject(new RuntimeError("aborted")), { once: true });
  }));
  request.catch(() => {});
  const report = await runtime.shutdown();
  assert.equal(report.drained, false);
  assert.equal(report.forced, true);
  assert.equal(report.aborted, 1);
});

test("concurrent shutdown calls share one transition and one cleanup", async () => {
  const runtime = createRuntime();
  runtime.markReady();
  let cleanups = 0;
  runtime.onCleanup("close-db", async () => { cleanups += 1; });
  const first = runtime.shutdown("SIGTERM");
  const second = runtime.shutdown("SIGINT");
  assert.equal(first, second);
  await Promise.all([first, second]);
  assert.equal(cleanups, 1);
  assert.equal(runtime.events().filter(({ type }) => type === "draining").length, 1);
});

test("cleanup runs in reverse order and a failure does not skip later hooks", async () => {
  const runtime = createRuntime({ cleanupTimeoutMs: 50 });
  runtime.markReady();
  const order = [];
  runtime.onCleanup("first", () => order.push("first"));
  runtime.onCleanup("second", () => { order.push("second"); throw new Error("boom"); });
  runtime.onCleanup("third", () => order.push("third"));
  const report = await runtime.shutdown();
  assert.deepEqual(order, ["third", "second", "first"]);
  assert.deepEqual(report.cleanup.map(({ name, status }) => [name, status]), [
    ["third", "ok"], ["second", "failed"], ["first", "ok"],
  ]);
});

test("cleanup that exceeds its budget is bounded and reported", async () => {
  const runtime = createRuntime({ cleanupTimeoutMs: 20 });
  runtime.markReady();
  runtime.onCleanup("hang", () => new Promise(() => {}));
  const report = await runtime.shutdown();
  assert.equal(report.cleanup[0].status, "failed");
  assert.match(report.cleanup[0].error, /timed out/);
});

test("signal handling is idempotent and events are ordered", async () => {
  const runtime = createRuntime();
  runtime.markReady();
  runtime.handleSignal("SIGTERM");
  await runtime.shutdown("SIGINT");
  assert.deepEqual(runtime.events().map(({ type }) => type), ["ready", "draining", "stopped"]);
});

test("lifecycle transitions reject invalid late operations", async () => {
  const runtime = createRuntime();
  runtime.markReady();
  assert.throws(() => runtime.markReady(), RuntimeError);
  const shutdown = runtime.shutdown();
  assert.throws(() => runtime.onCleanup("late", () => {}), RuntimeError);
  await shutdown;
});

test("work resolved immediately after drain begins is not lost", async () => {
  const gate = deferred();
  const runtime = createRuntime({ shutdownTimeoutMs: 100 });
  runtime.markReady();
  const request = runtime.handleRequest(async () => gate.promise);
  const shutdown = runtime.shutdown();
  gate.resolve("late-ok");
  assert.equal(await request, "late-ok");
  const report = await shutdown;
  assert.equal(report.completed, 1);
  assert.equal(report.forced, false);
});
