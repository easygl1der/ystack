import fs from 'node:fs';
import path from 'node:path';
import { applyOverlay } from './project-symlinks.mjs';
import { findRawHtmlInMarkdown } from './markdown-hygiene.mjs';

const SECRET_PATTERNS = [
  { name: 'private-key', re: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
  { name: 'aws-access-key', re: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: 'github-pat', re: /\bgh[pousr]_[A-Za-z0-9_]{36,}\b/ },
  { name: 'slack-token', re: /\bxox[baprs]-[0-9A-Za-z-]{10,}\b/ },
  { name: 'openai-key', re: /\bsk-(?:proj-)?[A-Za-z0-9]{32,}\b/ }
];

const YAML_LEADING_INDICATOR_RE = /^[\[\{>\|\*&!%@`]/;
const LEGACY_Y_SKILL_RE = /(?<![A-Za-z0-9_-])(?:y-taste|y-gate|y-swarm|y-lane|y-climb|y-stakeholder|y-verify-factory|y-orca|y-options|y-discover|y-research|y-init|y-help)(?![A-Za-z0-9_-])/;

export const PURE_MARKDOWN_DOCS = [
  'PHILOSOPHY.md',
  'BLUEPRINT.md',
  'README.md',
  'PRINCIPLES.md',
  'GOALS.md',
  'INSIGHTS.md',
  'evals/BENCHMARK-RESULTS.md'
];

export { findRawHtmlInMarkdown };

export function validateYamlScalar(key, rawValue) {
  const val = rawValue.trim();
  if (!val) return `empty value for "${key}"`;

  if (val.startsWith('"')) {
    if (!val.endsWith('"') || val.length < 2) {
      return `unbalanced double quotes in "${key}"`;
    }
    try {
      JSON.parse(val);
    } catch {
      return `invalid double-quoted YAML string in "${key}"`;
    }
    return null;
  }

  if (val.startsWith("'")) {
    if (!val.endsWith("'") || val.length < 2) {
      return `unbalanced single quotes in "${key}"`;
    }
    // Inside single-quoted YAML, single quotes are escaped as ''
    const inner = val.slice(1, -1).replace(/''/g, '');
    if (inner.includes("'")) {
      return `unescaped single quote in "${key}"`;
    }
    return null;
  }

  if (val.endsWith('"') || val.endsWith("'")) {
    return `unbalanced trailing quote in "${key}"`;
  }
  if (YAML_LEADING_INDICATOR_RE.test(val)) {
    return `unquoted YAML indicator prefix in "${key}"`;
  }
  if (val.includes(': ')) {
    return `unquoted ": " (BLOCK_AS_IMPLICIT_KEY) in "${key}" — quote the value`;
  }
  if (val.endsWith(':')) {
    return `unquoted trailing ":" in "${key}" — quote the value`;
  }
  if (/(?:^|\s)#\s/.test(val) || val.endsWith(' #')) {
    return `unquoted "# " comment sequence in "${key}" — quote the value`;
  }
  return null;
}

export function extractFrontmatter(markdown) {
  const m = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!m) return null;
  const fullBlock = m[0].trimEnd();
  const body = m[1];
  const fields = {};
  const rawFields = {};
  const yamlErrors = [];

  for (const line of body.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const kv = line.match(/^([A-Za-z0-9_-]+):(?:[ \t]+(.*)|[ \t]*)$/);
    if (!kv) {
      yamlErrors.push(`invalid YAML frontmatter line: ${line}`);
      continue;
    }
    const key = kv[1].trim();
    const rawVal = (kv[2] ?? '').trim();
    if (Object.hasOwn(rawFields, key)) {
      yamlErrors.push(`duplicate YAML key "${key}"`);
      continue;
    }
    rawFields[key] = rawVal;
    const scalarErr = validateYamlScalar(key, rawVal);
    if (scalarErr) {
      yamlErrors.push(scalarErr);
    }
    if (rawVal.startsWith('"') && rawVal.endsWith('"')) {
      try {
        fields[key] = JSON.parse(rawVal);
      } catch {
        fields[key] = rawVal;
      }
    } else if (rawVal.startsWith("'") && rawVal.endsWith("'")) {
      fields[key] = rawVal.slice(1, -1).replace(/''/g, "'");
    } else {
      fields[key] = rawVal;
    }
  }
  return {
    raw: fullBlock,
    bytes: Buffer.byteLength(fullBlock, 'utf8'),
    fields,
    rawFields,
    yamlErrors
  };
}

function walkFiles(dir, ignoreDirs = new Set(['.git', 'node_modules', '.ystack'])) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isSymbolicLink()) {
      out.push({ path: full, isSymlink: true });
      continue;
    }
    if (ent.isDirectory()) {
      if (ignoreDirs.has(ent.name)) continue;
      out.push(...walkFiles(full, ignoreDirs));
    } else if (ent.isFile()) {
      out.push({ path: full, isSymlink: false });
    }
  }
  return out;
}

export function listOverlays(repoRoot) {
  const overlayRoot = path.join(repoRoot, 'overlays');
  if (!fs.existsSync(overlayRoot)) return [];
  const results = [];
  for (const f of walkFiles(overlayRoot)) {
    if (!f.isSymlink && f.path.endsWith('.overlay.json')) {
      results.push(f.path);
    }
  }
  return results.sort();
}

export function runDoctor(repoRoot, options = {}) {
  const strict = Boolean(options.strict);
  const errors = [];
  const warnings = [];

  const configPath = path.join(repoRoot, 'ystack.json');
  if (!fs.existsSync(configPath)) {
    return {
      ok: false,
      errors: [`Missing ystack.json at ${configPath}`],
      warnings,
      coreSkills: [],
      overlaySkills: [],
      profileBudgets: {}
    };
  }

  const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  const coreMax = config.budgets?.coreSkillFmMaxBytes ?? 260;
  const optionalMax = config.budgets?.optionalSkillFmMaxBytes ?? 249;
  const perSkillMax = config.budgets?.perSkillFmMaxBytes ?? 300;
  const dropped = new Set(config.drop || []);

  const seenNames = new Map();
  const coreSkills = [];
  const coreDir = path.join(repoRoot, 'core');

  if (!fs.existsSync(coreDir)) {
    errors.push('Missing core/ directory');
  } else {
    const dirs = fs.readdirSync(coreDir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort();

    for (const dirName of dirs) {
      if (dropped.has(dirName)) {
        errors.push(`Dropped skill "${dirName}" must not exist in core/`);
      }
      const skillFile = path.join(coreDir, dirName, 'SKILL.md');
      if (!fs.existsSync(skillFile)) {
        errors.push(`Missing SKILL.md in core/${dirName}`);
        continue;
      }
      const content = fs.readFileSync(skillFile, 'utf8');
      const fm = extractFrontmatter(content);
      if (!fm) {
        errors.push(`core/${dirName}/SKILL.md: missing YAML frontmatter`);
        continue;
      }
      for (const yerr of fm.yamlErrors) {
        errors.push(`core/${dirName}/SKILL.md: invalid YAML frontmatter (${yerr})`);
      }
      const skillName = fm.fields.name || dirName;
      if (skillName !== dirName) {
        errors.push(`core/${dirName}/SKILL.md: frontmatter name "${skillName}" != directory "${dirName}"`);
      }
      if (fm.fields['disable-model-invocation'] === 'true') {
        errors.push(`core/${dirName}/SKILL.md: disable-model-invocation: true is prohibited`);
      }
      if (fm.bytes > coreMax) {
        errors.push(`core/${dirName}/SKILL.md: frontmatter ${fm.bytes} B exceeds ${coreMax} B`);
      }
      const coreHtmlHit = findRawHtmlInMarkdown(content);
      if (coreHtmlHit) {
        errors.push(`core/${dirName}/SKILL.md: raw HTML tag "${coreHtmlHit}" is prohibited in pure-Markdown core skills`);
      }
      if (seenNames.has(skillName)) {
        errors.push(`Duplicate skill name "${skillName}" (${seenNames.get(skillName)} and core/${dirName})`);
      } else {
        seenNames.set(skillName, `core/${dirName}`);
      }
      coreSkills.push({ name: skillName, fmBytes: fm.bytes, path: `core/${dirName}/SKILL.md` });
    }

    const declaredCoreList = config.packs?.['core-elemental'] || config.packs?.['core-owned'] || [];
    const declaredCore = new Set(declaredCoreList);
    for (const name of declaredCore) {
      if (!seenNames.has(name)) {
        errors.push(`ystack.json declares core skill "${name}" but core/${name}/SKILL.md is missing`);
      }
    }
    for (const s of coreSkills) {
      if (!declaredCore.has(s.name)) {
        warnings.push(`core/${s.name} is not listed in ystack.json core pack`);
      }
    }
  }

  // Discover and validate owned optional pack skills under packs/<pack>/<skill>/SKILL.md
  const packSkills = [];
  const packsRoot = path.join(repoRoot, 'packs');
  if (fs.existsSync(packsRoot) && fs.statSync(packsRoot).isDirectory()) {
    const packDirs = fs.readdirSync(packsRoot, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort();

    for (const packName of packDirs) {
      const packPath = path.join(packsRoot, packName);
      const skillDirs = fs.readdirSync(packPath, { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .map((d) => d.name)
        .sort();

      for (const dirName of skillDirs) {
        const relDir = `packs/${packName}/${dirName}`;
        if (dropped.has(dirName)) {
          errors.push(`Dropped skill "${dirName}" must not exist in ${relDir}`);
        }
        const skillFile = path.join(packPath, dirName, 'SKILL.md');
        if (!fs.existsSync(skillFile)) {
          errors.push(`Missing SKILL.md in ${relDir}`);
          continue;
        }
        const content = fs.readFileSync(skillFile, 'utf8');
        const fm = extractFrontmatter(content);
        if (!fm) {
          errors.push(`${relDir}/SKILL.md: missing YAML frontmatter`);
          continue;
        }
        for (const yerr of fm.yamlErrors) {
          errors.push(`${relDir}/SKILL.md: invalid YAML frontmatter (${yerr})`);
        }
        const skillName = fm.fields.name || dirName;
        if (skillName !== dirName) {
          errors.push(`${relDir}/SKILL.md: frontmatter name "${skillName}" != directory "${dirName}"`);
        }
        if (fm.fields['disable-model-invocation'] === 'true') {
          errors.push(`${relDir}/SKILL.md: disable-model-invocation: true is prohibited`);
        }
        if (fm.bytes > optionalMax) {
          errors.push(`${relDir}/SKILL.md: frontmatter ${fm.bytes} B exceeds ${optionalMax} B`);
        }
        const skillHtmlHit = findRawHtmlInMarkdown(content);
        if (skillHtmlHit) {
          errors.push(`${relDir}/SKILL.md: raw HTML tag "${skillHtmlHit}" is prohibited in pure-Markdown pack skills`);
        }
        const refDir = path.join(packPath, dirName, 'references');
        if (fs.existsSync(refDir) && fs.lstatSync(refDir).isDirectory()) {
          for (const ent of fs.readdirSync(refDir, { withFileTypes: true })) {
            if (!ent.isFile() || !ent.name.endsWith('.md')) continue;
            const refRel = `${relDir}/references/${ent.name}`;
            const refHtmlHit = findRawHtmlInMarkdown(fs.readFileSync(path.join(refDir, ent.name), 'utf8'));
            if (refHtmlHit) {
              errors.push(`${refRel}: raw HTML tag "${refHtmlHit}" is prohibited in pure-Markdown references`);
            }
          }
        }
        if (seenNames.has(skillName)) {
          errors.push(`Duplicate skill name "${skillName}" (${seenNames.get(skillName)} and ${relDir})`);
        } else {
          seenNames.set(skillName, relDir);
        }
        packSkills.push({ name: skillName, pack: packName, fmBytes: fm.bytes, path: `${relDir}/SKILL.md` });
      }
    }
  }

  const overlaySkills = [];
  for (const overlayPath of listOverlays(repoRoot)) {
    const rel = path.relative(repoRoot, overlayPath);
    const overlay = JSON.parse(fs.readFileSync(overlayPath, 'utf8'));
    if (dropped.has(overlay.skill)) {
      errors.push(`Dropped skill "${overlay.skill}" must not have an overlay (${rel})`);
    }
    const rendered = applyOverlay(overlay);
    const fm = extractFrontmatter(rendered.content);
    if (!fm) {
      errors.push(`${rel}: rendered SKILL.md missing frontmatter`);
      continue;
    }
    for (const yerr of fm.yamlErrors) {
      errors.push(`${rel}: invalid rendered YAML frontmatter (${yerr})`);
    }
    if (fm.fields['disable-model-invocation'] === 'true') {
      errors.push(`${rel}: rendered SKILL.md has disable-model-invocation: true`);
    }
    if (fm.bytes > perSkillMax) {
      errors.push(`${rel}: rendered frontmatter ${fm.bytes} B exceeds ${perSkillMax} B`);
    }
    if (seenNames.has(overlay.skill)) {
      errors.push(`Duplicate skill name "${overlay.skill}" (${seenNames.get(overlay.skill)} and ${rel})`);
    } else {
      seenNames.set(overlay.skill, rel);
    }
    overlaySkills.push({ name: overlay.skill, fmBytes: fm.bytes, pack: overlay.pack, path: rel });
  }

  const coreBytes = new Map(coreSkills.map((s) => [s.name, s.fmBytes]));
  const packBytes = new Map(packSkills.map((s) => [`${s.pack}/${s.name}`, s.fmBytes]));
  const overlayBytes = new Map(overlaySkills.map((s) => [`${s.pack}/${s.name}`, s.fmBytes]));

  const profileBudgets = {};
  for (const [profileName, packList] of Object.entries(config.profiles || {})) {
    let totalBytes = 0;
    let count = 0;
    for (const pack of packList) {
      for (const skillName of config.packs?.[pack] || []) {
        let bytes;
        if (pack === 'core-elemental' && coreBytes.has(skillName)) {
          bytes = coreBytes.get(skillName);
        } else if (packBytes.has(`${pack}/${skillName}`)) {
          bytes = packBytes.get(`${pack}/${skillName}`);
        } else if (overlayBytes.has(`${pack}/${skillName}`)) {
          bytes = overlayBytes.get(`${pack}/${skillName}`);
        } else {
          errors.push(`Profile "${profileName}" pack "${pack}" references missing skill "${skillName}" (expected ${pack === 'core-elemental' ? `core/${skillName}, ` : ''}packs/${pack}/${skillName}, or overlays/${pack}/)`);
          continue;
        }
        totalBytes += bytes;
        count += 1;
      }
    }
    const maxBytes = config.budgets?.profileMaxRenderedBytes?.[profileName] ?? 24000;
    profileBudgets[profileName] = { count, totalFmBytes: totalBytes, maxBytes };
    if (totalBytes > maxBytes) {
      errors.push(`Profile "${profileName}" frontmatter total ${totalBytes} B exceeds budget ${maxBytes} B`);
    }
  }

  // Pure-Markdown zero raw-HTML gate on root docs, benchmark docs, and recursively across core/ & templates/
  for (const relDoc of PURE_MARKDOWN_DOCS) {
    const docPath = path.join(repoRoot, relDoc);
    if (!fs.existsSync(docPath)) continue;
    const htmlHit = findRawHtmlInMarkdown(fs.readFileSync(docPath, 'utf8'));
    if (htmlHit) {
      errors.push(`${relDoc}: raw HTML tag "${htmlHit}" is prohibited in pure-Markdown docs`);
    }
  }
  for (const mdRoot of ['core', 'templates']) {
    const dirFull = path.join(repoRoot, mdRoot);
    if (!fs.existsSync(dirFull) || !fs.statSync(dirFull).isDirectory()) continue;
    for (const entry of walkFiles(dirFull)) {
      if (entry.isSymlink || !entry.path.endsWith('.md')) continue;
      const relMd = path.relative(repoRoot, entry.path);
      const htmlHit = findRawHtmlInMarkdown(fs.readFileSync(entry.path, 'utf8'));
      if (htmlHit) {
        errors.push(`${relMd}: raw HTML tag "${htmlHit}" is prohibited in pure-Markdown ${mdRoot}`);
      }
    }
  }

  // Dead legacy y-* skill reference check across core/, packs/, overlays/, and templates/
  for (const checkDir of ['core', 'packs', 'overlays', 'templates']) {
    const dirFull = path.join(repoRoot, checkDir);
    if (!fs.existsSync(dirFull)) continue;
    for (const entry of walkFiles(dirFull)) {
      if (entry.isSymlink) continue;
      const rel = path.relative(repoRoot, entry.path);
      const text = fs.readFileSync(entry.path, 'utf8');
      const m = text.match(LEGACY_Y_SKILL_RE);
      if (m) {
        errors.push(`${rel}: dead legacy skill reference "${m[0]}" is prohibited`);
      }
    }
  }

  // Check for broken symlinks and accidental secrets across repo
  const allEntries = walkFiles(repoRoot);
  for (const entry of allEntries) {
    if (entry.isSymlink) {
      if (!fs.existsSync(entry.path)) {
        errors.push(`Broken symlink: ${path.relative(repoRoot, entry.path)}`);
      }
      continue;
    }
    const rel = path.relative(repoRoot, entry.path);
    const content = fs.readFileSync(entry.path, 'utf8');
    for (const pat of SECRET_PATTERNS) {
      if (pat.re.test(content)) {
        errors.push(`Potential secret (${pat.name}) detected in ${rel}`);
      }
    }
  }

  const ok = errors.length === 0 && (!strict || warnings.length === 0);
  return {
    ok,
    errors,
    warnings,
    coreSkills,
    packSkills,
    overlaySkills,
    profileBudgets
  };
}
