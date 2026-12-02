import { z } from "zod";

export const SCHEMA_VERSION = "1.0.0" as const;

export const EvidenceSchema = z.object({
  id: z.string().min(1),
  schemaVersion: z.literal(SCHEMA_VERSION),
  kind: z.enum(["file-content", "declaration", "collection-error"]),
  source: z.string().min(1),
  digest: z
    .string()
    .regex(/^sha256:[a-f0-9]{64}$/)
    .optional(),
  excerpt: z.string().max(500).optional(),
  collectedAt: z.iso.datetime(),
  status: z.enum(["observed", "declared", "unknown", "failed"])
});

export const PermissionSchema = z.enum(["read", "write", "network", "execute"]);

export const ComponentSchema = z.object({
  id: z.string().min(1),
  schemaVersion: z.literal(SCHEMA_VERSION),
  type: z.enum(["skill", "agent", "model", "mcp-server", "tool", "repository"]),
  name: z.string().min(1),
  relativePath: z.string().min(1),
  contentDigest: z.string().regex(/^sha256:[a-f0-9]{64}$/),
  description: z.string().optional(),
  declaredPermissions: z.array(PermissionSchema),
  permissionVerification: z.enum(["declared", "unknown"]),
  dependencies: z.array(z.string()),
  evidenceIds: z.array(z.string()).min(1)
});

export const RelationshipSchema = z.object({
  id: z.string().min(1),
  schemaVersion: z.literal(SCHEMA_VERSION),
  fromComponentId: z.string(),
  toReference: z.string(),
  type: z.enum(["depends-on", "duplicates", "same-name"]),
  status: z.enum(["resolved", "broken", "heuristic"]),
  evidenceIds: z.array(z.string())
});

export const FindingSchema = z.object({
  id: z.string().min(1),
  schemaVersion: z.literal(SCHEMA_VERSION),
  ruleId: z.string().min(1),
  severity: z.enum(["info", "warning", "error"]),
  certainty: z.enum(["verified", "heuristic", "unknown"]),
  title: z.string().min(1),
  componentIds: z.array(z.string()),
  evidenceIds: z.array(z.string()),
  remediation: z.string().optional()
});

export const ScanRunSchema = z.object({
  id: z.string(),
  schemaVersion: z.literal(SCHEMA_VERSION),
  startedAt: z.iso.datetime(),
  completedAt: z.iso.datetime(),
  status: z.enum(["complete", "partial", "failed"]),
  authorizedRootLabel: z.string(),
  policy: z
    .object({
      id: z.string(),
      allowedPermissions: z.array(PermissionSchema),
      evidenceId: z.string()
    })
    .optional(),
  skipped: z.array(z.object({ relativePath: z.string(), reason: z.string() }))
});

export const SnapshotSchema = z.object({
  id: z.string(),
  schemaVersion: z.literal(SCHEMA_VERSION),
  createdAt: z.iso.datetime(),
  scanRun: ScanRunSchema,
  components: z.array(ComponentSchema),
  relationships: z.array(RelationshipSchema),
  evidence: z.array(EvidenceSchema),
  findings: z.array(FindingSchema)
});

export const ChangePreviewSchema = z.object({
  schemaVersion: z.literal(SCHEMA_VERSION),
  baselineSnapshotId: z.string(),
  proposedSnapshotId: z.string(),
  addedComponentIds: z.array(z.string()),
  removedComponentIds: z.array(z.string()),
  modifiedComponentIds: z.array(z.string()),
  unchangedComponentIds: z.array(z.string()),
  changedRelationships: z.array(RelationshipSchema),
  newFindings: z.array(FindingSchema),
  resolvedFindings: z.array(FindingSchema),
  unchangedFindingIds: z.array(z.string()),
  unknowns: z.array(z.string()),
  limitations: z.array(z.string())
});

export type Component = z.infer<typeof ComponentSchema>;
export type Evidence = z.infer<typeof EvidenceSchema>;
export type Finding = z.infer<typeof FindingSchema>;
export type Relationship = z.infer<typeof RelationshipSchema>;
export type Snapshot = z.infer<typeof SnapshotSchema>;
export type ChangePreview = z.infer<typeof ChangePreviewSchema>;
