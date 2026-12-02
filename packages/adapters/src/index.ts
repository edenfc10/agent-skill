import { createHash } from "node:crypto";
import { lstat, readFile, readdir, realpath } from "node:fs/promises";
import { isAbsolute, relative, resolve, sep } from "node:path";
import { parse as parseYaml } from "yaml";
import {
  SCHEMA_VERSION,
  type Component,
  type Evidence
} from "@agent-immunity/contracts";

const MAX_FILE_BYTES = 256 * 1024;
const parseYamlUnknown = parseYaml as (source: string) => unknown;

export interface DiscoveryResult {
  components: Component[];
  evidence: Evidence[];
  skipped: Array<{ relativePath: string; reason: string }>;
  policy?: {
    id: string;
    allowedPermissions: Component["declaredPermissions"];
    evidenceId: string;
  };
  partial: boolean;
}

const digest = (value: string): string =>
  `sha256:${createHash("sha256").update(value).digest("hex")}`;

const stableId = (kind: string, path: string): string =>
  `${kind}:${createHash("sha256").update(path).digest("hex").slice(0, 20)}`;

function safeRelative(root: string, target: string): string {
  const rel = relative(root, target);
  if (
    rel === "" ||
    (!rel.startsWith(`..${sep}`) && rel !== ".." && !isAbsolute(rel))
  ) {
    return rel || ".";
  }
  throw new Error(`UNAUTHORIZED_PATH: ${target}`);
}

async function readBounded(path: string): Promise<string> {
  const stats = await lstat(path);
  if (!stats.isFile()) throw new Error("NOT_A_REGULAR_FILE");
  if (stats.size > MAX_FILE_BYTES)
    throw new Error(`FILE_TOO_LARGE:${String(stats.size)}`);
  return readFile(path, "utf8");
}

function parseFrontmatter(content: string): {
  name: string;
  description?: string;
} {
  const match = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(content);
  if (!match?.[1]) throw new Error("INVALID_OR_MISSING_FRONTMATTER");
  const parsed = parseYamlUnknown(match[1]);
  if (typeof parsed !== "object" || parsed === null || !("name" in parsed)) {
    throw new Error("MISSING_SKILL_NAME");
  }
  const name = parsed.name;
  const description = "description" in parsed ? parsed.description : undefined;
  if (typeof name !== "string" || name.trim() === "")
    throw new Error("INVALID_SKILL_NAME");
  return {
    name: name.trim(),
    ...(typeof description === "string"
      ? { description: description.trim() }
      : {})
  };
}

interface Sidecar {
  permissions?: unknown;
  dependencies?: unknown;
}

function parseSidecar(value: string): {
  permissions: Component["declaredPermissions"];
  dependencies: string[];
} {
  const raw = JSON.parse(value) as Sidecar;
  const allowed = new Set(["read", "write", "network", "execute"]);
  const permissions = Array.isArray(raw.permissions)
    ? raw.permissions.filter(
        (item): item is "read" | "write" | "network" | "execute" =>
          typeof item === "string" && allowed.has(item)
      )
    : [];
  const dependencies = Array.isArray(raw.dependencies)
    ? raw.dependencies.filter(
        (item): item is string => typeof item === "string"
      )
    : [];
  return { permissions, dependencies };
}

