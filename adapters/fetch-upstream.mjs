import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { vetDirectory } from './vet-upstream.mjs';
import { assertNotForbiddenTarget, validateSkillName } from './project-symlinks.mjs';

const COMMIT_SHA_RE = /^[0-9a-f]{40}$/;
const GITHUB_SLUG_RE = /^[A-Za-z0-9_.-]+$/;
export const MAX_FETCH_BYTES = 512 * 1024;

export async function readResponseTextBounded(resp, maxBytes = MAX_FETCH_BYTES) {
  const clHeader = resp.headers?.get?.('content-length');
  if (clHeader !== null && clHeader !== undefined && clHeader !== '') {
    const declared = Number(clHeader);
    if (Number.isFinite(declared) && declared > maxBytes) {
      if (resp.body?.cancel) await resp.body.cancel();
      throw new Error(`Remote response Content-Length (${declared} bytes) exceeds max size ${maxBytes} bytes`);
    }
  }

  if (!resp.body || typeof resp.body.getReader !== 'function') {
    const text = await resp.text();
    if (Buffer.byteLength(text, 'utf8') > maxBytes) {
      throw new Error(`Remote response exceeds max size ${maxBytes} bytes`);
    }
    return text;
  }

  const reader = resp.body.getReader();
  const chunks = [];
  let total = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunk = value instanceof Uint8Array ? value : Buffer.from(value);
      total += chunk.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        throw new Error(`Remote response stream exceeds max size ${maxBytes} bytes`);
      }
      chunks.push(chunk);
    }
  } finally {
    reader.releaseLock();
  }

  return Buffer.concat(chunks, total).toString('utf8');
}

export function validateRawPath(rawPath) {
  const s = String(rawPath || '');
  if (!s || s.startsWith('/') || /[\\?#%]/.test(s)) {
    throw new Error(`Invalid rawPath "${rawPath}": must be a clean relative POSIX path`);
  }
  const segments = s.split('/');
  for (const seg of segments) {
    if (!seg || seg === '.' || seg === '..') {
      throw new Error(`Invalid rawPath segment in "${rawPath}"`);
    }
  }
  return segments.join('/');
}

function buildRawGitHubUrl(repoUrl, commit, rawPath) {
  const m = String(repoUrl || '').match(/^https:\/\/github\.com\/([^/]+)\/([^/]+?)(?:\.git)?\/?$/);
  if (!m || !GITHUB_SLUG_RE.test(m[1]) || !GITHUB_SLUG_RE.test(m[2])) {
    throw new Error(`Unsupported or unsafe upstream repo URL: ${repoUrl}`);
  }
  const cleanPath = validateRawPath(rawPath);
  return `https://raw.githubusercontent.com/${m[1]}/${m[2]}/${commit}/${cleanPath}`;
}

export async function fetchUpstreams(repoRoot, options = {}) {
  const root = path.resolve(repoRoot);
  const dryRun = Boolean(options.dryRun);
  const skillFilter = typeof options.skill === 'string' ? options.skill.trim() : null;
  const localFixture = typeof options.localFixture === 'string' ? path.resolve(options.localFixture) : null;
  const cacheDir = options.cacheDir
    ? path.resolve(options.cacheDir)
    : path.join(root, '.ystack', 'upstream-cache');

  assertNotForbiddenTarget(cacheDir);

  const lockPath = path.join(root, 'ystack.lock.json');
  if (!fs.existsSync(lockPath)) {
    throw new Error(`Missing ystack.lock.json at ${lockPath}`);
  }

  const lock = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
  const plan = [];

  for (const [upstreamName, entry] of Object.entries(lock.upstreams || {})) {
    if (entry.verified !== true || !COMMIT_SHA_RE.test(String(entry.commit || ''))) {
      throw new Error(`Refusing unpinned or unverified upstream "${upstreamName}": verified=true and exact 40-hex commit SHA are required`);
    }
    for (const sk of entry.skills || []) {
      validateSkillName(sk.name);
      if (skillFilter && sk.name !== skillFilter) continue;
      const cleanRawPath = validateRawPath(sk.rawPath || `skills/${sk.name}/SKILL.md`);
      const dest = path.join(cacheDir, sk.name, 'SKILL.md');
      assertNotForbiddenTarget(dest);
      plan.push({
        upstream: upstreamName,
        repo: entry.repo,
        license: entry.license,
        commit: entry.commit,
        skill: sk.name,
        rawPath: cleanRawPath,
        dest
      });
    }
  }

  if (skillFilter && plan.length === 0) {
    throw new Error(`Skill "${skillFilter}" not found in ystack.lock.json`);
  }

  const results = [];
  for (const item of plan) {
    const sourceUrl = localFixture
      ? localFixture
      : buildRawGitHubUrl(item.repo, item.commit, item.rawPath);

    if (dryRun) {
      results.push({ ...item, source: sourceUrl, status: 'dry-run' });
      continue;
    }

    let content;
    if (localFixture) {
      const realFixtureRoot = fs.realpathSync(localFixture);
      const candidates = [
        path.join(localFixture, item.rawPath),
        path.join(localFixture, item.skill, 'SKILL.md'),
        path.join(localFixture, 'SKILL.md')
      ];
      const found = candidates.find((p) => fs.existsSync(p) && fs.statSync(p).isFile());
      if (!found) {
        throw new Error(`Local fixture missing SKILL.md for "${item.skill}" under ${localFixture}`);
      }
      const realFound = fs.realpathSync(found);
      if (realFound !== realFixtureRoot && !realFound.startsWith(realFixtureRoot + path.sep)) {
        throw new Error(`Refusing local fixture symlink escape outside "${localFixture}": ${found}`);
      }
      content = fs.readFileSync(realFound, 'utf8');
    } else {
      const resp = await fetch(sourceUrl, {
        redirect: 'error',
        signal: AbortSignal.timeout(15000)
      });
      if (!resp.ok) {
        throw new Error(`Failed to fetch ${sourceUrl}: HTTP ${resp.status}`);
      }
      content = await readResponseTextBounded(resp, MAX_FETCH_BYTES);
    }

    if (Buffer.byteLength(content, 'utf8') > MAX_FETCH_BYTES) {
      throw new Error(`Fetched skill "${item.skill}" exceeds max size ${MAX_FETCH_BYTES} bytes`);
    }

    // Vet in isolated staging directory BEFORE writing to upstream cache
    const stageDir = fs.mkdtempSync(path.join(os.tmpdir(), `ystack-fetch-${item.skill}-`));
    try {
      fs.writeFileSync(path.join(stageDir, 'package.json'), JSON.stringify({ name: item.skill, license: item.license }));
      fs.writeFileSync(path.join(stageDir, 'SKILL.md'), content, 'utf8');
      const vetRes = vetDirectory(stageDir);
      if (!vetRes.ok) {
        const reasons = vetRes.findings.map((f) => `[${f.gate}] ${f.message}`).join('; ');
        throw new Error(`Supply-chain vet rejected fetched skill "${item.skill}": ${reasons}`);
      }
    } finally {
      fs.rmSync(stageDir, { recursive: true, force: true });
    }

    if (fs.existsSync(item.dest) && fs.lstatSync(item.dest).isSymbolicLink()) {
      throw new Error(`Refusing to overwrite symlink destination: ${item.dest}`);
    }
    fs.mkdirSync(path.dirname(item.dest), { recursive: true });
    fs.writeFileSync(item.dest, content, 'utf8');
    results.push({ ...item, source: sourceUrl, status: 'cached' });
  }

  return {
    ok: true,
    dryRun,
    cacheDir,
    count: results.length,
    results
  };
}
