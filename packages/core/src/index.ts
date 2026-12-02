import { createHash } from "node:crypto";
import { discoverSkills } from "@agent-immunity/adapters";
import {
  ChangePreviewSchema,
  SCHEMA_VERSION,
  SnapshotSchema,
  type ChangePreview,
  type Finding,
  type Snapshot
} from "@agent-immunity/contracts";
import { evaluatePolicy, evaluateRules } from "@agent-immunity/rules";

const hash = (value: string): string =>
  createHash("sha256").update(value).digest("hex").slice(0, 24);

export async function scan(
  root: string,
  now = new Date().toISOString()
): Promise<Snapshot> {
  const discovered = await discoverSkills(root, now);
  const evaluated = evaluateRules(discovered.components, discovered.evidence);
  const scanRun = {
    id: `scan:${hash(`${now}:${root}`)}`,
    schemaVersion: SCHEMA_VERSION,
    startedAt: now,
    completedAt: now,
    status: discovered.partial ? ("partial" as const) : ("complete" as const),
    authorizedRootLabel: "approved-root",
    ...(discovered.policy ? { policy: discovered.policy } : {}),
    skipped: discovered.skipped
  };
  const snapshotBody = {
    schemaVersion: SCHEMA_VERSION,
    createdAt: now,
    scanRun,
    components: discovered.components,
    relationships: evaluated.relationships,
    evidence: discovered.evidence,
    findings: evaluated.findings
  };
  return SnapshotSchema.parse({
    id: `snapshot:${hash(JSON.stringify(snapshotBody))}`,
    ...snapshotBody
  });
}

const findingIdentity = (finding: Finding): string =>
  `${finding.ruleId}:${[...finding.componentIds].sort().join(",")}`;

export function previewChange(
  baseline: Snapshot,
  proposed: Snapshot
): ChangePreview {
  const baselineByPath = new Map(
    baseline.components.map((component) => [component.relativePath, component])
  );
  const proposedByPath = new Map(
    proposed.components.map((component) => [component.relativePath, component])
  );
  const added = proposed.components.filter(
    (component) => !baselineByPath.has(component.relativePath)
  );
  const removed = baseline.components.filter(
    (component) => !proposedByPath.has(component.relativePath)
  );
  const modified = proposed.components.filter((component) => {
    const previous = baselineByPath.get(component.relativePath);
    return (
      previous !== undefined &&
      previous.contentDigest !== component.contentDigest
    );
  });
  const unchanged = proposed.components.filter((component) => {
    const previous = baselineByPath.get(component.relativePath);
    return (
      previous !== undefined &&
      previous.contentDigest === component.contentDigest
    );
  });

  const policyFindings = proposed.scanRun.policy
    ? evaluatePolicy(
        added,
        proposed.scanRun.policy.allowedPermissions,
        proposed.scanRun.policy.evidenceId
      )
    : [];
  const proposedFindings = [...proposed.findings, ...policyFindings];
  const baselineFindingMap = new Map(
    baseline.findings.map((finding) => [findingIdentity(finding), finding])
  );
  const proposedFindingMap = new Map(
    proposedFindings.map((finding) => [findingIdentity(finding), finding])
  );
  const baselineRelationshipIds = new Set(
    baseline.relationships.map((relationship) => relationship.id)
  );

  return ChangePreviewSchema.parse({
    schemaVersion: SCHEMA_VERSION,
    baselineSnapshotId: baseline.id,
    proposedSnapshotId: proposed.id,
    addedComponentIds: added.map((component) => component.id),
    removedComponentIds: removed.map((component) => component.id),
    modifiedComponentIds: modified.map((component) => component.id),
    unchangedComponentIds: unchanged.map((component) => component.id),
    changedRelationships: proposed.relationships.filter(
      (relationship) => !baselineRelationshipIds.has(relationship.id)
    ),
    newFindings: proposedFindings.filter(
      (finding) => !baselineFindingMap.has(findingIdentity(finding))
    ),
    resolvedFindings: baseline.findings.filter(
      (finding) => !proposedFindingMap.has(findingIdentity(finding))
    ),
    unchangedFindingIds: proposedFindings
      .filter((finding) => baselineFindingMap.has(findingIdentity(finding)))
      .map((finding) => finding.id),
    unknowns: proposedFindings
      .filter((finding) => finding.certainty === "unknown")
      .map((finding) => finding.title),
    limitations: [
      "Static analysis does not establish effective runtime behavior.",
      "Declared permissions are claims unless runtime evidence is collected.",
      "Textual similarity and naming collisions do not prove an operational conflict."
    ]
  });
}

export function safeExport<T>(value: T): T {
  const redacted = JSON.stringify(value, (key, item: unknown) => {
    if (/token|secret|password|credential|apiKey/i.test(key))
      return "[REDACTED]";
    if (typeof item === "string" && item.startsWith("/")) return "[LOCAL_PATH]";
    return item;
  });
  return JSON.parse(redacted) as T;
}
