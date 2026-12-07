# Scalability and Capacity

**Use for** sizing a design, assessing a scalability claim, choosing where to scale, or testing cost and overload assumptions.

## Model offered load and the operating envelope

Account for arrival rate, operation mix, tenant and key distribution, payloads, burst duration, active sessions, background work, downstream quotas, and recovery load. Distinguish offered traffic from admitted work and useful completed outcomes. Choose a high percentile for a journey SLO and use a mean for Little's Law. Under stable flow over a representative interval, average in-flight work equals the effective arrival rate times mean residence time, including queue wait when the system boundary includes that queue. Use the same population and boundary for all three quantities. An overload period with growing backlog has no steady-state estimate unless modeled separately.

For fan-out, calculate rate at each hop. With four pricing calls per checkout, 20,000 checkouts/s generate 80,000 attempts/s before retries. One retry on every original call yields a ceiling of 160,000 attempts/s. A quota of 2,000 attempts/s limits this path to at most 500 checkouts/s without retries and 250/s at the retry ceiling, before headroom or other consumers. At a hypothetical stable 20,000 admitted checkouts/s and mean residence time 0.2 s, average concurrency would be 4,000. That is a resource estimate under the hypothesis. The pricing limit prevents sustaining that operating point under the current design.

## Locate saturation and compare changes

- Distinguish throughput, concurrency, service time, queue wait, and tail latency. Pinpoint where utilization rises, active work plateaus, queues fill, and errors or timeouts grow. Inspect CPU throttling, allocator/GC, connection pools, lock waits, storage/IO bandwidth, broker quotas, and external quotas as relevant.
- Check distribution. With 2,000 writes/s and 40% for one key, that key sees 800/s regardless of how many shards exist. If measured serialized processing is 2 ms/operation, the single-key ceiling is roughly 500/s before overhead. More hosts cannot raise that ceiling. Change the workload or correctness boundary only if the invariant permits it. Otherwise bound or reject demand for that key.
- Scale vertically for a measured single-resource constraint while the operational and failure envelope fits. Scale horizontally when work can actually be partitioned, redistributed safely, or replicated for independent reads. Model balance, connection overhead, rebalance time, hot keys, and capacity after an instance or zone loss.
- Compare caching, batching, precomputation, rate limits, and load shedding against the freshness, fairness, and resource costs. If backlog is 120,000 items and completions exceed arrivals by 300/s, projected drain time is 400 s. When completion rate is at or below the arrival rate, the backlog cannot drain without dropping or diverting work, increasing capacity, or reducing intake.
- Compare cost per successful journey at expected and failure-mode volumes. Include retries, multi-zone/region traffic, storage retention, rebuild, idle failover capacity, logs, managed dependencies, and on-call effort. Identify sensitivity to the workload assumption with the largest effect on the decision.

## Validate the bottleneck hypothesis

Run representative arrival patterns without silently reducing pressure as latency rises. Check offered/admitted/completed rates, retry amplification, p50/p95/p99, resource use, and both expected and adversarial tenant skew. Include bursts, soak, dependency slowdown, capacity loss, and drain. Change one driver to check that the bottleneck moves as predicted. Record configuration, evidence window, versions, SLO and operating envelope. Label extrapolations.

**Research.** Canonical 094–096 link workload modeling and measurement to scale choices. Canonical 101 and 104 cover skew, rebalancing, and backpressure. See the [knowledge map](knowledge-map.md). [Little, A Proof for the Queuing Formula L = λW](https://doi.org/10.1287/opre.9.3.383) supplies the relationship under its assumptions. Ensure the selected workload and observation support those assumptions.

## Capacity measurement

Record sustained and peak throughput, concurrent work, latency distribution, queue growth, storage growth, network use, resource utilization and critical dependencies. For stable flow, L = λ × W (requests/s × s = average requests in the boundary). Include queue wait if it is inside that boundary. Do not infer peak capacity from mean latency; test bursts, dependency limits, skew, saturation and retries.
