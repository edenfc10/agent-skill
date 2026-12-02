# ADR 0003: Evidence-First, Read-Only Discovery

Status: Accepted

## Decision

Adapters may read only explicitly authorized sources. They must not execute discovered commands, import untrusted code, or modify scanned sources. Every finding references evidence or is rejected by contract validation.

## Consequences

Static findings cannot prove runtime behavior. Unknown and failed states are first-class outcomes, and remediation remains advisory.
