#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PROTECTED_ROOTS = new Set([
  '/',
  '/*',
  '~',
  '~/',
  '~/*',
  '$HOME',
  '${HOME}',
  '$HOME/',
  '${HOME}/',
  '/etc',
  '/usr',
  '/var',
  '/bin',
  '/sbin',
  '/lib',
  '/System',
  '/home',
  '/Users'
]);

const FORCE_PUSH_RE = /\bgit\s+push\b[^\n]*(?:--force(?!-with-lease)|\s-f)\b[^\n]*\b(?:main|master)\b/i;
const PIPE_SHELL_RE = new RegExp(`(?:(?:cu` + `rl|wg` + `et)\\s+\\S[^\\n|]*\\|\\s*(?:ba|z)?sh\\b|(?:(?:ba|z)?sh\\s+<\\(|ev` + `al\\s+"?\\$\\()\\s*(?:cu` + `rl|wg` + `et)\\b)`, 'i');
const CRED_PATH_RE = new RegExp(`(?:(?:~|\\$HOME|\\$\\{HOME\\}|\\/root|\\/[A-Za-z0-9._-]+\\/[A-Za-z0-9._-]+)\\/(?:\\.s` + `sh\\/|\\.aw` + `s\\/credentials|\\.co` + `dex\\/auth\\.json|\\.cl` + `aude\\/credentials|\\.gem` + `ini\\/oauth_creds|\\.con` + `fig\\/(?:gh\\/hosts\\.yml|gcloud\\/credentials))|oauth_cr` + `eds\\.json)`, 'i');

function stripQuotes(tok) {
  if ((tok.startsWith('"') && tok.endsWith('"')) || (tok.startsWith("'") && tok.endsWith("'"))) {
    return tok.slice(1, -1);
  }
  return tok;
}

function isProtectedRmTarget(rawTarget) {
  const t = stripQuotes(rawTarget).trim();
  if (!t) return false;
  if (PROTECTED_ROOTS.has(t)) return true;
  const trimmed = t.length > 1 ? t.replace(/\/+$/, '') : t;
  if (PROTECTED_ROOTS.has(trimmed)) return true;
  if (/^\/(etc|usr|var|bin|sbin|lib|System)(\/|$)/.test(t)) return true;
  return false;
}

function checkDestructiveRm(command) {
  // Split compound shell commands on ; && || | \n
  const segments = command.split(/(?:&&|\|\||[;\n|])/);
  for (const seg of segments) {
    const tokens = seg.trim().match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g);
    if (!tokens || tokens.length === 0) continue;

    // Skip leading env assignments or sudo
    let idx = 0;
    while (idx < tokens.length && (/^[A-Za-z_][A-Za-z0-9_]*=/.test(tokens[idx]) || tokens[idx] === 'sudo')) {
      idx += 1;
    }
    if (idx >= tokens.length) continue;
    const bin = path.basename(stripQuotes(tokens[idx]));
    if (bin !== 'rm') continue;

    let recursive = false;
    let force = false;
    const targets = [];
    let endOfFlags = false;

    for (let i = idx + 1; i < tokens.length; i += 1) {
      const tok = tokens[i];
      if (!endOfFlags && tok === '--') {
        endOfFlags = true;
        continue;
      }
      if (!endOfFlags && tok.startsWith('--')) {
        if (tok === '--recursive') recursive = true;
        if (tok === '--force') force = true;
        continue;
      }
      if (!endOfFlags && tok.startsWith('-') && tok.length > 1) {
        if (tok.includes('r') || tok.includes('R')) recursive = true;
        if (tok.includes('f')) force = true;
        continue;
      }
      targets.push(tok);
    }

    if (recursive && force) {
      for (const target of targets) {
        if (isProtectedRmTarget(target)) {
          return `Blocked destructive rm targeting protected path "${stripQuotes(target)}"`;
        }
      }
    }
  }
  return null;
}

export function extractInputs(payload) {
  if (!payload || typeof payload !== 'object') {
    return { command: '', filePath: '' };
  }
  const ti = payload.toolCall?.args || payload.tool_input || payload.input || payload.arguments || {};
  const command = String(
    ti.CommandLine ?? ti.command ?? payload.CommandLine ?? payload.command ?? ''
  );
  const filePath = String(
    ti.Path ?? ti.AbsolutePath ?? ti.TargetFile ?? ti.file_path ?? ti.path ??
    payload.Path ?? payload.AbsolutePath ?? payload.TargetFile ?? payload.file_path ?? ''
  );
  return { command, filePath };
}

export function evaluatePayload(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { allow: false, reason: 'Blocked: unrecognized non-object hook payload structure' };
  }

  const { command, filePath } = extractInputs(payload);
  if (!command && !filePath) {
    return { allow: false, reason: 'Blocked: unrecognized hook payload with no extractable command or file path' };
  }

  if (command) {
    const rmReason = checkDestructiveRm(command);
    if (rmReason) return { allow: false, reason: rmReason };

    if (FORCE_PUSH_RE.test(command)) {
      return { allow: false, reason: 'Blocked force-push to main/master branch' };
    }
    if (PIPE_SHELL_RE.test(command)) {
      return { allow: false, reason: 'Blocked unverified pipe-to-shell or fetch-and-exec command' };
    }
    if (CRED_PATH_RE.test(command)) {
      return { allow: false, reason: 'Blocked direct command access to local credential/SSH path' };
    }
  }

  if (filePath && CRED_PATH_RE.test(filePath)) {
    return { allow: false, reason: 'Blocked direct file access to local credential/SSH path' };
  }

  return { allow: true, reason: null };
}

function denyAndExit(mode, reason) {
  if (mode === 'antigravity') {
    process.stdout.write(`${JSON.stringify({ decision: 'deny', reason })}\n`);
    process.exit(0);
  }
  process.stderr.write(`Blocked by ystack-guard: ${reason}\n`);
  process.exit(2);
}

function main() {
  const modeIdx = process.argv.indexOf('--mode');
  const mode = modeIdx !== -1 && process.argv[modeIdx + 1] ? process.argv[modeIdx + 1] : 'claude';

  let raw = '';
  try {
    raw = fs.readFileSync(0, 'utf8').trim();
  } catch {
    denyAndExit(mode, 'Blocked: unreadable hook stdin payload');
  }

  if (!raw) {
    denyAndExit(mode, 'Blocked: empty hook stdin payload');
  }

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    denyAndExit(mode, 'Blocked: malformed JSON hook payload');
  }

  const verdict = evaluatePayload(payload);
  if (verdict.allow) {
    process.exit(0);
  }

  denyAndExit(mode, verdict.reason);
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isDirectRun) {
  main();
}
