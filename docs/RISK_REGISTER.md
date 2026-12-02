# Risk Register

| Priority | Risk                                  | Impact   | Current response                           | Exit criterion                                      |
| -------- | ------------------------------------- | -------- | ------------------------------------------ | --------------------------------------------------- |
| P0       | Scanner escapes authorized root       | Critical | Canonical root checks and no symlinks      | Cross-platform race and traversal suite passes      |
| P0       | Findings overstate safety             | High     | Certainty/status semantics and limitations | Interface conformance tests preserve semantics      |
| P0       | Sensitive data enters export          | High     | Relative paths and key redaction           | Deterministic allowlist export plus secret fixtures |
| P0       | Malicious parser input exhausts host  | High     | 256 KiB limit                              | Fuzz/time/memory budgets and parser review          |
| P1       | Stable IDs change unexpectedly        | High     | Relative-path identity documented          | Rename/move policy and regression fixtures          |
| P1       | SDK churn breaks MCP interface        | Medium   | MCP behind adapter; v2 stable line         | Contract tests pinned to reviewed SDK release       |
| P1       | Cross-platform path behavior diverges | High     | Node path APIs                             | Linux/macOS/Windows CI and fixtures                 |
| P2       | Dashboard implies stronger certainty  | Medium   | Shared enums and copy requirements         | Accessibility and semantic UI E2E tests             |
| P2       | Local HTTP becomes exposed            | Critical | No HTTP in P0; stdio first                 | Authenticated loopback/HTTPS acceptance decision    |
| P3       | License incompatibility               | High     | Project remains unlicensed                 | Complete dependency license review                  |
