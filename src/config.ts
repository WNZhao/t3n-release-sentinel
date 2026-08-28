import { z } from "zod";

export const CONTRACT_TAIL = "release-sentinel";
export const CONTRACT_VERSION = "0.1.4";
export const POLICY_MAP_TAIL = "release-policy";

const environmentSchema = z.object({
  T3N_API_KEY: z.string().min(40, "T3N_API_KEY is missing or too short"),
});

export function loadEnvironment() {
  return environmentSchema.parse(process.env);
}

export const releasePolicy = {
  revision: "2026-08-28.1",
  protected_environments: ["production"],
  allowed_branches: ["main"],
  require_tests: true,
  minimum_coverage_pct: 85,
  maximum_critical_vulnerabilities: 0,
  maximum_high_vulnerabilities: 1,
  minimum_approvals: 2,
  require_rollback_plan: true,
  require_change_ticket: true,
} as const;