export async function discoverSkills(
  rootInput: string,
  collectedAt = new Date().toISOString()
): Promise<DiscoveryResult> {
  const root = await realpath(resolve(rootInput));
  const components: Component[] = [];
  const evidence: Evidence[] = [];
  const skipped: DiscoveryResult["skipped"] = [];
  let policy: DiscoveryResult["policy"];
  let partial = false;

  const policyPath = resolve(root, "immunity.policy.json");
  try {
    const policyContent = await readBounded(policyPath);
    const parsed = JSON.parse(policyContent) as {
      id?: unknown;
      allowedPermissions?: unknown;
    };
    if (
      typeof parsed.id !== "string" ||
      !Array.isArray(parsed.allowedPermissions)
    ) {
      throw new Error("INVALID_POLICY");
    }
    const allowed = new Set(["read", "write", "network", "execute"]);
    const allowedPermissions = parsed.allowedPermissions.filter(
      (item): item is "read" | "write" | "network" | "execute" =>
        typeof item === "string" && allowed.has(item)
    );
    const evidenceId = stableId("evidence", `policy:${digest(policyContent)}`);
    evidence.push({
      id: evidenceId,
      schemaVersion: SCHEMA_VERSION,
      kind: "declaration",
      source: safeRelative(root, policyPath),
      digest: digest(policyContent),
      collectedAt,
      status: "declared"
    });
    policy = { id: parsed.id, allowedPermissions, evidenceId };
  } catch (error) {
    const code =
      error instanceof Error ? error.message : "UNKNOWN_POLICY_ERROR";
    if (!code.includes("ENOENT")) {
      skipped.push({ relativePath: "immunity.policy.json", reason: code });
      partial = true;
    }
  }

  async function walk(directory: string): Promise<void> {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const target = resolve(directory, entry.name);
      const rel = safeRelative(root, target);
      if (entry.isSymbolicLink()) {
        skipped.push({ relativePath: rel, reason: "SYMLINK_NOT_FOLLOWED" });
        partial = true;
        continue;
      }
      if (entry.isDirectory()) {
        await walk(target);
        continue;
      }
      if (!entry.isFile() || entry.name !== "SKILL.md") continue;

      try {
        const content = await readBounded(target);
        const metadata = parseFrontmatter(content);
        const componentId = stableId("skill", rel);
        const contentEvidenceId = stableId(
          "evidence",
          `${rel}:${digest(content)}`
        );
        evidence.push({
          id: contentEvidenceId,
          schemaVersion: SCHEMA_VERSION,
          kind: "file-content",
          source: rel,
          digest: digest(content),
          collectedAt,
          status: "observed"
        });

        let permissions: Component["declaredPermissions"] = [];
        let dependencies: string[] = [];
        let permissionVerification: Component["permissionVerification"] =
          "unknown";
        const componentEvidenceIds = [contentEvidenceId];
        const sidecarPath = resolve(directory, "immunity.component.json");
        try {
          safeRelative(root, sidecarPath);
          const sidecarStats = await lstat(sidecarPath);
          if (sidecarStats.isSymbolicLink())
            throw new Error("SYMLINK_NOT_FOLLOWED");
          const sidecarContent = await readBounded(sidecarPath);
          const declaration = parseSidecar(sidecarContent);
          permissions = declaration.permissions;
          dependencies = declaration.dependencies;
          permissionVerification = "declared";
          const declarationEvidenceId = stableId(
            "evidence",
            `${rel}:declaration:${digest(sidecarContent)}`
          );
          evidence.push({
            id: declarationEvidenceId,
            schemaVersion: SCHEMA_VERSION,
            kind: "declaration",
            source: safeRelative(root, sidecarPath),
            digest: digest(sidecarContent),
            collectedAt,
            status: "declared"
          });
          componentEvidenceIds.push(declarationEvidenceId);
        } catch (error) {
          const code =
            error instanceof Error ? error.message : "UNKNOWN_SIDECAR_ERROR";
          if (!code.includes("ENOENT")) {
            const errorEvidenceId = stableId(
              "evidence",
              `${rel}:sidecar-error`
            );
            evidence.push({
              id: errorEvidenceId,
              schemaVersion: SCHEMA_VERSION,
              kind: "collection-error",
              source: safeRelative(root, sidecarPath),
              excerpt: code.slice(0, 500),
              collectedAt,
              status: "failed"
            });
            skipped.push({
              relativePath: safeRelative(root, sidecarPath),
              reason: code
            });
            partial = true;
          }
        }

        components.push({
          id: componentId,
          schemaVersion: SCHEMA_VERSION,
          type: "skill",
          name: metadata.name,
          relativePath: rel,
          contentDigest: digest(content),
          ...(metadata.description
            ? { description: metadata.description }
            : {}),
          declaredPermissions: permissions,
          permissionVerification,
          dependencies,
          evidenceIds: componentEvidenceIds
        });
      } catch (error) {
        const reason =
          error instanceof Error ? error.message : "UNKNOWN_DISCOVERY_ERROR";
        skipped.push({ relativePath: rel, reason });
        partial = true;
      }
    }
  }

  await walk(root);
  components.sort((a, b) => a.relativePath.localeCompare(b.relativePath));
  evidence.sort((a, b) => a.id.localeCompare(b.id));
  return {
    components,
    evidence,
    skipped,
    ...(policy ? { policy } : {}),
    partial
  };
}
