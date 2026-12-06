# Runtime and delivery

Use when service behavior changes during startup, configuration reload, connection failure, overload, termination, or artifact rollout. The working evidence is the deployed configuration and measured behavior at those boundaries.

## Startup and reload

- Choose one composition root. Order resources by dependency and unwind already acquired resources in reverse order if startup fails. Validate required settings and inter-field invariants before opening admission. Record artifact and effective configuration identities without exposing credentials.
- Make precedence explicit, including environment and tenant overrides. Keep correctness-critical settings static if mixed configurations cannot coexist. For a dynamic reload, validate the full candidate and swap a coherent version atomically. Keep the last known good version on rejection, surface the failure and bound staleness. Segregate secret references and test rotation while old connections or workers remain alive.
- Separate startup, liveness, readiness, and external journey probes. Liveness measures local forward progress. Readiness governs whether this instance accepts a particular workload. Dependency checks have deadlines, bounded cadence and meaningful failure interpretation. A shared optional dependency failing should degrade its feature without rendering the entire fleet unready.

## Traffic and resource budgets

- Set admission, queue, pool, memory, file-descriptor and execution budgets from the narrowest upstream and downstream limits. Aggregate pools across pods, rollout surge, background workers, autoscaling, and recovery reserve. With a database cap of 140 allocated connections, ten simultaneous web instances including surge can use at most 12 each if other workers, administration and recovery need 20. Check saturation and connection churn under failover and rollout.
- Propagate an end-to-end deadline and separately bound resolution, connection, TLS and request/body processing where the transport permits it. Limit retry attempts across layers and charge retries to capacity. A timeout for a request that changes remote state can leave an unknown outcome. Use durable operation identity and authoritative reconciliation before re-executing uncertain effects.
- Test cached DNS and stale endpoints, uneven or sticky routing, long-lived connection behavior and deregistration lag. Health-aware routing also needs an overload policy and failback hysteresis. A client can continue using an existing connection after DNS or membership changes. Exercise the actual protocol, proxy, transport and pool behavior instead of inferring it from a DNS update.
- Choose hash-based routing only for a named locality or affinity requirement. Test routing-key scope, load skew, membership skew, hash-version coexistence, and remapping during failure or scale changes. For a reachability partition, model which principals can still reach coordination and storage independently, including asymmetric connectivity.
- Derive the workload principal from a verified workload identity. Evaluate the operation and tenant/resource policy at the owning service. Validate derived or internal data at its actual use boundary, including service credentials, redirects, serialized payloads, caches and background jobs. Apply ARC-CRIT-004 independently of network placement.

## Drain and progressive rollout

1. Stop admissions at load balancers and workers. Route the remaining propagation window safely while endpoints and long-lived sessions converge. Stop claiming jobs independently of readiness.
2. Allow bounded in-flight work to finish or explicitly leave it recoverable. Acknowledge a job only after its durable result. If terminating with unfinished work, preserve the broker's lease/redelivery contract and ensure effects are idempotent. Keep leases current only while the worker still owns them and can complete within the available deadline.
3. Release pools and flush bounded telemetry after application users stop. Within a 40-second grace period, for example, reserve 5 seconds for traffic propagation, at most 28 for work, 4 for cleanup and 3 for exit margin. Validate the actual worst path with repeated signals and an overloaded instance.
4. Choose rolling, canary or blue/green from version compatibility, headroom, routing control and independent abort capability. Run a candidate-bound canary long enough to exercise meaningful traffic and async lag. Stop on a breached journey SLO, correctness discrepancy, exhausted resource or excessive oldest-job age. Rollback requires previous artifact and configuration identities plus compatibility with current durable state.

### Evidence to collect

Exercise missing and conflicting configuration, failure halfway through startup and cleanup, repeated termination with in-flight requests and unacknowledged jobs, stale endpoints, exhausted pools, and exact artifact/configuration rollback. Record event timings and durable outcomes. A listening socket and a green compiler check cover only their respective observations.

## Research basis

- Papers 001 and 002, correctness, configuration subtopics and verification, define ordered lifecycle, explicit validation and effective configuration.
- Papers 079–083, architecture decisions and implementation subtopics, govern pool limits, network and resolver failure, load distribution and internal trust. Paper 083's security section owns ARC-CRIT-004. For reachability partitions, consult the failure semantics in 098 and 132. For routing affinity, use 081's routing alternatives and validate member churn and skew.
- Papers 105–109, normative requirements and verification, govern drain, deployment gates, CI, infrastructure configuration and resource bounds. Paper 055 supplies bounded dependency behavior.
- The numerical budgets above are illustrative assumptions. Resolve the deployed runtime and provider versions before relying on living guarantees. Locate exact papers using the [knowledge map](knowledge-map.md).

