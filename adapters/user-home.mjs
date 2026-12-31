import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { validateSkillName } from './project-symlinks.mjs';

export const VALID_NOTE_KINDS = new Set(['habit', 'preference', 'anti-pattern', 'friction', 'lexicon']);
export const VALID_OUTCOMES = new Set(['used', 'overridden', 'friction']);
export const VALID_RECAP_SCOPE_RE = /^[a-z0-9][a-z0-9-]{0,31}$/;
const STRICT_ISO8601_RE = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,3}))?(Z|([+-])(\d{2}):(\d{2}))$/;

function isPlainObject(v) {
  return Boolean(v) && typeof v === 'object' && !Array.isArray(v);
}

export function parseStrictIsoTimestamp(rawAt) {
  const s = String(rawAt ?? '').trim();
  const m = s.match(STRICT_ISO8601_RE);
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  const hour = Number(m[4]);
  const minute = Number(m[5]);
  const second = Number(m[6]);
  if (month < 1 || month > 12 || day < 1 || day > 31 || hour > 23 || minute > 59 || second > 59) {
    return null;
  }
  if (m[9]) {
    const offH = Number(m[10]);
    const offM = Number(m[11]);
    if (offH > 23 || offM > 59) return null;
  }
  const cal = new Date(Date.UTC(year, month - 1, day));
  if (cal.getUTCFullYear() !== year || cal.getUTCMonth() !== month - 1 || cal.getUTCDate() !== day) {
    return null;
  }
  const parsed = new Date(s);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString();
}

export function validateRecapScope(scope = 'default') {
  const s = String(scope ?? '').trim();
  if (!VALID_RECAP_SCOPE_RE.test(s)) {
    throw new Error(`Invalid recap scope "${scope}": must match ${VALID_RECAP_SCOPE_RE}`);
  }
  return s;
}

export function readRecapWatermark({ scope = 'default', homeDir } = {}) {
  const cleanScope = validateRecapScope(scope);
  const dir = resolveUserHome(homeDir);
  const statePath = path.join(dir, 'recap-state.json');
  if (!fs.existsSync(statePath)) {
    return { scope: cleanScope, lastRecapAt: null, statePath };
  }
  try {
    const raw = JSON.parse(fs.readFileSync(statePath, 'utf8'));
    if (!isPlainObject(raw) || !isPlainObject(raw.scopes)) {
      return { scope: cleanScope, lastRecapAt: null, statePath };
    }
    const entry = raw.scopes[cleanScope];
    const lastRecapAt = isPlainObject(entry) && typeof entry.lastRecapAt === 'string'
      ? entry.lastRecapAt
      : null;
    return { scope: cleanScope, lastRecapAt, statePath };
  } catch {
    return { scope: cleanScope, lastRecapAt: null, statePath };
  }
}

export function setRecapWatermark({ scope = 'default', at, homeDir } = {}) {
  const cleanScope = validateRecapScope(scope);
  let iso;
  if (at !== undefined && at !== null) {
    const parsedIso = parseStrictIsoTimestamp(at);
    if (!parsedIso) {
      throw new Error(`Invalid --at timestamp "${at}": expected valid ISO-8601 timestamp (YYYY-MM-DDTHH:MM:SSZ)`);
    }
    iso = parsedIso;
  } else {
    iso = new Date().toISOString();
  }
  const dir = resolveUserHome(homeDir);
  fs.mkdirSync(dir, { recursive: true });
  const statePath = path.join(dir, 'recap-state.json');
  let state = { scopes: {} };
  let recoveredFromCorrupt = false;
  let backupPath = null;

  if (fs.existsSync(statePath)) {
    let valid = false;
    try {
      const existing = JSON.parse(fs.readFileSync(statePath, 'utf8'));
      if (isPlainObject(existing) && isPlainObject(existing.scopes)) {
        state = { ...existing, scopes: { ...existing.scopes } };
        valid = true;
      }
    } catch {
      valid = false;
    }
    if (!valid) {
      const stamp = new Date().toISOString().replace(/[:.]/g, '-');
      backupPath = path.join(dir, `recap-state.corrupt-${stamp}.json`);
      fs.copyFileSync(statePath, backupPath);
      recoveredFromCorrupt = true;
      state = { scopes: {} };
    }
  }
  state.scopes[cleanScope] = { lastRecapAt: iso };
  fs.writeFileSync(statePath, `${JSON.stringify(state, null, 2)}\n`, 'utf8');
  return {
    scope: cleanScope,
    lastRecapAt: iso,
    statePath,
    ...(recoveredFromCorrupt ? { recoveredFromCorrupt: true, backupPath } : {})
  };
}

