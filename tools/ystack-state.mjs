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

export const VALID_SLUG_RE = /^[a-z0-9][a-z0-9-]{0,63}$/;
export const VALID_LANES = new Set(['fast', 'standard', 'full']);
export const VALID_PHASES = new Set(['intake', 'research', 'plan', 'build', 'verify', 'review', 'ship']);

export function validateTaskSlug(slug) {
  if (typeof slug !== 'string' || !VALID_SLUG_RE.test(slug)) {
    throw new Error(`Invalid task slug "${slug}": must match ${VALID_SLUG_RE}`);
  }
  return slug;
}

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

function taskStatePath(dir, slug) {
  validateTaskSlug(slug);
  return path.join(path.resolve(dir), '.ystack', 'active', slug, 'state.json');
}

export function startTask(dir, { slug, lane = 'standard', doneMeans }) {
  validateTaskSlug(slug);
  if (!VALID_LANES.has(lane)) {
    throw new Error(`Invalid lane "${lane}". Expected one of: ${[...VALID_LANES].join(', ')}`);
  }
  const cleanDone = String(doneMeans ?? '').trim();
  if (!cleanDone) {
    throw new Error('Task requires non-empty --done acceptance criteria');
  }
  const statePath = taskStatePath(dir, slug);
  if (fs.existsSync(statePath)) {
    throw new Error(`Active task "${slug}" already exists at ${statePath}`);
  }
  const now = new Date().toISOString();
  const state = {
    schemaVersion: 1,
    slug,
    lane,
    phase: 'intake',
    status: 'In-Progress',
    epistemic: 'WIP',
    doneMeans: cleanDone,
    reworkRound: 0,
    startedAt: now,
    updatedAt: now
  };
  fs.mkdirSync(path.dirname(statePath), { recursive: true });
  fs.writeFileSync(statePath, `${JSON.stringify(state, null, 2)}\n`, 'utf8');
  return { statePath, state };
}

export function updateTask(dir, { slug, phase }) {
  validateTaskSlug(slug);
  if (!VALID_PHASES.has(phase)) {
    throw new Error(`Invalid phase "${phase}". Expected one of: ${[...VALID_PHASES].join(', ')}`);
  }
  const statePath = taskStatePath(dir, slug);
  if (!fs.existsSync(statePath)) {
    throw new Error(`Active task "${slug}" not found at ${statePath}`);
  }
  const state = JSON.parse(fs.readFileSync(statePath, 'utf8'));
  state.phase = phase;
  state.updatedAt = new Date().toISOString();
  fs.writeFileSync(statePath, `${JSON.stringify(state, null, 2)}\n`, 'utf8');
  return { statePath, state };
}

export function doneTask(dir, { slug }) {
  validateTaskSlug(slug);
  const statePath = taskStatePath(dir, slug);
  if (!fs.existsSync(statePath)) {
    throw new Error(`Active task "${slug}" not found at ${statePath}`);
  }
  const state = JSON.parse(fs.readFileSync(statePath, 'utf8'));
  state.status = 'done';
  state.epistemic = 'Final';
  state.completedAt = new Date().toISOString();
  state.updatedAt = state.completedAt;
  fs.unlinkSync(statePath);
  try {
    fs.rmdirSync(path.dirname(statePath));
  } catch (err) {
    if (err.code !== 'ENOTEMPTY' && err.code !== 'EEXIST') throw err;
  }
  return { slug, state };
}

export const MAX_HANDOFF_BYTES = 3072;

export function createHandoff(dir, slug) {
  validateTaskSlug(slug);
  const root = path.resolve(dir);
  const statePath = taskStatePath(root, slug);
  if (!fs.existsSync(statePath)) {
    throw new Error(`Active task "${slug}" not found at ${statePath}`);
  }
  const state = JSON.parse(fs.readFileSync(statePath, 'utf8'));
  const cfg = loadProjectConfig(root);
  const review = cfg?.review || DEFAULT_REVIEW_CONFIG;
  const maxRounds = Number.isInteger(review.maxReworkRounds) && review.maxReworkRounds >= 1
    ? review.maxReworkRounds
    : 2;

  const nextRound = (Number(state.reworkRound) || 0) + 1;
  if (nextRound > maxRounds) {
    throw new Error(
      `Escalation required: task "${slug}" exceeded max rework rounds (${nextRound} > ${maxRounds}). Stop ping-ponging and review root cause or discuss structural refactor.`
    );
  }

  const diff = inspectGitDiff(root);
  const packet = {
    slug: state.slug,
    lane: state.lane,
    phase: 'review',
    doneMeans: String(state.doneMeans || ''),
    reworkRound: nextRound,
    maxReworkRounds: maxRounds,
    review,
    diff: {
      isGit: diff.isGit,
      files: diff.files.slice(0, 20),
      totalFiles: diff.files.length,
      netLines: diff.netLines
    }
  };

  const measure = () => Buffer.byteLength(JSON.stringify(packet), 'utf8');
  let bytes = measure();

  // Truncate variable-length fields to strictly fit <= 3,072 UTF-8 bytes BEFORE persisting state
  if (bytes > MAX_HANDOFF_BYTES && packet.diff.files.length > 5) {
    packet.diff.files = packet.diff.files.slice(0, 5);
    bytes = measure();
  }
  if (bytes > MAX_HANDOFF_BYTES && packet.diff.files.length > 0) {
    packet.diff.files = [];
    bytes = measure();
  }
  if (bytes > MAX_HANDOFF_BYTES && packet.doneMeans.length > 32) {
    let lo = 0;
    let hi = packet.doneMeans.length;
    const orig = packet.doneMeans;
    while (lo < hi) {
      const mid = Math.ceil((lo + hi) / 2);
      packet.doneMeans = `${orig.slice(0, mid)}...`;
      if (measure() <= MAX_HANDOFF_BYTES) lo = mid;
      else hi = mid - 1;
    }
    packet.doneMeans = lo > 0 ? `${orig.slice(0, lo)}...` : '';
    bytes = measure();
  }

  if (bytes > MAX_HANDOFF_BYTES) {
    throw new Error(`Handoff packet (${bytes} B) exceeds strict ${MAX_HANDOFF_BYTES} B limit even after truncation; reworkRound not incremented`);
  }

  // Persist state.json ONLY after serialized packet passes <= 3,072 B
  state.reworkRound = nextRound;
  state.phase = 'review';
  state.updatedAt = new Date().toISOString();
  fs.writeFileSync(statePath, `${JSON.stringify(state, null, 2)}\n`, 'utf8');

  return { packet, bytes };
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
    return 'cli';
  }
  if (has('pyproject.toml') || has('go.mod') || has('Cargo.toml')) {
    return 'cli';
  }
  // Non-code docs/decks/research folders detect "knowledge"
  if (fs.existsSync(dir) && fs.statSync(dir).isDirectory()) {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      if (ent.isFile() && /\.(?:md|pptx|pdf|csv)$/i.test(ent.name)) {
        return 'knowledge';
      }
    }
  }
  return 'cli';
}
