# V1 Specification

## Functional scope

V1 discovers authorized Skill, agent, MCP, Ollama, and Git metadata through isolated adapters. It normalizes observations into versioned contracts, persists snapshots in SQLite, evaluates deterministic rules, compares snapshots, and exports redacted reports.

## Required interfaces

- CLI: discovery, inventory, graph, findings, snapshots, comparison, preview; JSON and human output.
- Local API: Fastify endpoints over the shared application services.
- Dashboard: React and Vite client consuming the local API.
- MCP: read-only stdio tools; secure Streamable HTTP remains optional and disabled by default.
- Portable integration: thin metadata and `SKILL.md`; no duplicated audit logic.

The P0 portable package is intentionally skills-only. Add root `mcp.json` only when the local stdio server exists and its declared command resolves to a packaged, tested artifact. Do not publish the skills-only draft before the MCP-backed package is complete, because current ChatGPT submission flow does not support adding an MCP server to an already submitted skills-only plugin.

## Required status semantics

- `verified`: supported directly by collected evidence.
- `heuristic`: deterministic indication requiring human interpretation.
- `unknown`: insufficient evidence.
- `failed`: attempted collection or validation did not complete.
- `skipped`: deliberately not inspected, with reason.

## Non-goals

No autonomous execution, remediation, model routing, paid evaluation, SaaS control plane, enterprise identity, or comprehensive behavioral simulation.

## Versioning

Every persisted contract includes `schemaVersion`. V1 uses additive migrations where possible. Breaking contract changes require a schema major version and a migration or explicit incompatibility error.
