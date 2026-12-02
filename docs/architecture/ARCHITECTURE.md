# Architecture

## Decision

Use a TypeScript modular monolith with ports around discovery, persistence, rules, and interfaces. Domain and application logic must not import React, Fastify, ChatGPT, an MCP transport, or a model SDK.

```mermaid
flowchart TD
  A["Authorized adapters"] --> C["Core scan service"]
  C --> R["Registry and evidence"]
  R --> Q["Rules and Change Preview"]
  Q --> I["Shared contracts"]
  I --> U["CLI / API / Dashboard / MCP"]
```

## V1 modules

| Module      | Responsibility                           | Forbidden dependency          |
| ----------- | ---------------------------------------- | ----------------------------- |
| `contracts` | Zod schemas and public data contracts    | UI and transport code         |
| `adapters`  | Bounded collection from approved sources | Rules and presentation        |
| `evidence`  | Provenance and content addressing        | UI                            |
| `registry`  | Normalized components and relationships  | Framework-specific parsing    |
| `rules`     | Deterministic findings                   | Network and filesystem writes |
| `storage`   | SQLite repositories and migrations       | Business rule decisions       |
| `core`      | Use cases and orchestration              | React and MCP transport       |
| interfaces  | Translate shared contracts only          | Reimplemented domain logic    |

## Verified technology baseline, 2026-12-02

- Node.js: target `>=24`; qualification begins on Node 24. Node 26 is current LTS, but using 24 initially avoids coupling the project to the newest LTS line.
- TypeScript 6, pnpm 11, Zod 4, Vitest 5. TypeScript 7 was rejected at foundation time because the selected typed ESLint stack did not yet declare support.
- Fastify 5 for the local API; implementation deferred until the scan contract stabilizes.
- React with Vite for the local Dashboard; no server-side rendering requirement.
- Official MCP TypeScript SDK v2 split packages. Stdio is first; HTTP is separately threat-modeled and disabled by default.
- SQLite with normalized tables and application-built graph views; no graph database.

Exact dependency versions are locked in `pnpm-lock.yaml` and must be updated through reviewed dependency changes.
