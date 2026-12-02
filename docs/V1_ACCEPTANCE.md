# V1 Acceptance

V1 passes only when all items below are demonstrated from a clean checkout.

## Core

- [ ] Every required contract validates and has migration coverage.
- [ ] All authorized adapters enforce root, symlink, size, timeout, and failure semantics.
- [ ] SQLite persistence survives restart and rejects incompatible schemas safely.
- [ ] The synthetic scenario produces deterministic components, relationships, evidence, findings, and preview output.
- [ ] Exact duplicates, naming collisions, missing dependencies, policy conflicts, invalid configuration, unchanged components, and unknown runtime state remain distinguishable.

## Interfaces

- [ ] CLI, API, Dashboard, and six specified MCP tools expose semantically identical results for the same snapshot ID.
- [ ] JSON outputs validate against exported schemas.
- [ ] MCP stdio contract tests run against a real client.
- [ ] Dashboard E2E tests show verified, warning, heuristic, unknown, skipped, and failed states accessibly.

## Security and operations

- [ ] Unauthorized path, symlink escape, traversal, oversized input, malicious instructions, corruption, unavailable service, and safe-export tests pass on Linux, macOS, and Windows.
- [ ] No network listener starts by default.
- [ ] HTTP mode, if shipped, has authentication and exposure acceptance tests.
- [ ] Dependency licenses are compatible before Apache-2.0 is applied.
- [ ] Installation and release verification run from clean environments.

P0 completion is not V1 completion.
