# Plugin and ChatGPT Integration

## Portable package

The canonical package layout follows the Agent Plugins portable format:

```text
plugins/agent-immunity/
├── plugin.json
├── mcp.json                 # P3, only after the server artifact exists
└── skills/
    └── agent-immunity/
        └── SKILL.md
```

The Skill teaches evidence interpretation and tool selection. The MCP server owns live data access; the core engine owns all audit logic.

## Local path

P3 packages a read-only stdio MCP server. The portable `mcp.json` entry will use `type: "stdio"`, a single executable token, and `${PLUGIN_ROOT}` arguments. The package must contain the built server and dependencies. No shell command string is allowed.

## ChatGPT path

Cloud-hosted ChatGPT cannot be assumed to reach a localhost-only server. A ChatGPT demonstration therefore has a separate acceptance decision:

1. Desktop-only/local plugin path, where the approved client launches stdio locally; or
2. Stable Streamable HTTP at a public HTTPS endpoint with authentication, authorization, host/origin controls, privacy review, and no implicit local data exposure; or
3. An approved private connectivity mechanism that satisfies the intended distribution path.

A temporary tunnel is not a production or public-submission architecture. No port, tunnel, or hosted endpoint is authorized by P0.
