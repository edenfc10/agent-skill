import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { previewChange, scan } from "@agent-immunity/core";

const fixture = (name: "baseline" | "proposed"): string =>
  resolve("tests/fixtures/environment", name);

describe("verified vertical slice", () => {
  it("discovers evidence and separates verified, heuristic, and unknown findings", async () => {
    const snapshot = await scan(
      fixture("baseline"),
      "2026-01-01T00:00:00.000Z"
    );
    const rules = new Set(snapshot.findings.map((finding) => finding.ruleId));

    expect(snapshot.scanRun.status).toBe("partial");
    expect(snapshot.components).toHaveLength(6);
    expect(rules).toEqual(
      new Set([
        "AI001_EXACT_DUPLICATE",
        "AI002_SAME_NAME_DIFFERENT_CONTENT",
        "AI003_MISSING_DEPENDENCY",
        "AI004_UNVERIFIED_PERMISSIONS",
        "AI005_INVALID_CONFIGURATION"
      ])
    );
    expect(
      snapshot.findings.find(
        (finding) => finding.ruleId === "AI004_UNVERIFIED_PERMISSIONS"
      )?.certainty
    ).toBe("unknown");
    expect(
      snapshot.findings.find(
        (finding) => finding.ruleId === "AI002_SAME_NAME_DIFFERENT_CONTENT"
      )?.title
    ).not.toContain("runtime conflict");
  });

  it("previews an incompatible proposed component without modifying either source", async () => {
    const baseline = await scan(
      fixture("baseline"),
      "2026-01-01T00:00:00.000Z"
    );
    const proposed = await scan(
      fixture("proposed"),
      "2026-01-01T00:00:01.000Z"
    );
    const preview = previewChange(baseline, proposed);

    expect(preview.addedComponentIds).toHaveLength(1);
    expect(preview.removedComponentIds).toHaveLength(0);
    expect(preview.modifiedComponentIds).toHaveLength(0);
    expect(preview.unchangedComponentIds).toHaveLength(6);
    expect(
      preview.newFindings.some(
        (finding) => finding.ruleId === "AI006_READ_ONLY_POLICY_CONFLICT"
      )
    ).toBe(true);
    expect(preview.unknowns.length).toBeGreaterThan(0);
    expect(preview.limitations).toContain(
      "Static analysis does not establish effective runtime behavior."
    );
  });
});
