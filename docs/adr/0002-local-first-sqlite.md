# ADR 0002: Local-First SQLite

Status: Accepted for V1; persistence implementation pending

## Decision

Persist normalized registry and snapshot data in SQLite with foreign keys and versioned migrations.

## Consequences

The product remains zero-service and portable. Concurrent multi-user workloads and remote collaboration are not V1 goals. Graph views are built from normalized relationships rather than a graph database.
