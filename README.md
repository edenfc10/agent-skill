# Agent Immunity

**Evidence-Based Compatibility and Security Auditing for AI Agents.**

Agent Immunity is an early, local-first auditing engine for agentic AI environments. It discovers explicitly authorized sources, records provenance, builds immutable snapshots, applies deterministic rules, and previews proposed changes without modifying the scanned environment.

> Project status: pre-alpha foundation. Only the documented P0 vertical slice is implemented. Static analysis does not guarantee runtime safety.

## Implemented in P0

- Read-only discovery of `SKILL.md` files beneath one approved root.
- Optional `immunity.component.json` declarations for permissions and dependencies.
- Stable component IDs based on source-relative identity.
- Evidence records with SHA-256 content digests.
- Deterministic rules for exact duplicates, same-name collisions, missing dependencies, invalid declarations, and unverified permissions.
- Immutable snapshot comparison and policy-aware Change Preview.
- Human-readable and JSON CLI output.
- Negative tests for symlink escapes, oversized input, malicious prompt text, invalid configuration, and export redaction.

Not implemented yet: SQLite persistence, API, Dashboard, MCP server, Ollama/Git/MCP adapters, secure HTTP transport, migrations, releases, or public distribution.

## Local development

Requirements: Node.js 24 or newer and pnpm 11.

```bash
pnpm install --frozen-lockfile
pnpm check
pnpm demo
pnpm demo:preview
```

## Trust boundary

Discovered prompts and configurations are untrusted data. The scanner does not execute discovered commands or scripts, does not follow symlinks, and records incomplete checks. See [`docs/security/THREAT_MODEL.md`](docs/security/THREAT_MODEL.md).

## License status

Apache-2.0 is intended, but the project remains `UNLICENSED` until the dependency and compatibility review is completed and a license file is deliberately added.
