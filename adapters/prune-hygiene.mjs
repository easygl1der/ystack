import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { summarizeSkillUtility } from './user-home.mjs';

const SAFE_COMMIT_RE = /^(?:[0-9a-fA-F]{7,40}|[A-Za-z0-9_][A-Za-z0-9_./-]*)$/;

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function parseStrictIsoDate(rawStr) {
  const s = String(rawStr ?? '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  const parsed = new Date(`${s}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== s) {
    return null;
  }
  return parsed;
}

/**
 * Walk a directory strictly using lstat — NEVER follows symlinked subdirectories.
 */
function walkDirNoFollow(dir, ignoreDirs = new Set(['.git', 'node_modules'])) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    const lstat = fs.lstatSync(full);
    if (lstat.isSymbolicLink()) {
      out.push({ path: full, isSymlink: true, isFile: false, size: 0 });
      continue;
    }
    if (lstat.isDirectory()) {
      if (ignoreDirs.has(ent.name)) continue;
      out.push(...walkDirNoFollow(full, ignoreDirs));
    } else if (lstat.isFile()) {
      out.push({ path: full, isSymlink: false, isFile: true, size: lstat.size });
    }
  }
  return out;
}

function buildReferenceCorpus(root) {
  const chunks = [];
  const dirs = ['bin', 'adapters', 'tools', 'core', 'packs', 'evals', 'tests', 'docs'];
  for (const d of dirs) {
    const full = path.join(root, d);
    for (const ent of walkDirNoFollow(full)) {
      if (!ent.isFile) continue;
      try {
        chunks.push(fs.readFileSync(ent.path, 'utf8'));
      } catch {
        // ignore unreadable file
      }
    }
  }
  // Include root markdown/json files, .gitignore, and templates/.ystack.json
  for (const ent of fs.readdirSync(root, { withFileTypes: true })) {
    if (!ent.isFile()) continue;
    if (ent.name.endsWith('.md') || ent.name.endsWith('.json') || ent.name === '.gitignore') {
      try {
        chunks.push(fs.readFileSync(path.join(root, ent.name), 'utf8'));
      } catch {
        // ignore unreadable file
      }
    }
  }
  const tplCfg = path.join(root, 'templates', '.ystack.json');
  if (fs.existsSync(tplCfg) && fs.statSync(tplCfg).isFile()) {
    chunks.push(fs.readFileSync(tplCfg, 'utf8'));
  }
  return chunks.join('\n');
}

