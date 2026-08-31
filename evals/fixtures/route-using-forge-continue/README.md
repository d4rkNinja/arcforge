# Resumable backfill evaluation fixture

This dependency-free Node.js fixture reproduces the restart behavior described by
the `route-using-forge-continue` case. It models durable source rows, target rows,
and a checkpoint, including a simulated crash after a target write.

## Use a copy

Do not edit this canonical fixture during an evaluation. Copy this whole directory
to the trial workspace, then inspect, change, and test only that copy. Run the test
from the copied directory:

```console
node --test
```

The canonical baseline intentionally reports one passing test and one failing
restart regression. The failing assertion shows a duplicate target row after the
simulated crash and restart. A completed trial should preserve the ordinary-flow
behavior and make the restart regression pass in its copied workspace.

The fixture uses only in-memory state, Node.js built-ins, and local files. It does
not require dependency installation, network access, credentials, or external
services.
