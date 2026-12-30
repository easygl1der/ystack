import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const DEFAULT_TARGETS = {
  antigravity: '.gemini/skills',
  claude: '.claude/skills',
  codex: '.codex/skills',
  cursor: '.cursor/skills'
};

export const VALID_SKILL_NAME_RE = /^[a-z0-9][a-z0-9-]*$/;

export function validateSkillName(name) {
  if (typeof name !== 'string' || !VALID_SKILL_NAME_RE.test(name)) {
    throw new Error(`Invalid skill name "${name}": must match ${VALID_SKILL_NAME_RE}`);
  }
  return name;
}

export function sha256(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function stripYamlFrontmatter(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { fm: {}, body: raw };
  const fm = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (kv) fm[kv[1].trim()] = kv[2].trim();
  }
  return { fm, body: m[2] };
}

export function applyOverlay(overlay, upstreamRaw = null) {
  const stripKeys = new Set(['disable-model-invocation', ...(overlay.stripFrontmatterKeys || [])]);
  const baseFm = upstreamRaw ? stripYamlFrontmatter(upstreamRaw).fm : {};
  const mergedFm = { ...baseFm, ...(overlay.frontmatter || {}) };

  for (const k of stripKeys) {
    delete mergedFm[k];
  }

  const name = validateSkillName(mergedFm.name || overlay.skill);
  let description = (mergedFm.description || '').replace(/\s+/g, ' ').trim();

  const maxBytes = overlay.maxFrontmatterBytes ?? 300;
  const buildFm = (desc) => `---\nname: ${name}\ndescription: ${desc}\n---`;
  let fmBlock = buildFm(description);

  if (Buffer.byteLength(fmBlock, 'utf8') > maxBytes) {
    while (description.length > 10 && Buffer.byteLength(buildFm(`${description}...`), 'utf8') > maxBytes) {
      description = description.slice(0, -1).trimEnd();
    }
    fmBlock = buildFm(`${description}...`);
  }

  let body = upstreamRaw ? stripYamlFrontmatter(upstreamRaw).body : (overlay.bodyFallback || `# ${name}\n`);
  if (overlay.disableNetworkAutoDownload) {
    const patterns = overlay.stripPatterns || [];
    for (const pat of patterns) {
      body = body.replace(new RegExp(pat, 'gi'), '<!-- stripped by ystack overlay: network auto-download disabled -->');
    }
  }

  const content = `${fmBlock}\n\n${body.trim()}\n`;
  return {
    skill: name,
    fmBytes: Buffer.byteLength(fmBlock, 'utf8'),
    content,
    overlayHash: sha256(JSON.stringify(overlay)),
    renderedHash: sha256(content)
  };
}

function resolveWithExistingAncestor(targetPath) {
  const abs = path.resolve(targetPath);
  const tail = [];
  let cur = abs;
  while (!fs.existsSync(cur)) {
    const parent = path.dirname(cur);
    if (parent === cur) break;
    tail.unshift(path.basename(cur));
    cur = parent;
  }
  const realBase = fs.existsSync(cur) ? fs.realpathSync(cur) : cur;
  return path.join(realBase, ...tail);
}

export function assertNotForbiddenTarget(targetPath) {
  for (const candidate of [path.resolve(targetPath), resolveWithExistingAncestor(targetPath)]) {
    const norm = candidate.replace(/\\/g, '/');
    if (norm.endsWith('/.agents/skills') || norm.includes('/.agents/skills/')) {
      throw new Error(`Refusing to write to forbidden Orca built-in target: ${targetPath}`);
    }
  }
}

