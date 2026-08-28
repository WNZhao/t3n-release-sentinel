import { z } from "zod";

export const releaseEvidenceSchema = z.object({
  service: z.string().min(1),
  environment: z.string().min(1),
  commit_sha: z.string().min(7),
  branch: z.string().min(1),
  tests_passed: z.boolean(),
  coverage_pct: z.number().int().min(0).max(100),
  critical_vulnerabilities: z.number().int().nonnegative(),
  high_vulnerabilities: z.number().int().nonnegative(),
  approvals: z.number().int().nonnegative(),
  rollback_plan_present: z.boolean(),
  change_ticket: z.string().nullable().transform((value) => value ?? undefined),
});

export const releaseDecisionSchema = z.object({
  approved: z.boolean(),
  policy_revision: z.string(),
  service: z.string(),
  environment: z.string(),
  commit_sha: z.string(),
  reasons: z.array(z.string()),
});
