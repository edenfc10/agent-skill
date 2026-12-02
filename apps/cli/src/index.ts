#!/usr/bin/env node
import { previewChange, safeExport, scan } from "@agent-immunity/core";

const [, , command, ...args] = process.argv;
const json = args.includes("--json");
const paths = args.filter((value) => value !== "--json");

function usage(): never {
  console.error(
    "Usage: immunity <scan ROOT | preview BASELINE_ROOT PROPOSED_ROOT> [--json]"
  );
  process.exit(2);
}

function readableScan(result: Awaited<ReturnType<typeof scan>>): void {
  console.log(`Snapshot: ${result.id}`);
  console.log(`Status: ${result.scanRun.status}`);
  console.log(`Components: ${String(result.components.length)}`);
  console.log(`Findings: ${String(result.findings.length)}`);
  for (const finding of result.findings) {
    console.log(
      `- [${finding.severity}/${finding.certainty}] ${finding.ruleId}: ${finding.title}`
    );
  }
}

async function main(): Promise<void> {
  if (command === "scan" && paths.length === 1) {
    const result = await scan(paths[0] ?? usage());
    if (json) console.log(JSON.stringify(safeExport(result), null, 2));
    else readableScan(result);
    return;
  }
  if (command === "preview" && paths.length === 2) {
    const [baselinePath, proposedPath] = paths;
    if (!baselinePath || !proposedPath) usage();
    const baseline = await scan(baselinePath, "2026-01-01T00:00:00.000Z");
    const proposed = await scan(proposedPath, "2026-01-01T00:00:01.000Z");
    const result = previewChange(baseline, proposed);
    if (json) console.log(JSON.stringify(safeExport(result), null, 2));
    else {
      console.log(`Added: ${String(result.addedComponentIds.length)}`);
      console.log(`Removed: ${String(result.removedComponentIds.length)}`);
      console.log(`Modified: ${String(result.modifiedComponentIds.length)}`);
      console.log(`New findings: ${String(result.newFindings.length)}`);
      for (const finding of result.newFindings) {
        console.log(
          `- [${finding.severity}/${finding.certainty}] ${finding.ruleId}: ${finding.title}`
        );
      }
    }
    return;
  }
  usage();
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown failure";
  console.error(`immunity: ${message}`);
  process.exitCode = 1;
});
