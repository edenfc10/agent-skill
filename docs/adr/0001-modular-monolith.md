# ADR 0001: Modular Monolith

Status: Accepted for V1

## Decision

Use one repository and process-oriented deployment with explicit package boundaries. Interfaces call shared application services.

## Consequences

This minimizes operational complexity and makes contract consistency testable. Boundaries require import rules and review because separate processes do not enforce them.
