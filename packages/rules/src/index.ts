import { createHash } from "node:crypto";
import {
  SCHEMA_VERSION,
  type Component,
  type Evidence,
  type Finding,
  type Relationship
} from "@agent-immunity/contracts";

const id = (prefix: string, value: string): string =>
  `${prefix}:${createHash("sha256").update(value).digest("hex").slice(0, 20)}`;

export interface RuleResult {
  findings: Finding[];
  relationships: Relationship[];
}

export function evaluateRules(
  components: Component[],
  evidence: Evidence[]
): RuleResult {
  const findings: Finding[] = [];
  const relationships: Relationship[] = [];
  const componentNames = new Set(components.map((component) => component.name));

  for (let leftIndex = 0; leftIndex < components.length; leftIndex += 1) {
    const left = components[leftIndex];
    if (!left) continue;
    for (
      let rightIndex = leftIndex + 1;
      rightIndex < components.length;
      rightIndex += 1
    ) {
      const right = components[rightIndex];
      if (!right) continue;
      const pair = [left.id, right.id].sort().join("|");
      if (left.contentDigest === right.contentDigest) {
        const evidenceIds = [
          ...new Set([...left.evidenceIds, ...right.evidenceIds])
        ];
        relationships.push({
          id: id("relationship", `duplicate:${pair}`),
          schemaVersion: SCHEMA_VERSION,
          fromComponentId: left.id,
          toReference: right.id,
          type: "duplicates",
          status: "resolved",
          evidenceIds
        });
        findings.push({
          id: id("finding", `exact-duplicate:${pair}`),
          schemaVersion: SCHEMA_VERSION,
          ruleId: "AI001_EXACT_DUPLICATE",
          severity: "warning",
          certainty: "verified",
          title: "Exact content duplicate",
          componentIds: [left.id, right.id],
          evidenceIds,
          remediation:
            "Keep one canonical component or document why both copies are required."
        });
      } else if (left.name === right.name) {
        const evidenceIds = [
          ...new Set([...left.evidenceIds, ...right.evidenceIds])
        ];
        relationships.push({
          id: id("relationship", `same-name:${pair}`),
          schemaVersion: SCHEMA_VERSION,
          fromComponentId: left.id,
          toReference: right.id,
          type: "same-name",
          status: "heuristic",
          evidenceIds
        });
        findings.push({
          id: id("finding", `same-name:${pair}`),
          schemaVersion: SCHEMA_VERSION,
          ruleId: "AI002_SAME_NAME_DIFFERENT_CONTENT",
          severity: "warning",
          certainty: "verified",
          title: "Same declared name with different content",
          componentIds: [left.id, right.id],
          evidenceIds,
          remediation:
            "Review resolution precedence; this does not prove an operational conflict."
        });
      }
    }

    for (const dependency of left.dependencies) {
      const resolved = componentNames.has(dependency);
      relationships.push({
        id: id("relationship", `dependency:${left.id}:${dependency}`),
        schemaVersion: SCHEMA_VERSION,
        fromComponentId: left.id,
        toReference: dependency,
        type: "depends-on",
        status: resolved ? "resolved" : "broken",
        evidenceIds: left.evidenceIds
      });
      if (!resolved) {
        findings.push({
          id: id("finding", `missing-dependency:${left.id}:${dependency}`),
          schemaVersion: SCHEMA_VERSION,
          ruleId: "AI003_MISSING_DEPENDENCY",
          severity: "error",
          certainty: "verified",
          title: `Missing declared dependency: ${dependency}`,
          componentIds: [left.id],
          evidenceIds: left.evidenceIds,
          remediation: "Install the dependency or remove the stale declaration."
        });
      }
    }

    if (left.permissionVerification === "unknown") {
      findings.push({
        id: id("finding", `unknown-permissions:${left.id}`),
        schemaVersion: SCHEMA_VERSION,
        ruleId: "AI004_UNVERIFIED_PERMISSIONS",
        severity: "info",
        certainty: "unknown",
        title: "Effective permissions are unverified",
        componentIds: [left.id],
        evidenceIds: left.evidenceIds,
        remediation:
          "Collect runtime evidence in an explicitly authorized environment."
      });
    }
  }

  const failedEvidence = evidence.filter((item) => item.status === "failed");
  for (const item of failedEvidence) {
    findings.push({
      id: id("finding", `invalid-config:${item.id}`),
      schemaVersion: SCHEMA_VERSION,
      ruleId: "AI005_INVALID_CONFIGURATION",
      severity: "error",
      certainty: "verified",
      title: "Invalid component declaration",
      componentIds: [],
      evidenceIds: [item.id],
      remediation: "Correct the declaration and rescan."
    });
  }

  findings.sort((a, b) => a.id.localeCompare(b.id));
  relationships.sort((a, b) => a.id.localeCompare(b.id));
  return { findings, relationships };
}

export function evaluatePolicy(
  components: Component[],
  allowedPermissions: Component["declaredPermissions"],
  policyEvidenceId: string
): Finding[] {
  return components
    .filter((component) =>
      component.declaredPermissions.some(
        (permission) => !allowedPermissions.includes(permission)
      )
    )
    .map((component) => ({
      id: id("finding", `policy-write:${component.id}`),
      schemaVersion: SCHEMA_VERSION,
      ruleId: "AI006_READ_ONLY_POLICY_CONFLICT",
      severity: "error" as const,
      certainty: "verified" as const,
      title: "Declared capability conflicts with supplied policy",
      componentIds: [component.id],
      evidenceIds: [...component.evidenceIds, policyEvidenceId],
      remediation:
        "Reject the change or explicitly revise the policy after review."
    }));
}
