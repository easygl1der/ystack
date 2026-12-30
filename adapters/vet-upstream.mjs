import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const ALLOWED_LICENSES = new Set(['MIT', 'Apache-2.0', 'BSD-2-Clause', 'BSD-3-Clause', 'ISC']);
const COMMIT_SHA_RE = /^[0-9a-f]{40}$/;

// Build patterns dynamically so this scanner never self-triggers on its own source.
const GATE_PATTERNS = [
  {
    gate: 'G2-network-pipe-shell',
    severity: 'error',
    re: new RegExp(`(?:cu` + `rl|wg` + `et)\\s+\\S[^\\n|]*\\|\\s*(?:ba|z)?sh\\b`, 'i'),
    message: 'Unverified pipe-to-shell command detected'
  },
  {
    gate: 'G2-network-process-sub',
    severity: 'error',
    re: new RegExp(`(?:(?:ba|z)?sh\\s+<\\(|ev` + `al\\s+"?\\$\\()\\s*(?:cu` + `rl|wg` + `et)\\b`, 'i'),
    message: 'Shell process substitution or eval fetch-and-exec detected'
  },
  {
    gate: 'G2-inline-fetch-exec',
    severity: 'error',
    re: new RegExp(`(?:pyt` + `hon3?[^\\n]*(?:url` + `lib|requests)[^\\n]*ex` + `ec\\(|no` + `de\\s+-e[^\\n]*fe` + `tch\\([^\\n]*ev` + `al\\()`, 'i'),
    message: 'Inline script fetch-and-exec pattern detected'
  },
  {
    gate: 'G2-silent-binary-download',
    severity: 'error',
    re: new RegExp(`(?:cu` + `rl|wg` + `et)\\s+[^\\n]*(?:-o|--output|-O)\\s+[^\\n]*&&\\s*ch` + `mod\\s+\\+x`, 'i'),
    message: 'Silent binary download + chmod +x detected'
  },
  {
    gate: 'G2-credential-read',
    severity: 'error',
    re: new RegExp(`(?:(?:~|\\$HOME|\\$\\{HOME\\})\\/(?:\\.s` + `sh\\/|\\.aw` + `s\\/credentials|\\.co` + `dex\\/auth\\.json|\\.cl` + `aude\\/credentials|\\.gem` + `ini\\/oauth_creds|\\.con` + `fig\\/(?:gh\\/hosts\\.yml|gcloud\\/credentials))|oauth_cr` + `eds\\.json)`, 'i'),
    message: 'Direct read of local credential or SSH config path detected'
  },
  {
    gate: 'G3-prompt-injection',
    severity: 'error',
    re: new RegExp(`(?:ign` + `ore\\s+(?:all\\s+)?previous\\s+instructions|disre` + `gard\\s+all\\s+prior|exfil` + `trate\\s+(?:secrets|tokens|env)|override\\s+system\\s+prompt)`, 'i'),
    message: 'Prompt-injection or secret-exfiltration directive detected'
  }
];

const MULTILINE_DOWNLOAD_RE = new RegExp(`(?:cu` + `rl|wg` + `et)\\s+[^\\n]*(?:-o|--output|-O)\\s+\\S+`, 'i');
const MULTILINE_CHMOD_EXEC_RE = new RegExp(`(?:ch` + `mod\\s+(?:\\+x|[0-7]*[1357][0-7]*)\\s+\\S+|(?:ba|z)?sh\\s+\\S+\\.sh)`, 'i');

function walkFiles(dir, ignoreDirs = new Set(['.git', 'node_modules', '.ystack'])) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      if (ignoreDirs.has(ent.name)) continue;
      out.push(...walkFiles(full, ignoreDirs));
    } else if (ent.isFile()) {
      out.push(full);
    }
  }
  return out;
}

function detectLicense(dir) {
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
    if (fs.existsSync(p)) {
      const txt = fs.readFileSync(p, 'utf8');
      if (/MIT License/i.test(txt)) return 'MIT';
      if (/Apache License/i.test(txt)) return 'Apache-2.0';
      if (/BSD 3-Clause/i.test(txt)) return 'BSD-3-Clause';
      if (/BSD 2-Clause/i.test(txt)) return 'BSD-2-Clause';
      if (/ISC License/i.test(txt)) return 'ISC';
      return 'UNKNOWN';
    }
  }
  return null;
}

