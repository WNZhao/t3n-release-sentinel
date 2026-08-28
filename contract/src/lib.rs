//! Release Sentinel: privacy-preserving enterprise release gates on T3N.
#![warn(clippy::style, missing_debug_implementations)]
#![cfg_attr(not(target_arch = "wasm32"), allow(dead_code))]

extern crate alloc;

mod domain;

pub const CONTRACT_VERSION: &str = "0.1.4";

wit_bindgen::generate!({
    world: "release-sentinel",
    path: "wit",
    additional_derives: [serde::Deserialize, serde::Serialize],
    generate_all,
});

struct Component;

#[cfg(target_arch = "wasm32")]
impl exports::z::release_sentinel::contracts::Guest for Component {
    fn evaluate_release(
        req: exports::z::release_sentinel::contracts::GenericInput,
    ) -> Result<alloc::vec::Vec<u8>, alloc::string::String> {
        let input = req.input.ok_or("evaluate-release: missing input")?;
        evaluate_release(&input)
    }
}

#[cfg(target_arch = "wasm32")]
export!(Component);

fn evaluate_release(input: &[u8]) -> Result<alloc::vec::Vec<u8>, alloc::string::String> {
    let evidence: domain::ReleaseEvidence = serde_json::from_slice(input)
        .map_err(|error| alloc::format!("evaluate-release: invalid evidence: {error}"))?;

    #[cfg(not(target_arch = "wasm32"))]
    return {
        let _ = evidence;
        Err("evaluate-release is only executable on wasm32".into())
    };

    #[cfg(target_arch = "wasm32")]
    {
        let decision = domain::evaluate(read_policy()?, evidence);
        let status = if decision.approved { "approved" } else { "blocked" };
        let _ = host::interfaces::logging::info(&alloc::format!(
            "release decision={status} reason_count={}",
            decision.reasons.len()
        ));
        serde_json::to_vec(&decision).map_err(|error| error.to_string())
    }
}

#[cfg(target_arch = "wasm32")]
fn read_policy() -> Result<domain::ReleasePolicy, alloc::string::String> {
    use host::{interfaces::kv_store, tenant::tenant_context};

    let tenant_id = hex::encode(tenant_context::tenant_did());
    let map_name = alloc::format!("z:{tenant_id}:release-policy");
    let raw = kv_store::get(&map_name, b"active")
        .map_err(|error| alloc::format!("policy read failed: {error}"))?
        .ok_or("active release policy is not configured")?;
    serde_json::from_slice(&raw).map_err(|error| alloc::format!("invalid release policy: {error}"))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn version_is_semver() {
        let parts: alloc::vec::Vec<_> = CONTRACT_VERSION.split('.').collect();
        assert_eq!(parts.len(), 3);
        assert!(parts.iter().all(|part| part.parse::<u32>().is_ok()));
    }

    #[test]
    fn rejects_invalid_evidence_before_host_access() {
        let error = evaluate_release(b"not-json").unwrap_err();
        assert!(error.contains("invalid evidence"));
    }
}
