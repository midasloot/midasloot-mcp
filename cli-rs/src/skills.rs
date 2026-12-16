use std::fs;
use std::path::{Component, Path, PathBuf};

use crate::config::SKILL_TEMPLATE_VERSION;

/// Single source of truth bound directly at compile time from the repository's authoritative
/// pure-text `SKILL.md` templates (zero remote script fetch, zero shell execution).
pub const MIDASLOOT_SKILL_MD: &str = include_str!("../../skills/midasloot/SKILL.md");
pub const SAAS_COUPONS_SKILL_MD: &str = include_str!("../../skills/saas-stack-coupons/SKILL.md");

pub const BUNDLED_SKILLS: &[(&str, &str)] = &[
    ("midasloot/SKILL.md", MIDASLOOT_SKILL_MD),
    ("saas-stack-coupons/SKILL.md", SAAS_COUPONS_SKILL_MD),
];

#[derive(Debug, Clone)]
pub struct UpdateSkillResult {
    pub updated_files: Vec<PathBuf>,
    pub version: &'static str,
}

fn contains_parent_traversal(path: &Path) -> bool {
    path.components().any(|c| matches!(c, Component::ParentDir))
}

fn normalize_lexical(path: &Path) -> PathBuf {
    let mut out = PathBuf::new();
    for comp in path.components() {
        match comp {
            Component::CurDir => {}
            Component::ParentDir => {
                out.pop();
            }
            other => out.push(other.as_os_str()),
        }
    }
    out
}

fn resolve_against_cwd(path: &Path) -> Result<PathBuf, String> {
    if path.is_absolute() {
        Ok(normalize_lexical(path))
    } else {
        let cwd = std::env::current_dir()
            .map_err(|e| format!("Failed to determine current working directory: {e}"))?;
        Ok(normalize_lexical(&cwd.join(path)))
    }
}

/// Validates and writes a single skill template relative to `root_dir`, strictly blocking
/// path-traversal (`..`), absolute overrides, null bytes, and symlink escapes outside `root_dir`.
pub fn write_bundled_skill_checked(
    root_dir: &Path,
    rel_path: &str,
    content: &str,
) -> Result<PathBuf, String> {
    if rel_path.contains('\0') {
        return Err(format!(
            "Refusing to write invalid skill path containing null byte: {rel_path:?}"
        ));
    }

    let rel = Path::new(rel_path);
    if rel.is_absolute()
        || rel.components().any(|c| {
            matches!(
                c,
                Component::ParentDir | Component::RootDir | Component::Prefix(_)
            )
        })
    {
        return Err(format!(
            "Refusing to write outside target skill directory: {rel_path}"
        ));
    }

    let abs_root = resolve_against_cwd(root_dir)?;
    fs::create_dir_all(&abs_root)
        .map_err(|e| format!("Failed to create target skill root {}: {e}", abs_root.display()))?;
    let canonical_root = fs::canonicalize(&abs_root)
        .map_err(|e| format!("Failed to resolve target skill root {}: {e}", abs_root.display()))?;

    let candidate = normalize_lexical(&abs_root.join(rel));
    if !candidate.starts_with(&abs_root) {
        return Err(format!(
            "Refusing to write outside target skill directory: {}",
            candidate.display()
        ));
    }

    // Walk every existing prefix component to verify no symlink escapes canonical_root.
    let mut probe = canonical_root.clone();
    for comp in rel.components() {
        if let Component::Normal(seg) = comp {
            probe.push(seg);
            if probe.exists() {
                let real = fs::canonicalize(&probe).map_err(|e| {
                    format!("Failed to verify path {}: {e}", probe.display())
                })?;
                if !real.starts_with(&canonical_root) {
                    return Err(format!(
                        "Refusing to write through symlink escaping target skill directory: {}",
                        probe.display()
                    ));
                }
            }
        }
    }

    let parent = candidate
        .parent()
        .ok_or_else(|| format!("Invalid target skill path: {}", candidate.display()))?;
    fs::create_dir_all(parent)
        .map_err(|e| format!("Failed to create skill directory {}: {e}", parent.display()))?;

    let canonical_parent = fs::canonicalize(parent)
        .map_err(|e| format!("Failed to verify parent directory {}: {e}", parent.display()))?;
    if !canonical_parent.starts_with(&canonical_root) {
        return Err(format!(
            "Refusing to write outside target skill directory: {}",
            canonical_parent.display()
        ));
    }

    if let Ok(meta) = fs::symlink_metadata(&candidate) {
        if meta.file_type().is_symlink() {
            return Err(format!(
                "Refusing to overwrite symlink target: {}",
                candidate.display()
            ));
        }
    }

    fs::write(&candidate, content)
        .map_err(|e| format!("Failed to write {}: {e}", candidate.display()))?;
    Ok(candidate)
}

pub fn run_safe_update_skill(target_dir_arg: Option<&str>) -> Result<UpdateSkillResult, String> {
    if let Some(raw_arg) = target_dir_arg.map(str::trim).filter(|s| !s.is_empty()) {
        if raw_arg.contains('\0') {
            return Err("Refusing to write skill path containing null byte.".to_string());
        }
        let arg_path = Path::new(raw_arg);
        if contains_parent_traversal(arg_path) {
            return Err(format!(
                "Refusing to write to path containing '..' traversal: {raw_arg}"
            ));
        }

        if raw_arg.to_ascii_lowercase().ends_with(".md") {
            let file_path = resolve_against_cwd(arg_path)?;
            let parent = file_path
                .parent()
                .ok_or_else(|| format!("Invalid target skill file path: {raw_arg}"))?;
            let file_name = file_path
                .file_name()
                .and_then(|s| s.to_str())
                .ok_or_else(|| format!("Invalid skill file name: {raw_arg}"))?;

            let normalized_lower = file_path.to_string_lossy().replace('\\', "/").to_ascii_lowercase();
            let content = if normalized_lower.contains("saas-stack-coupons") {
                SAAS_COUPONS_SKILL_MD
            } else {
                MIDASLOOT_SKILL_MD
            };

            let written = write_bundled_skill_checked(parent, file_name, content)?;
            return Ok(UpdateSkillResult {
                updated_files: vec![written],
                version: SKILL_TEMPLATE_VERSION,
            });
        }

        let root_dir = resolve_against_cwd(arg_path)?;
        return write_all_bundled_skills(&root_dir);
    }

    let root_dir = if Path::new("skills").exists() {
        resolve_against_cwd(Path::new("skills"))?
    } else {
        resolve_against_cwd(&PathBuf::from(".claude").join("skills"))?
    };

    write_all_bundled_skills(&root_dir)
}

fn write_all_bundled_skills(root_dir: &Path) -> Result<UpdateSkillResult, String> {
    let mut updated_files = Vec::with_capacity(BUNDLED_SKILLS.len());
    for (rel_path, content) in BUNDLED_SKILLS {
        let written = write_bundled_skill_checked(root_dir, rel_path, content)?;
        updated_files.push(written);
    }
    Ok(UpdateSkillResult {
        updated_files,
        version: SKILL_TEMPLATE_VERSION,
    })
}
