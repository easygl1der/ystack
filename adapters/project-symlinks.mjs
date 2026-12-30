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
  const buildFm = (desc) => `---\nname: ${name}\ndescription: ${JSON.stringify(desc)}\n---`;
  let fmBlock = buildFm(description);

  if (Buffer.byteLength(fmBlock, 'utf8') > maxBytes) {
    while (description.length > 10 && Buffer.byteLength(buildFm(`${description}...`), 'utf8') > maxBytes) {
      description = description.slice(0, -1).trimEnd();
    }
    fmBlock = buildFm(`${description}...`);
  }

  const parsedUpstream = upstreamRaw ? stripYamlFrontmatter(upstreamRaw) : null;
  const upstreamBody = parsedUpstream ? parsedUpstream.body.trim() : '';
  const upstreamUnfetched = !upstreamBody;
  let body;
  if (upstreamBody) {
    body = parsedUpstream.body;
  } else {
    const fallback = typeof overlay.bodyFallback === 'string' ? overlay.bodyFallback.trim() : '';
    if (!fallback) {
      throw new Error(`Overlay "${name}" has no non-empty upstream body and no non-empty bodyFallback`);
    }
    const reason = upstreamRaw ? 'upstream cache had empty body' : 'upstream source not yet fetched';
    body = `${fallback}\n\n> Status: rendered from declarative overlay fallback (${reason}).\n`;
  }

  if (overlay.disableNetworkAutoDownload) {
    const patterns = overlay.stripPatterns || [];
    for (const pat of patterns) {
      body = body.replace(new RegExp(pat, 'gi'), '[stripped by ystack overlay: network auto-download disabled]');
    }
  }

  const content = `${fmBlock}\n\n${body.trim()}\n`;
  return {
    skill: name,
    fmBytes: Buffer.byteLength(fmBlock, 'utf8'),
    upstreamUnfetched,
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

const VALID_REF_FILENAME_RE = /^[a-zA-Z0-9][a-zA-Z0-9._-]*\.md$/;

function collectSkillReferences(skillDir) {
  const refDir = path.join(skillDir, 'references');
  if (!fs.existsSync(refDir)) return [];
  const dirStat = fs.lstatSync(refDir);
  if (dirStat.isSymbolicLink() || !dirStat.isDirectory()) {
    throw new Error(`Invalid references directory (symlink or non-directory): ${refDir}`);
  }
  const refs = [];
  for (const ent of fs.readdirSync(refDir, { withFileTypes: true })) {
    const full = path.join(refDir, ent.name);
    const st = fs.lstatSync(full);
    if (st.isSymbolicLink()) {
      throw new Error(`Symlink not allowed inside skill references/: ${full}`);
    }
    if (!st.isFile()) continue;
    if (!VALID_REF_FILENAME_RE.test(ent.name)) {
      throw new Error(`Invalid reference filename "${ent.name}" in ${refDir}`);
    }
    refs.push({
      name: ent.name,
      content: fs.readFileSync(full, 'utf8')
    });
  }
  return refs.sort((a, b) => a.name.localeCompare(b.name));
}

export function resolveSkillsForProfile(repoRoot, profile = 'cli', options = {}) {
  const config = JSON.parse(fs.readFileSync(path.join(repoRoot, 'ystack.json'), 'utf8'));
  const packs = config.profiles?.[profile];
  if (!packs) {
    throw new Error(`Unknown profile "${profile}". Expected one of: ${Object.keys(config.profiles || {}).join(', ')}`);
  }

  const dropped = new Set(config.drop || []);
  const upstreamCacheDir = options.upstreamCacheDir
    ? path.resolve(options.upstreamCacheDir)
    : path.join(repoRoot, '.ystack', 'upstream-cache');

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
          const ovPack = ov.pack || path.basename(path.dirname(full));
          overlayIndex.set(`${ovPack}/${ov.skill}`, ov);
        }
      }
    }
  }

  const rendered = [];
  for (const pack of packs) {
    for (const skillName of config.packs?.[pack] || []) {
      validateSkillName(skillName);
      if (dropped.has(skillName)) continue;
      const coreDir = path.join(repoRoot, 'core', skillName);
      const coreFile = path.join(coreDir, 'SKILL.md');
      const packDir = path.join(repoRoot, 'packs', pack, skillName);
      const packFile = path.join(packDir, 'SKILL.md');

      if (pack === 'core-elemental' && fs.existsSync(coreFile)) {
        const content = fs.readFileSync(coreFile, 'utf8');
        rendered.push({
          skill: skillName,
          source: 'core',
          upstreamUnfetched: false,
          content,
          references: collectSkillReferences(coreDir),
          renderedHash: sha256(content)
        });
      } else if (fs.existsSync(packFile)) {
        const content = fs.readFileSync(packFile, 'utf8');
        rendered.push({
          skill: skillName,
          source: `pack:${pack}`,
          upstreamUnfetched: false,
          content,
          references: collectSkillReferences(packDir),
          renderedHash: sha256(content)
        });
      } else if (overlayIndex.has(`${pack}/${skillName}`)) {
        const cachedUpstream = path.join(upstreamCacheDir, skillName, 'SKILL.md');
        const upstreamRaw = fs.existsSync(cachedUpstream) ? fs.readFileSync(cachedUpstream, 'utf8') : null;
        const out = applyOverlay(overlayIndex.get(`${pack}/${skillName}`), upstreamRaw);
        rendered.push({
          skill: skillName,
          source: 'overlay',
          upstreamUnfetched: out.upstreamUnfetched,
          content: out.content,
          references: [],
          renderedHash: out.renderedHash
        });
      } else {
        throw new Error(`Skill "${skillName}" in pack "${pack}" not found in ${pack === 'core-elemental' ? `core/${skillName}, ` : ''}packs/${pack}/${skillName}, or overlays/${pack}/`);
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
  const resolvedActive = path.resolve(activeDir);
  return (
    path.dirname(resolvedTarget) === resolvedActive &&
    path.basename(resolvedTarget) === path.basename(linkPath)
  );
}

export function syncSkills(repoRoot, options = {}) {
  const profile = options.profile || 'cli';
  const dryRun = Boolean(options.dryRun);
  const force = Boolean(options.force);
  const targetNames = (options.targets && options.targets.length > 0)
    ? options.targets
    : Object.keys(DEFAULT_TARGETS);
  const baseDir = options.dest ? path.resolve(options.dest) : os.homedir();
  const activeDir = options.activeDir
    ? path.resolve(options.activeDir)
    : (options.dest
      ? path.join(baseDir, 'active')
      : path.join(baseDir, '.local', 'share', 'ystack', 'active'));

  // Validate ALL destination directories BEFORE writing any file to disk
  assertNotForbiddenTarget(activeDir);
  const resolvedTargets = [];
  for (const t of targetNames) {
    const rel = DEFAULT_TARGETS[t];
    if (!rel) {
      throw new Error(`Unknown target "${t}". Expected one of: ${Object.keys(DEFAULT_TARGETS).join(', ')}`);
    }
    const targetDir = path.join(baseDir, rel);
    assertNotForbiddenTarget(targetDir);
    resolvedTargets.push({ target: t, dir: targetDir });
  }

  const skills = resolveSkillsForProfile(repoRoot, profile, { upstreamCacheDir: options.upstreamCacheDir });
  const activeSkillSet = new Set(skills.map((s) => s.skill));
  const unfetchedUpstreams = skills.filter((s) => s.upstreamUnfetched).map((s) => s.skill);
  const actions = [];
  const warnings = [];
  let prunedCount = 0;

  for (const s of skills) {
    validateSkillName(s.skill);
    const skillDir = path.join(activeDir, s.skill);
    const skillFile = path.join(skillDir, 'SKILL.md');
    assertNotForbiddenTarget(skillDir);
    actions.push({
      type: 'materialize',
      skill: s.skill,
      dest: skillFile,
      hash: s.renderedHash,
      upstreamUnfetched: s.upstreamUnfetched
    });
    if (!dryRun) {
      fs.mkdirSync(skillDir, { recursive: true });
      fs.writeFileSync(skillFile, s.content, 'utf8');
    }

    // Materialize on-demand references/*.md and prune stale removed reference files
    const refDir = path.join(skillDir, 'references');
    const desiredRefs = new Map((s.references || []).map((r) => [r.name, r.content]));
    if (desiredRefs.size > 0) {
      if (!dryRun) fs.mkdirSync(refDir, { recursive: true });
      for (const [refName, refContent] of desiredRefs.entries()) {
        const destRef = path.join(refDir, refName);
        actions.push({ type: 'materialize-ref', skill: s.skill, dest: destRef });
        if (!dryRun) {
          fs.writeFileSync(destRef, refContent, 'utf8');
        }
      }
    }
    if (fs.existsSync(refDir) && fs.lstatSync(refDir).isDirectory()) {
      for (const existingRef of fs.readdirSync(refDir)) {
        if (!existingRef.endsWith('.md') || desiredRefs.has(existingRef)) continue;
        const staleRef = path.join(refDir, existingRef);
        const st = fs.lstatSync(staleRef);
        if (st.isFile() || st.isSymbolicLink()) {
          actions.push({ type: 'prune-ref', skill: s.skill, dest: staleRef });
          if (!dryRun) fs.unlinkSync(staleRef);
        }
      }
    }
  }

  for (const { target: t, dir: targetDir } of resolvedTargets) {
    if (!dryRun) {
      fs.mkdirSync(targetDir, { recursive: true });
    }

    // Prune stale ystack-managed symlinks that are no longer in the active profile or were dropped
    if (fs.existsSync(targetDir)) {
      for (const entryName of fs.readdirSync(targetDir)) {
        if (activeSkillSet.has(entryName)) continue;
        const candidatePath = path.join(targetDir, entryName);
        if (isManagedSymlink(candidatePath, activeDir)) {
          actions.push({ type: 'prune', target: t, skill: entryName, link: candidatePath });
          prunedCount += 1;
          if (!dryRun) {
            fs.unlinkSync(candidatePath);
          }
        }
      }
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
    unfetchedUpstreams,
    prunedCount,
    targets: resolvedTargets,
    warnings,
    actions
  };
}
