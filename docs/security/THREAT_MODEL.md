# Threat Model

## Protected assets

Private source content, credentials, local paths, audit integrity, snapshot provenance, host availability, and user trust in finding semantics.

## Trust boundaries

1. User-approved scan roots versus the remaining host filesystem.
2. Untrusted discovered content versus scanner control flow.
3. Local core versus optional network transports.
4. Private snapshots versus exported reports.
5. Declarations versus observed effective behavior.

## Priority threats and controls

| Threat                            | Initial control                                                         | Residual risk                                                                      |
| --------------------------------- | ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Path traversal or symlink escape  | Canonical approved root, relative-path checks, no symlink following     | Platform-specific filesystem race; requires further qualification                  |
| Prompt injection in scanned files | Parse as data; never execute discovered text                            | Future adapters must preserve this boundary                                        |
| Oversized or malformed input      | File-size limits, bounded excerpts, schema validation                   | Parser CPU/memory abuse needs fuzzing and time budgets                             |
| Secret disclosure                 | Never read environment files implicitly; deterministic export redaction | Content-level secret detection is incomplete                                       |
| False security assurance          | Certainty and status fields; explicit limitations                       | Users may still over-trust reports                                                 |
| Unauthenticated network exposure  | No HTTP listener in P0; stdio first                                     | Future HTTP requires loopback defaults, auth, origin/host validation, TLS decision |
| Snapshot tampering                | Content digests and immutable contracts                                 | Signing and attestations are future work                                           |

## Negative test inventory

- Unauthorized source roots and traversal attempts.
- Symlink files and directories that target outside the root.
- Oversized `SKILL.md` and configuration files.
- Malformed YAML/JSON and parser edge cases.
- Instructions requesting shell execution or secret exfiltration.
- Missing Ollama/MCP/Git services.
- Secret-shaped keys and absolute paths during export.
- Snapshot corruption and incompatible schema versions.
- HTTP binding, authentication, DNS rebinding, CORS, and host-header cases before HTTP support.

## Readiness statement

P0 provides tested controls for a narrow static fixture only. It is not a security certification and is not ready to scan arbitrary hostile trees without additional filesystem race, parser, fuzz, and cross-platform testing.