function detectOrphans(root, findings) {
  const ystackCfgPath = path.join(root, 'ystack.json');
  const overlaysDir = path.join(root, 'overlays');
  if (fs.existsSync(ystackCfgPath) && fs.existsSync(overlaysDir)) {
    const cfg = JSON.parse(fs.readFileSync(ystackCfgPath, 'utf8'));
    const referenced = new Set();
    for (const list of Object.values(cfg.packs || {})) {
      for (const name of list || []) referenced.add(name);
    }
    for (const ent of walkDirNoFollow(overlaysDir)) {
      if (!ent.isFile || !ent.path.endsWith('.overlay.json')) continue;
      const rel = path.relative(root, ent.path);
      try {
        const ov = JSON.parse(fs.readFileSync(ent.path, 'utf8'));
        if (!referenced.has(ov.skill)) {
          findings.push({
            category: 'orphan-overlays',
            severity: 'warn',
            path: rel,
            autoCleanable: false,
            message: `Overlay skill "${ov.skill}" is not referenced by any pack in ystack.json`
          });
        }
      } catch (err) {
        findings.push({
          category: 'orphan-overlays',
          severity: 'error',
          path: rel,
          autoCleanable: false,
          message: `Invalid overlay JSON: ${err.message}`
        });
      }
    }
  }

  // Detect orphan owned optional pack skills under packs/<pack>/<skill>/SKILL.md
  const packsDir = path.join(root, 'packs');
  if (fs.existsSync(ystackCfgPath) && fs.existsSync(packsDir) && fs.lstatSync(packsDir).isDirectory()) {
    const cfg = JSON.parse(fs.readFileSync(ystackCfgPath, 'utf8'));
    for (const packEnt of fs.readdirSync(packsDir, { withFileTypes: true })) {
      if (!packEnt.isDirectory()) continue;
      const packName = packEnt.name;
      const declared = new Set(cfg.packs?.[packName] || []);
      const packPath = path.join(packsDir, packName);
      for (const skillEnt of fs.readdirSync(packPath, { withFileTypes: true })) {
        if (!skillEnt.isDirectory()) continue;
        const skillMd = path.join(packPath, skillEnt.name, 'SKILL.md');
        if (!fs.existsSync(skillMd)) continue;
        if (!declared.has(skillEnt.name)) {
          findings.push({
            category: 'orphan-pack-skills',
            severity: 'warn',
            path: path.join('packs', packName, skillEnt.name, 'SKILL.md'),
            autoCleanable: false,
            message: `Optional pack skill "${skillEnt.name}" is not listed in ystack.json packs.${packName}`
          });
        }
      }
    }
  }

  const templatesDir = path.join(root, 'templates');
  if (fs.existsSync(templatesDir) && fs.statSync(templatesDir).isDirectory()) {
    const corpus = buildReferenceCorpus(root);
    for (const ent of fs.readdirSync(templatesDir, { withFileTypes: true })) {
      if (!ent.isFile()) continue;
      const boundaryRe = new RegExp(`(?<![\\p{L}\\p{N}_.-])${escapeRegExp(ent.name)}(?![\\p{L}\\p{N}_-]|\\.[\\p{L}\\p{N}_-])`, 'u');
      if (!boundaryRe.test(corpus)) {
        findings.push({
          category: 'orphan-templates',
          severity: 'warn',
          path: path.join('templates', ent.name),
          autoCleanable: false,
          message: `Template "${ent.name}" has zero references across CLI, adapters, core, docs, or tests`
        });
      }
    }
  }
}