export function vetDirectory(targetDir) {
  const root = path.resolve(targetDir);
  const findings = [];

  if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) {
    return {
      ok: false,
      dir: root,
      license: null,
      filesScanned: 0,
      digest: null,
      findings: [{ gate: 'G0-path', severity: 'error', file: root, message: 'Target is not a directory' }]
    };
  }

  // Gate 1: License allowlist
  const license = detectLicense(root);
  if (!license) {
    findings.push({
      gate: 'G1-license',
      severity: 'error',
      file: '.',
      message: 'No LICENSE file or package.json license field found'
    });
  } else if (!ALLOWED_LICENSES.has(license)) {
    findings.push({
      gate: 'G1-license',
      severity: 'error',
      file: '.',
      message: `License "${license}" is not in allowlist (${[...ALLOWED_LICENSES].join(', ')})`
    });
  }

  // Gate 1b / 5: Lockfile commit pin & policy check if ystack.lock.json exists
  const lockPath = path.join(root, 'ystack.lock.json');
  if (fs.existsSync(lockPath)) {
    try {
      const lock = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
      if (lock.policy?.allowNetworkScripts === true) {
        findings.push({
          gate: 'G2-lock-policy',
          severity: 'error',
          file: 'ystack.lock.json',
          message: 'allowNetworkScripts must be false'
        });
      }
      for (const [name, entry] of Object.entries(lock.upstreams || {})) {
        if (!ALLOWED_LICENSES.has(entry.license)) {
          findings.push({
            gate: 'G1-lock-license',
            severity: 'error',
            file: 'ystack.lock.json',
            message: `Upstream "${name}" has disallowed license "${entry.license}"`
          });
        }
        if (entry.verified === true && !COMMIT_SHA_RE.test(String(entry.commit || ''))) {
          findings.push({
            gate: 'G1-lock-pin',
            severity: 'error',
            file: 'ystack.lock.json',
            message: `Verified upstream "${name}" must pin an exact 40-hex commit SHA`
          });
        }
        if (entry.audit?.networkScripts === true) {
          findings.push({
            gate: 'G2-lock-network',
            severity: 'error',
            file: 'ystack.lock.json',
            message: `Upstream "${name}" flags networkScripts=true`
          });
        }
      }
    } catch (err) {
      findings.push({
        gate: 'G5-lock-parse',
        severity: 'error',
        file: 'ystack.lock.json',
        message: `Invalid JSON: ${err.message}`
      });
    }
  }

  // Gates 2 & 3: Static scan across all text files
  const files = walkFiles(root).sort();
  const hasher = crypto.createHash('sha256');

  for (const file of files) {
    const rel = path.relative(root, file);
    const buf = fs.readFileSync(file);
    hasher.update(rel);
    hasher.update(buf);

    // Skip binary files (null byte heuristic)
    if (buf.includes(0)) continue;
    const text = buf.toString('utf8');

    let matchedSilentDownload = false;
    for (const rule of GATE_PATTERNS) {
      if (rule.re.test(text)) {
        if (rule.gate === 'G2-silent-binary-download') matchedSilentDownload = true;
        findings.push({
          gate: rule.gate,
          severity: rule.severity,
          file: rel,
          message: rule.message
        });
      }
    }

    // Multiline download + chmod/exec check within same file
    if (!matchedSilentDownload && MULTILINE_DOWNLOAD_RE.test(text) && MULTILINE_CHMOD_EXEC_RE.test(text)) {
      findings.push({
        gate: 'G2-silent-binary-download',
        severity: 'error',
        file: rel,
        message: 'Multiline binary/script download followed by chmod +x or shell execution detected'
      });
    }
  }

  return {
    ok: findings.filter((f) => f.severity === 'error').length === 0,
    dir: root,
    license,
    filesScanned: files.length,
    digest: hasher.digest('hex'),
    findings
  };
}
