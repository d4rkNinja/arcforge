# Graceful shutdown, readiness, and bounded cleanup

## Engineering problem

A process that exits on the first signal cuts in-flight work mid-commit, keeps
accepting requests while its listener closes, or hangs forever waiting for a stuck
dependency. This example models the lifecycle explicitly: readiness gates
admission, drain stops new work, admitted work completes or is cooperatively
aborted at a deadline, cleanup runs in reverse ownership order with its own
bounds, and the final report distinguishes drained from forced termination.

## Research basis

- 105 Graceful Shutdown §§3-9: readiness is a contract, shutdown is a protocol
  (stop admission, drain, release), worker acknowledgment follows durable commit,
  Kubernetes removes endpoints and sends SIGTERM concurrently, and
  terminationGracePeriodSeconds is a hard budget with a SIGKILL backstop.
- 059 Health Checks: readiness reflects the ability to serve the routed workload;
  liveness reflects local forward progress.
- 109 Resource Management and 079 Connection Management: pools and files are
  released after their users stop.
- 138 Operational Runbooks and 139 Incident Readiness: shutdown outcomes and
  events must be observable and attributable.

## Invariants

1. New work is rejected as soon as draining starts.
2. Work admitted before draining is tracked and either completes or is aborted
   at the deadline; shutdown never waits unbounded.
3. Readiness is false while draining; liveness remains true until stopped.
4. Cleanup hooks run in reverse registration order, each with its own timeout, and
   one failure does not skip the others.
5. Concurrent shutdown calls share one transition; cleanup runs once.
6. Every transition and outcome is recorded as an ordered event.

## Contract

```js
const runtime = createRuntime({ shutdownTimeoutMs, cleanupTimeoutMs, logger });
runtime.markReady()
runtime.handleRequest(({ id, signal }) => Promise)
runtime.onCleanup(name, () => Promise)
await runtime.shutdown(reason) // -> { drained, forced, aborted, completed, failed, cleanup }
runtime.handleSignal(signal)
runtime.readiness(); runtime.liveness(); runtime.state(); runtime.events()
```

Run with `node --test runtime.test.mjs`.

## Failure cases covered

- Request before readiness.
- Request after drain begins.
- In-flight work that finishes during drain.
- Work that ignores the deadline until aborted.
- Concurrent SIGTERM and SIGINT.
- Cleanup ordering, failure isolation, and timeout.
- Duplicate readiness transition and late cleanup registration.

## Known limitations

- Abort is cooperative: the example cannot stop work that ignores `signal`. Real
  termination is ultimately the orchestrator's SIGKILL, so operations must be
  transactional and idempotent. The report counts aborted controllers, not proven
  stopped work.
- No real HTTP listener, Kubernetes manifest, connection pool, or queue consumer is
  involved. It is a deterministic unit test of lifecycle logic, not an integration
  or load test.
- Signal handlers are not installed by the module; the application entrypoint owns
  process exit and its exit code.
- Cleanup timeouts use wall-clock timers and can be sensitive to a heavily loaded
  machine, though assertions do not depend on exact durations.
