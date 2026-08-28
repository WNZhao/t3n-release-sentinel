import { CONTRACT_VERSION } from "./config.js";

export const contractDescriptor = {
  name: "Release Sentinel",
  version: CONTRACT_VERSION,
  summary:
    "Evaluate CI/CD evidence against a tenant-private release policy inside a T3N TEE.",
  tags: ["devops", "release", "security", "policy", "audit"],
  functions: [
    {
      name: "evaluate-release",
      summary:
        "Return a release decision and reason codes without revealing policy thresholds.",
      mutates: false,
      auth: {},
      params_schema: {
        type: "object",
        additionalProperties: false,
        required: [
          "service",
          "environment",
          "commit_sha",
          "branch",
          "tests_passed",
          "coverage_pct",
          "critical_vulnerabilities",
          "high_vulnerabilities",
          "approvals",
          "rollback_plan_present",
        ],
        properties: {
          service: { type: "string" },
          environment: { type: "string" },
          commit_sha: { type: "string" },
          branch: { type: "string" },
          tests_passed: { type: "boolean" },
          coverage_pct: { type: "integer", minimum: 0, maximum: 100 },
          critical_vulnerabilities: { type: "integer", minimum: 0 },
          high_vulnerabilities: { type: "integer", minimum: 0 },
          approvals: { type: "integer", minimum: 0 },
          rollback_plan_present: { type: "boolean" },
          change_ticket: { type: ["string", "null"] },
        },
      },
      returns: {
        type: "object",
        required: ["approved", "policy_revision", "reasons"],
        properties: {
          approved: { type: "boolean" },
          policy_revision: { type: "string" },
          reasons: { type: "array", items: { type: "string" } },
        },
      },
      errors: [],
      examples: [],
    },
  ],
};
