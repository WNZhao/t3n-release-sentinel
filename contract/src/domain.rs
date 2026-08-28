use alloc::{string::String, vec::Vec};

#[derive(Debug, serde::Deserialize)]
pub struct ReleaseEvidence {
    pub service: String,
    pub environment: String,
    pub commit_sha: String,
    pub branch: String,
    pub tests_passed: bool,
    pub coverage_pct: u32,
    pub critical_vulnerabilities: u32,
    pub high_vulnerabilities: u32,
    pub approvals: u32,
    pub rollback_plan_present: bool,
    pub change_ticket: Option<String>,
}

#[derive(Debug, serde::Deserialize)]
pub struct ReleasePolicy {
    pub revision: String,
    pub protected_environments: Vec<String>,
    pub allowed_branches: Vec<String>,
    pub require_tests: bool,
    pub minimum_coverage_pct: u32,
    pub maximum_critical_vulnerabilities: u32,
    pub maximum_high_vulnerabilities: u32,
    pub minimum_approvals: u32,
    pub require_rollback_plan: bool,
    pub require_change_ticket: bool,
}

#[derive(Debug, PartialEq, serde::Serialize)]
pub struct ReleaseDecision {
    pub approved: bool,
    pub policy_revision: String,
    pub service: String,
    pub environment: String,
    pub commit_sha: String,
    pub reasons: Vec<String>,
}

pub fn evaluate(policy: ReleasePolicy, evidence: ReleaseEvidence) -> ReleaseDecision {
    let protected = policy
        .protected_environments
        .iter()
        .any(|environment| environment == &evidence.environment);
    let mut reasons = Vec::new();

    if !protected {
        reasons.push("environment_not_governed".into());
    } else {
        if !policy
            .allowed_branches
            .iter()
            .any(|branch| branch == &evidence.branch)
        {
            reasons.push("branch_not_allowed".into());
        }
        if policy.require_tests && !evidence.tests_passed {
            reasons.push("tests_failed".into());
        }
        if evidence.coverage_pct < policy.minimum_coverage_pct {
            reasons.push("coverage_below_policy".into());
        }
        if evidence.critical_vulnerabilities > policy.maximum_critical_vulnerabilities {
            reasons.push("critical_vulnerability_limit_exceeded".into());
        }
        if evidence.high_vulnerabilities > policy.maximum_high_vulnerabilities {
            reasons.push("high_vulnerability_limit_exceeded".into());
        }
        if evidence.approvals < policy.minimum_approvals {
            reasons.push("insufficient_approvals".into());
        }
        if policy.require_rollback_plan && !evidence.rollback_plan_present {
            reasons.push("rollback_plan_missing".into());
        }
        if policy.require_change_ticket
            && evidence
                .change_ticket
                .as_ref()
                .is_none_or(|ticket| ticket.trim().is_empty())
        {
            reasons.push("change_ticket_missing".into());
        }
    }

    if reasons.is_empty() {
        reasons.push("all_policy_checks_passed".into());
    }

    ReleaseDecision {
        approved: !protected || reasons == ["all_policy_checks_passed"],
        policy_revision: policy.revision,
        service: evidence.service,
        environment: evidence.environment,
        commit_sha: normalize_sha(&evidence.commit_sha),
        reasons,
    }
}

fn normalize_sha(value: &str) -> String {
    let trimmed = value.trim();
    if trimmed.len() <= 12 {
        trimmed.into()
    } else {
        trimmed[..12].into()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn policy() -> ReleasePolicy {
        ReleasePolicy {
            revision: "2026-08-28.1".into(),
            protected_environments: vec!["production".into()],
            allowed_branches: vec!["main".into()],
            require_tests: true,
            minimum_coverage_pct: 85,
            maximum_critical_vulnerabilities: 0,
            maximum_high_vulnerabilities: 1,
            minimum_approvals: 2,
            require_rollback_plan: true,
            require_change_ticket: true,
        }
    }

    fn evidence() -> ReleaseEvidence {
        ReleaseEvidence {
            service: "checkout-api".into(),
            environment: "production".into(),
            commit_sha: "0123456789abcdef".into(),
            branch: "main".into(),
            tests_passed: true,
            coverage_pct: 91,
            critical_vulnerabilities: 0,
            high_vulnerabilities: 0,
            approvals: 2,
            rollback_plan_present: true,
            change_ticket: Some("CHG-1042".into()),
        }
    }

    #[test]
    fn approves_compliant_production_release() {
        let result = evaluate(policy(), evidence());
        assert!(result.approved);
        assert_eq!(result.reasons, ["all_policy_checks_passed"]);
        assert_eq!(result.commit_sha, "0123456789ab");
    }

    #[test]
    fn reports_every_failed_gate_without_leaking_thresholds() {
        let mut input = evidence();
        input.branch = "feature/risky".into();
        input.tests_passed = false;
        input.coverage_pct = 20;
        input.critical_vulnerabilities = 3;
        input.high_vulnerabilities = 8;
        input.approvals = 0;
        input.rollback_plan_present = false;
        input.change_ticket = None;

        let result = evaluate(policy(), input);
        assert!(!result.approved);
        assert_eq!(result.reasons.len(), 8);
        assert!(!serde_json::to_string(&result).unwrap().contains("85"));
    }

    #[test]
    fn allows_non_governed_environment_but_marks_it() {
        let mut input = evidence();
        input.environment = "preview".into();
        let result = evaluate(policy(), input);
        assert!(result.approved);
        assert_eq!(result.reasons, ["environment_not_governed"]);
    }
}
