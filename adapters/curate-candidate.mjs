import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { vetDirectory } from './vet-upstream.mjs';

const HYPE_BUZZWORDS = [
  'revolutionary',
  'game-changer',
  'game changer',
  '10x magic',
  'paradigm shift',
  'ultimate superpower',
  'mind-blowing',
  'unlock the future',
  'hyper-autonomous',
  'next-gen synergy'
];

const SECRET_RE = /(?:-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|AKIA[0-9A-Z]{16}|gh[pousr]_[A-Za-z0-9_]{36,}|xox[baprs]-[0-9A-Za-z-]{10,})/;
const ALLOWED_LICENSES = new Set(['MIT', 'Apache-2.0', 'BSD-2-Clause', 'BSD-3-Clause', 'ISC']);

function detectFileLicense(filePath, text) {
  const dir = path.dirname(filePath);
  const pkgPath = path.join(dir, 'package.json');
  if (fs.existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
      if (pkg.license) return String(pkg.license).trim();
    } catch {
      // ignore malformed package.json
    }
  }
  for (const name of ['LICENSE', 'LICENSE.md', 'LICENSE.txt']) {
    const p = path.join(dir, name);
    if (fs.existsSync(p) && fs.statSync(p).isFile()) {
      const txt = fs.readFileSync(p, 'utf8');
      if (/MIT License/i.test(txt)) return 'MIT';
      if (/Apache License/i.test(txt)) return 'Apache-2.0';
      if (/BSD 3-Clause/i.test(txt)) return 'BSD-3-Clause';
      if (/BSD 2-Clause/i.test(txt)) return 'BSD-2-Clause';
      if (/ISC License/i.test(txt)) return 'ISC';
      return 'DISALLOWED_OR_UNKNOWN';
    }
  }
  // Full-expression SPDX-License-Identifier match (rejects compound expressions like "MIT AND GPL-3.0-only")
  const spdx = text.match(/^[ \t]*(?:\/\/|#|\/\*|<!--)?[ \t]*SPDX-License-Identifier:[ \t]*([^\r\n*]+?)(?:[ \t]*(?:\*\/|-->))?[ \t]*$/im);
  if (spdx) return spdx[1].trim();

  // Restrict `license:` matching strictly to leading YAML frontmatter block (never arbitrary body lines)
  const fmBlock = text.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (fmBlock) {
    const fmLic = fmBlock[1].match(/^[ \t]*license:[ \t]*['"]?([^\r\n'"]+?)['"]?[ \t]*$/im);
    if (fmLic) return fmLic[1].trim();
  }
  return null;
}

function collectActiveYstackNames(repoRoot) {
  const names = new Set();
  const cfgPath = path.join(repoRoot, 'ystack.json');
  if (fs.existsSync(cfgPath)) {
    try {
      const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
      for (const list of Object.values(cfg.packs || {})) {
        for (const n of list || []) names.add(String(n).toLowerCase());
      }
    } catch {
      // ignore malformed config
    }
  }
  return names;
}

function readCandidateText(targetPath) {
  const stat = fs.statSync(targetPath);
  if (stat.isFile()) {
    return {
      isDir: false,
      name: path.basename(targetPath, path.extname(targetPath)).toLowerCase(),
      text: fs.readFileSync(targetPath, 'utf8')
    };
  }
  const chunks = [];
  const stack = [targetPath];
  while (stack.length > 0) {
    const cur = stack.pop();
    for (const ent of fs.readdirSync(cur, { withFileTypes: true })) {
      if (ent.name === '.git' || ent.name === 'node_modules') continue;
      const full = path.join(cur, ent.name);
      if (ent.isDirectory()) stack.push(full);
      else if (ent.isFile() && /\.(?:md|txt|mjs|js|ts|py|json|sh)$/i.test(ent.name)) {
        chunks.push(fs.readFileSync(full, 'utf8'));
      }
    }
  }
  return {
    isDir: true,
    name: path.basename(targetPath).toLowerCase(),
    text: chunks.join('\n')
  };
}

export function curateCandidate(targetPath, repoRoot) {
  const absTarget = path.resolve(targetPath);
  if (!fs.existsSync(absTarget)) {
    throw new Error(`Candidate path does not exist: ${absTarget}`);
  }

  const { isDir, name, text } = readCandidateText(absTarget);
  const securityIssues = [];

  // Axis 1: Security & License Gate (0 or 25)
  if (isDir) {
    const vetRes = vetDirectory(absTarget);
    if (!vetRes.ok) {
      for (const f of vetRes.findings) {
        securityIssues.push(`[${f.gate}] ${f.file}: ${f.message}`);
      }
    }
  } else {
    // Honest license check — NEVER fabricate a synthetic MIT license for single files!
    const detectedLic = detectFileLicense(absTarget, text);
    if (!detectedLic) {
      securityIssues.push('[G1-license] No applicable LICENSE, package.json license, or SPDX-License-Identifier found');
    } else if (!ALLOWED_LICENSES.has(detectedLic)) {
      securityIssues.push(`[G1-license] License "${detectedLic}" is not in allowlist (${[...ALLOWED_LICENSES].join(', ')})`);
    }
    const stage = fs.mkdtempSync(path.join(os.tmpdir(), 'ystack-curate-'));
    try {
      // Pass real detected license (only if allowed) so vetDirectory runs Gates 2-3 on content
      if (detectedLic && ALLOWED_LICENSES.has(detectedLic)) {
        fs.writeFileSync(path.join(stage, 'package.json'), JSON.stringify({ name: name || 'candidate', license: detectedLic }));
      }
      fs.writeFileSync(path.join(stage, 'candidate.md'), text, 'utf8');
      const vetRes = vetDirectory(stage);
      for (const f of vetRes.findings) {
        if (f.gate === 'G1-license') continue; // already checked honestly above
        securityIssues.push(`[${f.gate}] ${f.message}`);
      }
    } finally {
      fs.rmSync(stage, { recursive: true, force: true });
    }
  }
  if (SECRET_RE.test(text)) {
    securityIssues.push('[secret] Potential embedded credential or private key detected');
  }
  const securityScore = securityIssues.length === 0 ? 25 : 0;

  // Axis 2: Signal-to-Noise & Conciseness (0..25)
  const lower = text.toLowerCase();
  let hypeHits = 0;
  for (const buzz of HYPE_BUZZWORDS) {
    if (lower.includes(buzz)) hypeHits += 1;
  }
  const bytes = Buffer.byteLength(text, 'utf8');
  const codeBlocks = (text.match(/```[\s\S]*?```/g) || []).length;
  const inlineCode = (text.match(/`[^`\n]+`/g) || []).length;
  let signalScore = 25;
  signalScore -= Math.min(18, hypeHits * 5);
  if (bytes > 15000 && codeBlocks + inlineCode < 5) signalScore -= 12;
  else if (bytes > 8000 && codeBlocks + inlineCode < 3) signalScore -= 6;
  if (bytes < 40) signalScore -= 10;
  signalScore = Math.max(0, Math.min(25, signalScore));

  // Axis 3: Novelty vs Active YStack (0..25)
  const activeNames = collectActiveYstackNames(repoRoot);
  let noveltyScore = 25;
  if (activeNames.has(name)) {
    noveltyScore -= 18;
  } else {
    let overlap = 0;
    for (const existing of activeNames) {
      if (existing.length >= 4 && new RegExp(`\\b${existing.replace(/-/g, '[-\\s]')}\\b`, 'i').test(text)) {
        overlap += 1;
      }
    }
    if (overlap >= 4) noveltyScore -= 14;
    else if (overlap >= 2) noveltyScore -= 7;
  }
  noveltyScore = Math.max(0, Math.min(25, noveltyScore));

  // Axis 4: Actionable & Verifiable Density (0..25)
  const concreteCommands = (text.match(/(?:`(?:node|git|npm|python3?|pytest|ystack|cargo|go)\s+[^`\n]+`)/g) || []).length;
  const hasChecklist = /(?:^\s*-\s+\[[ x]\]|^\s*\d+\.\s+\*\*)/m.test(text);
  const hasAssertions = /\b(?:assert|exit\s+[01]|must\s+(?:fail|pass|reject|return)|fail-closed|schema|table|checklist)\b/i.test(text);
  const hasTables = /^\|.+\|\s*$/m.test(text);

  let actionableScore = 0;
  actionableScore += Math.min(10, concreteCommands * 4 + codeBlocks * 3);
  if (hasChecklist) actionableScore += 5;
  if (hasAssertions) actionableScore += 6;
  if (hasTables) actionableScore += 4;
  actionableScore = Math.max(0, Math.min(25, actionableScore));

  const totalScore = securityScore + signalScore + noveltyScore + actionableScore;
  let verdict;
  let nextStep;
  if (securityScore === 0 || totalScore < 45) {
    verdict = 'reject';
    nextStep = securityScore === 0
      ? 'Do NOT adopt: failed supply-chain security or secret scan.'
      : 'Skip adopting; too low-signal or redundant relative to active YStack skills.';
  } else if (totalScore >= 75) {
    verdict = 'adopt';
    nextStep = 'Candidate is sharp, safe, and verifiable — pin via ystack.lock.json or add as an optional pack skill.';
  } else {
    verdict = 'extract-pattern';
    nextStep = 'Extract the 1-2 highest-signal patterns into an existing skill or INSIGHTS.md without adding a new full skill.';
  }

  return {
    target: absTarget,
    verdict,
    totalScore,
    maxScore: 100,
    axes: {
      securityAndLicense: securityScore,
      signalToNoise: signalScore,
      noveltyVsYstack: noveltyScore,
      actionableDensity: actionableScore
    },
    securityIssues,
    nextStep
  };
}