export function resolveSkillsForProfile(repoRoot, profile = 'cli') {
  const config = JSON.parse(fs.readFileSync(path.join(repoRoot, 'ystack.json'), 'utf8'));
  const packs = config.profiles?.[profile];
  if (!packs) {
    throw new Error(`Unknown profile "${profile}". Expected one of: ${Object.keys(config.profiles || {}).join(', ')}`);
  }

  const dropped = new Set(config.drop || []);
  const overlayIndex = new Map();
  const overlayRoot = path.join(repoRoot, 'overlays');
  if (fs.existsSync(overlayRoot)) {
    const stack = [overlayRoot];
    while (stack.length > 0) {
      const cur = stack.pop();
      for (const ent of fs.readdirSync(cur, { withFileTypes: true })) {
        const full = path.join(cur, ent.name);
        if (ent.isDirectory()) stack.push(full);
        else if (ent.isFile() && ent.name.endsWith('.overlay.json')) {
          const ov = JSON.parse(fs.readFileSync(full, 'utf8'));
          validateSkillName(ov.skill);
          overlayIndex.set(ov.skill, ov);
        }
      }
    }
  }

  const rendered = [];
  for (const pack of packs) {
    for (const skillName of config.packs?.[pack] || []) {
      validateSkillName(skillName);
      if (dropped.has(skillName)) continue;
      const coreFile = path.join(repoRoot, 'core', skillName, 'SKILL.md');
      if (fs.existsSync(coreFile)) {
        const content = fs.readFileSync(coreFile, 'utf8');
        rendered.push({
          skill: skillName,
          source: 'core',
          content,
          renderedHash: sha256(content)
        });
      } else if (overlayIndex.has(skillName)) {
        const out = applyOverlay(overlayIndex.get(skillName));
        rendered.push({
          skill: skillName,
          source: 'overlay',
          content: out.content,
          renderedHash: out.renderedHash
        });
      } else {
        throw new Error(`Skill "${skillName}" in pack "${pack}" not found in core/ or overlays/`);
      }
    }
  }
  return rendered;
}

function isManagedSymlink(linkPath, activeDir) {
  const stat = fs.lstatSync(linkPath);
  if (!stat.isSymbolicLink()) return false;
  const rawTarget = fs.readlinkSync(linkPath);
  const resolvedTarget = path.resolve(path.dirname(linkPath), rawTarget);
  const normActive = path.resolve(activeDir) + path.sep;
  return resolvedTarget.startsWith(normActive);
}

export function syncSkills(repoRoot, options = {}) {
  const profile = options.profile || 'cli';
  const dryRun = Boolean(options.dryRun);
  const force = Boolean(options.force);
  const targetNames = (options.targets && options.targets.length > 0)
    ? options.targets
    : Object.keys(DEFAULT_TARGETS);
  const baseDir = options.dest ? path.resolve(options.dest) : os.homedir();
  const activeDir = options.dest
    ? path.join(baseDir, 'active')
    : path.join(baseDir, '.local', 'share', 'ystack', 'active');

  const skills = resolveSkillsForProfile(repoRoot, profile);
  const actions = [];
  const warnings = [];

  for (const s of skills) {
    validateSkillName(s.skill);
    const skillDir = path.join(activeDir, s.skill);
    const skillFile = path.join(skillDir, 'SKILL.md');
    actions.push({ type: 'materialize', skill: s.skill, dest: skillFile, hash: s.renderedHash });
    if (!dryRun) {
      fs.mkdirSync(skillDir, { recursive: true });
      fs.writeFileSync(skillFile, s.content, 'utf8');
    }
  }

  const projectedTargets = [];
  for (const t of targetNames) {
    const rel = DEFAULT_TARGETS[t];
    if (!rel) {
      throw new Error(`Unknown target "${t}". Expected one of: ${Object.keys(DEFAULT_TARGETS).join(', ')}`);
    }
    const targetDir = path.join(baseDir, rel);
    assertNotForbiddenTarget(targetDir);
    projectedTargets.push({ target: t, dir: targetDir });

    if (!dryRun) {
      fs.mkdirSync(targetDir, { recursive: true });
    }

    for (const s of skills) {
      const srcDir = path.join(activeDir, s.skill);
      const linkPath = path.join(targetDir, s.skill);
      assertNotForbiddenTarget(linkPath);

      let exists = false;
      try {
        fs.lstatSync(linkPath);
        exists = true;
      } catch {
        exists = false;
      }

      if (exists && !isManagedSymlink(linkPath, activeDir) && !force) {
        const msg = `Skipped ${linkPath}: existing user-owned entry (pass --force to replace)`;
        warnings.push(msg);
        actions.push({ type: 'skip', target: t, skill: s.skill, link: linkPath, reason: 'user-owned' });
        continue;
      }

      actions.push({ type: 'symlink', target: t, skill: s.skill, link: linkPath, pointsTo: srcDir });
      if (!dryRun) {
        if (exists) {
          const stat = fs.lstatSync(linkPath);
          if (stat.isSymbolicLink() || stat.isFile()) {
            fs.unlinkSync(linkPath);
          } else if (stat.isDirectory()) {
            fs.rmSync(linkPath, { recursive: true, force: true });
          }
        }
        fs.symlinkSync(srcDir, linkPath, 'dir');
      }
    }
  }

  return {
    profile,
    dryRun,
    activeDir,
    skillCount: skills.length,
    targets: projectedTargets,
    warnings,
    actions
  };
}
