import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

export const DEFAULT_SENSITIVE_PATHS = [
  'auth/',
  'rbac/',
  'billing/',
  'payment',
  'payout',
  'migrations/',
  'schema.sql',
  'secrets/',
  '.env',
  'security/'
];

export const DEFAULT_REVIEW_CONFIG = {
  strategy: 'static-first-cross-family-pool',
  crossFamilyPool: ['codex', 'claude'],
  selectionPolicy: 'quota-aware-free-choice',
  adversarialSecurityHarness: 'antigravity',
  maxReworkRounds: 2
};

export function loadProjectConfig(dir) {
  const cfgPath = path.join(dir, '.ystack.json');
  if (!fs.existsSync(cfgPath)) return null;
  const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
  return {
    ...parsed,
    review: {
      ...DEFAULT_REVIEW_CONFIG,
      ...(parsed.review && typeof parsed.review === 'object' ? parsed.review : {})
    }
  };
}

export function listActiveTasks(dir) {
  const activeRoot = path.join(dir, '.ystack', 'active');
  if (!fs.existsSync(activeRoot)) return [];
  const entries = fs.readdirSync(activeRoot, { withFileTypes: true });
  const tasks = [];
  for (const ent of entries) {
    if (!ent.isDirectory()) continue;
    const statePath = path.join(activeRoot, ent.name, 'state.json');
    if (fs.existsSync(statePath)) {
      try {
        const state = JSON.parse(fs.readFileSync(statePath, 'utf8'));
        tasks.push({ slug: ent.name, ...state });
      } catch {
        tasks.push({ slug: ent.name, status: 'InvalidState', epistemic: 'Unverified' });
      }
    } else {
      tasks.push({ slug: ent.name, status: 'In-Progress', epistemic: 'WIP' });
    }
  }
  return tasks;
}

export function inspectGitDiff(dir) {
  try {
    const inside = execFileSync('git', ['-C', dir, 'rev-parse', '--is-inside-work-tree'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore']
    }).trim();
    if (inside !== 'true') {
      return { isGit: false, files: [], added: 0, deleted: 0, netLines: 0 };
    }
  } catch {
    return { isGit: false, files: [], added: 0, deleted: 0, netLines: 0 };
  }

  const fileSet = new Set();
  let added = 0;
  let deleted = 0;

  const parseNumstat = (out) => {
    for (const line of out.split('\n')) {
      if (!line.trim()) continue;
      const parts = line.split('\t');
      if (parts.length < 3) continue;
      const [a, d, f] = parts;
      if (a !== '-') added += Number(a) || 0;
      if (d !== '-') deleted += Number(d) || 0;
      if (f) fileSet.add(f.trim());
    }
  };

  try {
    parseNumstat(execFileSync('git', ['-C', dir, 'diff', '--numstat'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }));
    parseNumstat(execFileSync('git', ['-C', dir, 'diff', '--cached', '--numstat'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }));
    const untracked = execFileSync('git', ['-C', dir, 'ls-files', '--others', '--exclude-standard'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore']
    });
    for (const f of untracked.split('\n')) {
      if (f.trim()) fileSet.add(f.trim());
    }
  } catch {
    // Ignore git diff errors on unborn repos
  }

  const files = [...fileSet].sort();
  return {
    isGit: true,
    files,
    added,
    deleted,
    netLines: added + deleted
  };
}

export function computeLane(diff, extraSensitivePatterns = []) {
  const sensitivePatterns = [...new Set([...DEFAULT_SENSITIVE_PATHS, ...(extraSensitivePatterns || [])])];
  const sensitiveHits = [];
  for (const file of diff.files) {
    const norm = file.replace(/\\/g, '/').toLowerCase();
    for (const pat of sensitivePatterns) {
      const p = pat.toLowerCase();
      if (norm.includes(p)) {
        sensitiveHits.push(file);
        break;
      }
    }
  }

  if (sensitiveHits.length > 0) {
    return {
      lane: 'full',
      autoEscalated: true,
      reason: `sensitive path touched (${sensitiveHits.slice(0, 3).join(', ')})`,
      sensitiveHits
    };
  }

  if (diff.files.length >= 6 || diff.netLines > 250) {
    return {
      lane: 'full',
      autoEscalated: true,
      reason: `broad scope (${diff.files.length} files, ${diff.netLines} lines)`,
      sensitiveHits: []
    };
  }

  if (diff.files.length > 2 || diff.netLines > 80) {
    return {
      lane: 'standard',
      autoEscalated: diff.files.length > 2,
      reason: `scoped change (${diff.files.length} files, ${diff.netLines} lines)`,
      sensitiveHits: []
    };
  }

  return {
    lane: 'fast',
    autoEscalated: false,
    reason: diff.files.length === 0 ? 'clean working tree' : `small change (${diff.files.length} files, ${diff.netLines} lines)`,
    sensitiveHits: []
  };
}

export function detectStackProfile(dir) {
  const has = (rel) => fs.existsSync(path.join(dir, rel));
  if (has('app.json') || has('app.config.ts') || has('app.config.js')) {
    return 'mobile';
  }
  const pkgPath = path.join(dir, 'package.json');
  if (fs.existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
      const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
      if (deps.expo || deps['react-native']) return 'mobile';
      if (deps.next || deps.react || deps.vite || deps.vue || deps.svelte || deps.astro) return 'web';
    } catch {
      // ignore malformed package.json
    }
  }
  return 'cli';
}