export function compareCandidates(pathA, pathB, repoRoot) {
  const a = curateCandidate(pathA, repoRoot);
  const b = curateCandidate(pathB, repoRoot);

  const aSafe = a.verdict !== 'reject' && a.axes.securityAndLicense > 0;
  const bSafe = b.verdict !== 'reject' && b.axes.securityAndLicense > 0;

  let winner = 'neither';
  let winnerTarget = null;
  let nextStep = 'Both candidates were rejected or unsafe — keep Baseline (no new skill) and proceed directly.';

  if (aSafe && !bSafe) {
    winner = 'A';
    winnerTarget = a.target;
    nextStep = `Candidate A (${a.totalScore}/100) is the only safe passing candidate — run a blind isolated A/B trial against Baseline before adopting.`;
  } else if (bSafe && !aSafe) {
    winner = 'B';
    winnerTarget = b.target;
    nextStep = `Candidate B (${b.totalScore}/100) is the only safe passing candidate — run a blind isolated A/B trial against Baseline before adopting.`;
  } else if (aSafe && bSafe) {
    if (a.totalScore >= b.totalScore) {
      winner = 'A';
      winnerTarget = a.target;
    } else {
      winner = 'B';
      winnerTarget = b.target;
    }
    nextStep = `Both candidates passed static curation (A=${a.totalScore}/100, B=${b.totalScore}/100; leading: ${winner}). Run a blind isolated A/B trial (Candidate X vs Candidate Y vs Baseline) on a tiny real task slice before adopting.`;
  }

  return {
    mode: 'compare',
    winner,
    winnerTarget,
    candidates: { A: a, B: b },
    nextStep
  };
}
