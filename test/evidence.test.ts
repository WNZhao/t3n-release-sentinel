import { describe, expect, it } from "vitest";
import { releaseEvidenceSchema } from "../src/evidence.js";

const valid = {
  service: "checkout-api",
  environment: "production",
  commit_sha: "1234567",
  branch: "main",
  tests_passed: true,
  coverage_pct: 90,
  critical_vulnerabilities: 0,
  high_vulnerabilities: 0,
  approvals: 2,
  rollback_plan_present: true,
  change_ticket: "CHG-1",
};

describe("release evidence", () => {
  it("accepts a complete release envelope", () => {
    expect(releaseEvidenceSchema.parse(valid)).toMatchObject({
      change_ticket: "CHG-1",
    });
  });

  it("rejects impossible coverage", () => {
    expect(() =>
      releaseEvidenceSchema.parse({ ...valid, coverage_pct: 101 }),
    ).toThrow();
  });
});