export function resolveUserHome(homeDir) {
  if (typeof homeDir === 'string' && homeDir.trim()) {
    return path.resolve(homeDir);
  }
  if (process.env.YSTACK_HOME && process.env.YSTACK_HOME.trim()) {
    return path.resolve(process.env.YSTACK_HOME);
  }
  return path.join(os.homedir(), '.ystack');
}

function readJsonl(filePath) {
  if (!fs.existsSync(filePath)) return [];
  const raw = fs.readFileSync(filePath, 'utf8');
  const rows = [];
  for (const line of raw.split(/\r?\n/)) {
    if (!line.trim()) continue;
    try {
      rows.push(JSON.parse(line));
    } catch {
      // skip malformed line safely
    }
  }
  return rows;
}

export function appendUserNote({ kind, text, homeDir } = {}) {
  if (!VALID_NOTE_KINDS.has(kind)) {
    throw new Error(`Invalid note kind "${kind}". Expected one of: ${[...VALID_NOTE_KINDS].join(', ')}`);
  }
  const clean = String(text ?? '').replace(/[\x00-\x1f\x7f]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!clean) {
    throw new Error('Note --text must contain non-empty printable characters');
  }
  const dir = resolveUserHome(homeDir);
  fs.mkdirSync(dir, { recursive: true });
  const row = { kind, text: clean, ts: new Date().toISOString() };
  const dest = path.join(dir, 'notes.jsonl');
  fs.appendFileSync(dest, `${JSON.stringify(row)}\n`, 'utf8');
  return { dest, row };
}

export function readCompactHabits({ homeDir, maxBytes = 200 } = {}) {
  const dir = resolveUserHome(homeDir);
  const rows = readJsonl(path.join(dir, 'notes.jsonl'));
  if (rows.length === 0) return [];

  const selected = [];
  let usedBytes = 0;

  for (let i = rows.length - 1; i >= 0; i -= 1) {
    const r = rows[i];
    if (!r || (r.kind !== 'habit' && r.kind !== 'preference') || typeof r.text !== 'string') continue;
    const entry = `[${r.kind}] ${r.text}`;
    const bytes = Buffer.byteLength(entry, 'utf8');
    if (usedBytes + bytes > maxBytes) {
      if (selected.length === 0 && maxBytes > 12) {
        let trimmed = entry;
        while (trimmed.length > 4 && Buffer.byteLength(`${trimmed}...`, 'utf8') > maxBytes) {
          trimmed = trimmed.slice(0, -1).trimEnd();
        }
        selected.push(`${trimmed}...`);
      }
      break;
    }
    selected.push(entry);
    usedBytes += bytes;
  }

  return selected;
}

export function logSkillEvent({ skill, outcome, homeDir } = {}) {
  validateSkillName(skill);
  if (!VALID_OUTCOMES.has(outcome)) {
    throw new Error(`Invalid outcome "${outcome}". Expected one of: ${[...VALID_OUTCOMES].join(', ')}`);
  }
  const dir = resolveUserHome(homeDir);
  fs.mkdirSync(dir, { recursive: true });
  const row = { skill, outcome, ts: new Date().toISOString() };
  const dest = path.join(dir, 'events.jsonl');
  fs.appendFileSync(dest, `${JSON.stringify(row)}\n`, 'utf8');
  return { dest, row };
}

export function summarizeSkillUtility({ homeDir } = {}) {
  const dir = resolveUserHome(homeDir);
  const rows = readJsonl(path.join(dir, 'events.jsonl'));
  const stats = new Map();

  for (const r of rows) {
    if (!r || typeof r.skill !== 'string' || !VALID_OUTCOMES.has(r.outcome)) continue;
    if (!stats.has(r.skill)) {
      stats.set(r.skill, { skill: r.skill, used: 0, overridden: 0, friction: 0, total: 0 });
    }
    const entry = stats.get(r.skill);
    entry[r.outcome] += 1;
    entry.total += 1;
  }

  const skills = [];
  const lowUtility = [];

  for (const entry of stats.values()) {
    const negative = entry.overridden + entry.friction;
    const negativeRatio = entry.total > 0 ? negative / entry.total : 0;
    const isLowUtility = negative >= 3 && negativeRatio >= 0.5;
    const summary = { ...entry, negative, negativeRatio: Number(negativeRatio.toFixed(2)), lowUtility: isLowUtility };
    skills.push(summary);
    if (isLowUtility) lowUtility.push(summary);
  }

  skills.sort((a, b) => a.skill.localeCompare(b.skill));
  lowUtility.sort((a, b) => a.skill.localeCompare(b.skill));

  return {
    homeDir: dir,
    totalEvents: rows.length,
    skills,
    lowUtility
  };
}
