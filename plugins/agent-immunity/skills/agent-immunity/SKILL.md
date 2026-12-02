---
name: agent-immunity
description: Audit authorized AI agent environments, inspect evidence-backed inventory and findings, compare snapshots, or preview proposed changes through Agent Immunity MCP tools. Use when a user asks about discovered agents, skills, models, tools, MCP servers, dependencies, compatibility, permission declarations, snapshot drift, or pre-installation change risk.
---

# Agent Immunity

Use the read-only Agent Immunity MCP tools. Do not reproduce audit rules in the Skill.

1. Use `immunity_inventory` for the current authorized inventory.
2. Use `immunity_get_component` for one component and its evidence.
3. Use `immunity_get_graph` for dependency or capability relationships.
4. Use `immunity_findings` for findings with certainty and evidence references.
5. Use `immunity_compare_snapshots` for historical drift.
6. Use `immunity_preview_change` before a proposed installation or configuration change.

Distinguish declared properties, observed facts, heuristics, unknowns, skipped checks, and failures. Never describe a static preview as proof that a change is safe. Do not expose private paths or secrets. If the MCP connection is unavailable, explain that the local core and cloud ChatGPT connectivity have separate acceptance requirements.
