# Data Model

## Aggregate flow

`ScanRun` collects `Evidence`, normalizes `Component` and `Relationship` records, evaluates `Finding` records, and seals an immutable `Snapshot`. `ChangePreview` compares two snapshots.

## Identity

- Component identity: component kind plus hash of normalized source-relative path for the same authorized-root namespace.
- Evidence identity: content-addressed digest plus collection source.
- Snapshot identity: digest of canonical snapshot content.
- Finding identity: rule plus stable affected component identities.

Source-relative identity avoids publishing absolute paths. Moving a component is currently represented as remove plus add; content-based rename detection may be added as an explicit heuristic.

## Observation versus declaration

`Evidence.status` identifies observed file bytes, declarations, unknown state, and collection failures. Declared permissions do not become effective permissions without runtime evidence.

## Planned SQLite tables

`schema_migrations`, `scan_runs`, `snapshots`, `components`, `snapshot_components`, `relationships`, `evidence`, `findings`, `finding_evidence`, and `change_previews`.

Foreign keys remain enabled. Serialized JSON is reserved for bounded extension data; primary query fields remain normalized.