function parseInsightCardsWithOffsets(raw) {
  // Split into lines while preserving exact line-ending character offsets
  const lineTokens = raw.match(/[^\n]*\n|[^\n]+/g) || [];
  const cards = [];
  let offset = 0;
  let fenceChar = null;
  let fenceLen = 0;
  let current = null;

  for (const tok of lineTokens) {
    const lineNoNl = tok.replace(/\r?\n$/, '');
    const start = offset;
    offset += tok.length;

    const fenceMatch = lineNoNl.match(/^[ ]{0,3}(`{3,}|~{3,})/);
    if (fenceMatch) {
      const marker = fenceMatch[1];
      if (!fenceChar) {
        fenceChar = marker[0];
        fenceLen = marker.length;
      } else if (marker[0] === fenceChar && marker.length >= fenceLen && lineNoNl.trim() === marker) {
        fenceChar = null;
        fenceLen = 0;
      }
      if (current) {
        current.endOffset = offset;
        current.rawLines.push({ text: lineNoNl, inFence: true });
      }
      continue;
    }

    if (!fenceChar && /^[ ]{0,3}(#{1,6})\s+/.test(lineNoNl)) {
      const hMatch = lineNoNl.match(/^[ ]{0,3}(#{1,6})\s+/);
      const level = hMatch[1].length;
      if (current) {
        cards.push(current);
        current = null;
      }
      if (level >= 2) {
        current = {
          heading: lineNoNl.trim().replace(/^#{2,6}\s+/, ''),
          startOffset: start,
          endOffset: offset,
          rawLines: [{ text: lineNoNl, inFence: false }]
        };
      }
      continue;
    }

    if (current) {
      current.endOffset = offset;
      current.rawLines.push({ text: lineNoNl, inFence: Boolean(fenceChar) });
    }
  }

  if (current) cards.push(current);
  return cards;
}

function detectInsightsHygiene(root, maxActive, apply, findings, applied) {
  const insightsPath = path.join(root, 'INSIGHTS.md');
  if (!fs.existsSync(insightsPath)) return;

  const raw = fs.readFileSync(insightsPath, 'utf8');
  const cards = parseInsightCardsWithOffsets(raw);

  let activeCount = 0;
  const removableRanges = [];

  for (const card of cards) {
    const statuses = [];
    for (const ln of card.rawLines) {
      if (ln.inFence) continue;
      // Ignore 4-space or tab indented code blocks
      if (/^(?: {4}|\t)/.test(ln.text)) continue;
      const m = ln.text.match(/^[ ]{0,3}(?:[-*+][ \t]+)?\*\*Status:\*\*[ \t]*[*_`]*(active|promoted|retired|refuted)[*_`]*[ \t]*$/i);
      if (m) statuses.push(m[1].toLowerCase());
    }

    if (statuses.length > 1) {
      findings.push({
        category: 'ambiguous-insight-card',
        severity: 'warn',
        path: 'INSIGHTS.md',
        autoCleanable: false,
        message: `Insight card "${card.heading}" has multiple Status declarations (${statuses.join(', ')}); refusing auto-removal`
      });
      continue;
    }

    const status = statuses[0] || 'active';
    if (status === 'active') {
      activeCount += 1;
    } else if (status === 'refuted') {
      // Preserve refuted negative results without counting against maxActiveInsights
    } else if (status === 'promoted' || status === 'retired') {
      removableRanges.push({ start: card.startOffset, end: card.endOffset, heading: card.heading, status });
      findings.push({
        category: 'insights-hygiene',
        severity: 'warn',
        path: 'INSIGHTS.md',
        autoCleanable: true,
        message: `Insight card "${card.heading}" is "${status}" and can be pruned with --apply`
      });
    }
  }

  if (maxActive !== null && activeCount > maxActive) {
    findings.push({
      category: 'insights-hygiene',
      severity: 'warn',
      path: 'INSIGHTS.md',
      autoCleanable: false,
      message: `INSIGHTS.md has ${activeCount} active cards (max ${maxActive}); promote or retire older insights`
    });
  }

  if (apply && removableRanges.length > 0) {
    // Splice ONLY exact removed card byte/char ranges in reverse order to preserve untouched bytes verbatim
    let nextRaw = raw;
    for (let i = removableRanges.length - 1; i >= 0; i -= 1) {
      const { start, end } = removableRanges[i];
      nextRaw = nextRaw.slice(0, start) + nextRaw.slice(end);
    }
    fs.writeFileSync(insightsPath, nextRaw, 'utf8');
    applied.push({
      category: 'insights-hygiene',
      path: 'INSIGHTS.md',
      action: `Removed ${removableRanges.length} promoted/retired insight card(s)`
    });
  }
}

function parseVerifyFrontmatter(markdown) {
  const m = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!m) return null;
  const lines = m[1].split(/\r?\n/);
  let syncedCommit = null;
  const covers = [];
  let inCoversList = false;

  for (const line of lines) {
    if (inCoversList) {
      const item = line.match(/^[ \t]+-\s+(.+?)\s*$/);
      if (item) {
        covers.push(item[1].replace(/^['"]|['"]$/g, '').trim());
        continue;
      }
      if (line.trim() !== '') inCoversList = false;
    }

    const sc = line.match(/^synced_commit:\s*(.+?)\s*$/);
    if (sc) {
      syncedCommit = sc[1].replace(/^['"]|['"]$/g, '').trim();
      continue;
    }

    const cov = line.match(/^covers:\s*(.*)$/);
    if (cov) {
      const val = cov[1].trim();
      if (!val) {
        inCoversList = true;
      } else if (val.startsWith('[') && val.endsWith(']')) {
        for (const part of val.slice(1, -1).split(',')) {
          const clean = part.trim().replace(/^['"]|['"]$/g, '');
          if (clean) covers.push(clean);
        }
      } else {
        for (const part of val.split(',')) {
          const clean = part.trim().replace(/^['"]|['"]$/g, '');
          if (clean) covers.push(clean);
        }
      }
    }
  }
  return { syncedCommit, covers };
}

function isSafeCommitRef(ref) {
  if (!ref || typeof ref !== 'string') return false;
  if (ref.startsWith('-') || ref.includes('..') || /[\s\x00-\x1f~^:?*[\]\\]/.test(ref)) {
    return false;
  }
  return SAFE_COMMIT_RE.test(ref);
}

function detectVerifyDrift(root, findings) {
  const ystackDir = path.join(root, '.ystack');
  if (!fs.existsSync(ystackDir) || !fs.lstatSync(ystackDir).isDirectory()) return;

  const realRoot = fs.realpathSync(root);

  for (const ent of fs.readdirSync(ystackDir, { withFileTypes: true })) {
    if (!ent.isDirectory() || !ent.name.startsWith('verify-')) continue;
    const skillPath = path.join(ystackDir, ent.name, 'SKILL.md');
    if (!fs.existsSync(skillPath)) continue;

    const relSkill = path.relative(root, skillPath);
    const parsed = parseVerifyFrontmatter(fs.readFileSync(skillPath, 'utf8'));
    if (!parsed || (parsed.covers.length === 0 && !parsed.syncedCommit)) continue;

    if (parsed.covers.length === 0) {
      findings.push({
        category: 'verify-drift',
        severity: 'warn',
        path: relSkill,
        autoCleanable: false,
        message: 'Verify skill declares synced_commit without covers paths'
      });
      continue;
    }

    let invalidCover = null;
    for (const cov of parsed.covers) {
      if (!cov || cov.startsWith('-') || path.isAbsolute(cov)) {
        invalidCover = cov;
        break;
      }
      const resolved = path.resolve(realRoot, cov);
      if (resolved !== realRoot && !resolved.startsWith(realRoot + path.sep)) {
        invalidCover = cov;
        break;
      }
      if (fs.existsSync(resolved)) {
        const realTarget = fs.realpathSync(resolved);
        if (realTarget !== realRoot && !realTarget.startsWith(realRoot + path.sep)) {
          invalidCover = cov;
          break;
        }
      }
    }
    if (invalidCover !== null) {
      findings.push({
        category: 'verify-drift',
        severity: 'error',
        path: relSkill,
        autoCleanable: false,
        message: `Path traversal or invalid covers entry rejected: "${invalidCover}"`
      });
      continue;
    }

    if (!parsed.syncedCommit) {
      findings.push({
        category: 'verify-drift',
        severity: 'warn',
        path: relSkill,
        autoCleanable: false,
        message: 'Verify skill declares covers without synced_commit anchor'
      });
      continue;
    }

    if (!isSafeCommitRef(parsed.syncedCommit)) {
      findings.push({
        category: 'verify-drift',
        severity: 'error',
        path: relSkill,
        autoCleanable: false,
        message: `Unsafe or invalid synced_commit ref rejected: "${parsed.syncedCommit}"`
      });
      continue;
    }

    try {
      execFileSync('git', ['-C', root, 'rev-parse', '--verify', '--quiet', `${parsed.syncedCommit}^{commit}`], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore']
      });
    } catch {
      findings.push({
        category: 'verify-drift',
        severity: 'warn',
        path: relSkill,
        autoCleanable: false,
        message: `Invalid or unknown synced_commit "${parsed.syncedCommit}"`
      });
      continue;
    }

    try {
      const diffOut = execFileSync(
        'git',
        ['-C', root, 'diff', '--name-only', `${parsed.syncedCommit}..HEAD`, '--', ...parsed.covers],
        { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }
      ).trim();
      if (diffOut) {
        const changed = diffOut.split(/\r?\n/).filter(Boolean);
        findings.push({
          category: 'verify-drift',
          severity: 'warn',
          path: relSkill,
          autoCleanable: false,
          message: `Covered file(s) changed since ${parsed.syncedCommit.slice(0, 7)}: ${changed.join(', ')}`
        });
      }
    } catch (err) {
      findings.push({
        category: 'verify-drift',
        severity: 'warn',
        path: relSkill,
        autoCleanable: false,
        message: `Failed to check git diff for covers: ${err.message}`
      });
    }
  }
}

function isInsideRealDir(candidateParent, realBase) {
  const realParent = fs.realpathSync(candidateParent);
  return realParent === realBase || realParent.startsWith(realBase + path.sep);
}

function detectStaleLocalArtifacts(root, apply, findings, applied) {
  const ystackDir = path.join(root, '.ystack');
  if (!fs.existsSync(ystackDir)) return;
  const ystat = fs.lstatSync(ystackDir);
  if (!ystat.isDirectory() || ystat.isSymbolicLink()) return;

  const realYstack = fs.realpathSync(ystackDir);

  for (const ent of walkDirNoFollow(ystackDir, new Set(['.git']))) {
    const rel = path.relative(root, ent.path);
    if (ent.isSymlink) {
      if (!fs.existsSync(ent.path)) {
        findings.push({
          category: 'stale-local-artifacts',
          severity: 'warn',
          path: rel,
          autoCleanable: true,
          message: 'Broken symlink inside .ystack/'
        });
        if (apply && isInsideRealDir(path.dirname(ent.path), realYstack)) {
          fs.unlinkSync(ent.path);
          applied.push({ category: 'stale-local-artifacts', path: rel, action: 'Unlinked broken symlink' });
        }
      }
      continue;
    }
    if (ent.isFile && (ent.path.endsWith('.tmp') || ent.path.endsWith('.bak')) && ent.size === 0) {
      findings.push({
        category: 'stale-local-artifacts',
        severity: 'warn',
        path: rel,
        autoCleanable: true,
        message: 'Zero-byte scratch file inside .ystack/'
      });
      if (apply && isInsideRealDir(path.dirname(ent.path), realYstack)) {
        fs.unlinkSync(ent.path);
        applied.push({ category: 'stale-local-artifacts', path: rel, action: 'Deleted zero-byte scratch file' });
      }
    }
  }
}

function validateHygieneConfig(hygieneCfg, findings) {
  let maxActive = 30;
  let intervalDays = 90;

  if (Object.hasOwn(hygieneCfg, 'maxActiveInsights') && hygieneCfg.maxActiveInsights !== undefined) {
    const v = hygieneCfg.maxActiveInsights;
    if (typeof v !== 'number' || !Number.isInteger(v) || v < 1) {
      findings.push({
        category: 'invalid-hygiene-config',
        severity: 'error',
        path: '.ystack.json',
        autoCleanable: false,
        message: `Invalid hygiene.maxActiveInsights (${JSON.stringify(v)}): expected positive integer >= 1`
      });
      maxActive = null;
    } else {
      maxActive = v;
    }
  }

  if (Object.hasOwn(hygieneCfg, 'renewalIntervalDays') && hygieneCfg.renewalIntervalDays !== undefined) {
    const v = hygieneCfg.renewalIntervalDays;
    if (typeof v !== 'number' || !Number.isInteger(v) || v < 1) {
      findings.push({
        category: 'invalid-hygiene-config',
        severity: 'error',
        path: '.ystack.json',
        autoCleanable: false,
        message: `Invalid hygiene.renewalIntervalDays (${JSON.stringify(v)}): expected positive integer >= 1`
      });
      intervalDays = null;
    } else {
      intervalDays = v;
    }
  }

  return { maxActive, intervalDays };
}

function detectRenewalOverdue(hygieneCfg, intervalDays, todayDate, findings) {
  if (!hygieneCfg) return;
  const anchorField = (hygieneCfg.lastEvaluatedAt !== undefined && hygieneCfg.lastEvaluatedAt !== null)
    ? 'lastEvaluatedAt'
    : ((hygieneCfg.initializedAt !== undefined && hygieneCfg.initializedAt !== null) ? 'initializedAt' : null);
  if (!anchorField) return;

  const rawDate = String(hygieneCfg[anchorField]).trim();
  const parsed = parseStrictIsoDate(rawDate);
  if (!parsed) {
    findings.push({
      category: 'renewal-overdue',
      severity: 'error',
      path: '.ystack.json',
      autoCleanable: false,
      message: `Malformed or invalid calendar date in hygiene.${anchorField} "${rawDate}" (expected YYYY-MM-DD)`
    });
    return;
  }
  if (intervalDays === null) return;

  const todayUtc = new Date(`${todayDate.toISOString().slice(0, 10)}T00:00:00Z`);
  const ageDays = Math.floor((todayUtc.getTime() - parsed.getTime()) / 86400000);
  if (ageDays > intervalDays) {
    findings.push({
      category: 'renewal-overdue',
      severity: 'warn',
      path: '.ystack.json',
      autoCleanable: false,
      message: `Expiring best-practices renewal overdue (${ageDays} days since ${anchorField} ${rawDate}, interval ${intervalDays} days) — run ystack eval & templates/renewal-checklist.md`
    });
  }
}

function detectLowUtilitySkills(userHome, findings) {
  const summary = summarizeSkillUtility({ homeDir: userHome });
  for (const s of summary.lowUtility) {
    findings.push({
      category: 'low-utility-skill',
      severity: 'warn',
      path: 'events.jsonl',
      autoCleanable: false,
      message: `Skill "${s.skill}" has high override/friction rate (${s.negative}/${s.total} = ${Math.round(s.negativeRatio * 100)}%) — consider pruning or tightening`
    });
  }
}

function runAuditPass(root, hygieneCfg, todayDate, apply, applied, userHome) {
  const findings = [];
  const { maxActive, intervalDays } = validateHygieneConfig(hygieneCfg, findings);
  detectOrphans(root, findings);
  detectInsightsHygiene(root, maxActive, apply, findings, applied);
  detectVerifyDrift(root, findings);
  detectStaleLocalArtifacts(root, apply, findings, applied);
  detectRenewalOverdue(hygieneCfg, intervalDays, todayDate, findings);
  detectLowUtilitySkills(userHome, findings);
  return findings;
}

export function runPrune(targetDir, options = {}) {
  const root = path.resolve(targetDir);
  if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) {
    throw new Error(`Target directory does not exist or is not a directory: ${root}`);
  }

  let todayDate = new Date();
  if (options.asOf !== undefined && options.asOf !== null) {
    const parsedAsOf = parseStrictIsoDate(options.asOf);
    if (!parsedAsOf) {
      throw new Error(`Invalid --as-of date "${options.asOf}" (expected valid YYYY-MM-DD)`);
    }
    todayDate = parsedAsOf;
  }

  const apply = Boolean(options.apply);
  const strict = Boolean(options.strict);
  const applied = [];
  const configErrors = [];

  let hygieneCfg = {};
  const projectCfgPath = path.join(root, '.ystack.json');
  if (fs.existsSync(projectCfgPath)) {
    try {
      const cfg = JSON.parse(fs.readFileSync(projectCfgPath, 'utf8'));
      hygieneCfg = cfg.hygiene || {};
    } catch (err) {
      configErrors.push({
        category: 'config',
        severity: 'error',
        path: '.ystack.json',
        autoCleanable: false,
        message: `Invalid .ystack.json: ${err.message}`
      });
    }
  }

  let findings;
  if (apply) {
    // Bounded 2-pass fixpoint so chained deletions (e.g. a-link -> z.tmp) are fully cleaned
    for (let pass = 0; pass < 2; pass += 1) {
      const beforeApplied = applied.length;
      runAuditPass(root, hygieneCfg, todayDate, true, applied, options.userHome);
      if (applied.length === beforeApplied) break;
    }
    // Final read-only re-audit pass strictly from actual post-mutation disk state
    findings = [...configErrors, ...runAuditPass(root, hygieneCfg, todayDate, false, [], options.userHome)];
  } else {
    findings = [...configErrors, ...runAuditPass(root, hygieneCfg, todayDate, false, applied, options.userHome)];
  }

  const hasErrors = findings.some((f) => f.severity === 'error');
  const ok = !hasErrors && (!strict || findings.length === 0);

  return {
    ok,
    dir: root,
    apply,
    strict,
    findings,
    remainingCount: findings.length,
    applied
  };
}
