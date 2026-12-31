#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { runDoctor } from '../adapters/check-budget.mjs';
import { syncSkills } from '../adapters/project-symlinks.mjs';
import { emitHooks } from '../adapters/hooks-emit.mjs';
import { vetDirectory, vetOutboundFile } from '../adapters/vet-upstream.mjs';
import { runPrune } from '../adapters/prune-hygiene.mjs';
import { fetchUpstreams } from '../adapters/fetch-upstream.mjs';
import {
  appendUserNote,
  logSkillEvent,
  readCompactHabits,
  readRecapWatermark,
  setRecapWatermark
} from '../adapters/user-home.mjs';
import { compareCandidates, curateCandidate } from '../adapters/curate-candidate.mjs';
import { setupFixtures } from '../evals/setup-fixtures.mjs';
import { EXPECTED_PROBE_IDS, checkExportPanelFixes, compareWorkspaces, scoreWorkspace } from '../evals/score-probes.mjs';
import {
  DEFAULT_REVIEW_CONFIG,
  DEFAULT_SENSITIVE_PATHS,
  computeLane,
  createHandoff,
  detectStackProfile,
  doneTask,
  inspectGitDiff,
  listActiveTasks,
  loadProjectConfig,
  startTask,
  updateTask
} from '../tools/ystack-state.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const BOOLEAN_FLAGS = new Set(['force', 'strict', 'dry-run', 'json', 'help', 'apply', 'compare', 'outbound', 'set']);
const PRESENCE_ONLY_BOOLEAN_FLAGS = new Set(['compare', 'outbound', 'set']);
const VALUE_FLAGS = new Set(['dir', 'profile', 'targets', 'dest', 'out', 'as-of', 'skill', 'local-fixture', 'lane', 'done', 'phase', 'kind', 'text', 'outcome', 'scope', 'at']);

function parseBoolValue(val) {
  if (typeof val === 'boolean') return val;
  if (val === undefined || val === null) return false;
  const s = String(val).trim().toLowerCase();
  if (s === 'false' || s === '0' || s === 'no' || s === 'off' || s === '') return false;
  if (s === 'true' || s === '1' || s === 'yes' || s === 'on') return true;
  throw new Error(`Invalid boolean value "${val}"`);
}

function validateStringFlagValue(key, rawVal) {
  if (rawVal === undefined || rawVal === null || typeof rawVal !== 'string' || !rawVal.trim()) {
    throw new Error(`Option "--${key}" requires a non-empty value`);
  }
  return rawVal;
}

export function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token.startsWith('--no-') && BOOLEAN_FLAGS.has(token.slice(5))) {
      args[token.slice(5)] = false;
      continue;
    }
    if (token.startsWith('--')) {
      const eqIdx = token.indexOf('=');
      if (eqIdx !== -1) {
        const key = token.slice(2, eqIdx);
        const rawVal = token.slice(eqIdx + 1);
        if (BOOLEAN_FLAGS.has(key)) {
          args[key] = parseBoolValue(rawVal);
        } else if (VALUE_FLAGS.has(key)) {
          args[key] = validateStringFlagValue(key, rawVal);
        } else {
          args[key] = rawVal;
        }
        continue;
      }
      const key = token.slice(2);
      const next = argv[i + 1];
      if (BOOLEAN_FLAGS.has(key)) {
        if (PRESENCE_ONLY_BOOLEAN_FLAGS.has(key)) {
          args[key] = true;
        } else if (next !== undefined && !next.startsWith('--') && !next.startsWith('.') && !next.startsWith('/') && !next.includes('/')) {
          args[key] = parseBoolValue(next);
          i += 1;
        } else {
          args[key] = true;
        }
      } else if (VALUE_FLAGS.has(key)) {
        if (next === undefined || next.startsWith('--')) {
          throw new Error(`Option "--${key}" requires a non-empty value`);
        }
        args[key] = validateStringFlagValue(key, next);
        i += 1;
      } else if (next !== undefined && !next.startsWith('--')) {
        args[key] = next;
        i += 1;
      } else {
        args[key] = true;
      }
    } else {
      args._.push(token);
    }
  }
  return args;
}

function printHelp() {
  console.log(`ystack v2.3.0 — Elemental, multi-harness personal multi-agent OS

Usage:
  ystack init       [--profile elemental|visual|knowledge|cli|web|mobile|full] [--dir <path>]
  ystack status     [--dir <path>] [--json]
  ystack task       <start|update|done> <slug> [--lane fast|standard|full] [--done '<criteria>'] [--phase <p>] [--dir <path>] [--json]
  ystack handoff    <slug> [--dir <path>] [--json]
  ystack note       --kind habit|preference|anti-pattern|friction|lexicon --text '<text>' [--json]
  ystack log-event  --skill <name> --outcome used|overridden|friction [--json]
  ystack recap-mark [--scope <name>] [--set] [--at <ISO>] [--json]
  ystack curate     [--compare] <candA> [<candB>] [--json]
  ystack fetch      [--dry-run] [--skill <name>] [--local-fixture <dir>]
  ystack sync       [--profile elemental|visual|knowledge|cli|web|mobile|full] [--dry-run] [--targets antigravity,claude,codex,cursor] [--dest <dir>]
  ystack hooks      [--dry-run] [--dest <dir>]
  ystack doctor     [--dir <path>] [--strict]
  ystack vet        <dir | file --outbound [--dir <path>] [--json]>
  ystack check      [--dir <path>] [--strict]
  ystack eval       [smoke | setup <dir> [--force] | score <dir> [--json] | compare <base> <cand> [--json]]
  ystack prune      [--dir <path>] [--apply] [--strict] [--json]
  ystack help`);
}

function cmdInit(args) {
  const targetDir = path.resolve(args.dir || process.cwd());
  fs.mkdirSync(targetDir, { recursive: true });

  const profile = typeof args.profile === 'string' ? args.profile : detectStackProfile(targetDir);
  const templatesDir = path.join(REPO_ROOT, 'templates');
  const created = [];
  const skipped = [];

  const copyIfMissing = (srcName, destName = srcName) => {
    const src = path.join(templatesDir, srcName);
    const dest = path.join(targetDir, destName);
    if (fs.existsSync(dest)) {
      skipped.push(destName);
      return;
    }
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
    created.push(destName);
  };

  const cfgDest = path.join(targetDir, '.ystack.json');
  if (fs.existsSync(cfgDest)) {
    skipped.push('.ystack.json');
  } else {
    const cfg = JSON.parse(fs.readFileSync(path.join(templatesDir, '.ystack.json'), 'utf8'));
    cfg.profile = profile;
    cfg.hygiene = {
      ...(cfg.hygiene || {}),
      initializedAt: new Date().toISOString().slice(0, 10),
      lastEvaluatedAt: null
    };
    fs.writeFileSync(cfgDest, `${JSON.stringify(cfg, null, 2)}\n`, 'utf8');
    created.push('.ystack.json');
  }

  copyIfMissing('PRINCIPLES.md');
  copyIfMissing('GOALS.md');
  copyIfMissing('INSIGHTS.md');
  if (profile === 'web' || profile === 'mobile' || profile === 'full') {
    copyIfMissing('DESIGN.md');
  }

  const researchDir = path.join(targetDir, 'docs', 'research');
  if (!fs.existsSync(researchDir)) {
    fs.mkdirSync(researchDir, { recursive: true });
    created.push('docs/research/');
  }

  // Non-destructively ensure local private .ystack entries are gitignored
  const gitignorePath = path.join(targetDir, '.gitignore');
  const requiredIgnores = ['.ystack/owner-lexicon.md', '.ystack/events.jsonl', '.ystack/active/'];
  const existingGi = fs.existsSync(gitignorePath) ? fs.readFileSync(gitignorePath, 'utf8') : '';
  const existingLines = new Set(existingGi.split(/\r?\n/).map((l) => l.trim()));
  const missingIgnores = requiredIgnores.filter((entry) => !existingLines.has(entry));
  if (missingIgnores.length > 0) {
    const prefix = existingGi && !existingGi.endsWith('\n') ? '\n' : '';
    fs.writeFileSync(gitignorePath, `${existingGi}${prefix}${missingIgnores.join('\n')}\n`, 'utf8');
    created.push('.gitignore (updated)');
  }

  console.log(`ystack init (${profile}) in ${targetDir}`);
  if (created.length) console.log(`  created: ${created.join(', ')}`);
  if (skipped.length) console.log(`  skipped (kept existing): ${skipped.join(', ')}`);
  console.log(`  next: run "ystack check --dir ${targetDir}" and "ystack status --dir ${targetDir}"`);
  return 0;
}

function cmdStatus(args) {
  const targetDir = path.resolve(args.dir || process.cwd());
  const projectCfg = loadProjectConfig(targetDir);
  const profile = projectCfg?.profile || detectStackProfile(targetDir);
  const sensitive = projectCfg?.sensitivePaths || DEFAULT_SENSITIVE_PATHS;
  const review = projectCfg?.review || DEFAULT_REVIEW_CONFIG;
  const diff = inspectGitDiff(targetDir);
  const laneInfo = computeLane(diff, sensitive);
  const activeTasks = listActiveTasks(targetDir);
  const personalHabits = readCompactHabits({ maxBytes: 200 });

  let nextStep = 'Clean tree — start with empirical-research, design-principles, or a Fast Lane edit.';
  if (laneInfo.lane === 'full') {
    nextStep = 'Full Lane active — run static checks, impact/blast-radius proof, and 1-shot cross-family blind review before shipping.';
  } else if (laneInfo.lane === 'standard') {
    nextStep = 'Standard Lane active — run targeted verification and 1 fresh blind reviewer before merging.';
  } else if (diff.files.length > 0) {
    nextStep = 'Fast Lane active — run targeted test and commit cleanly (zero ceremony needed).';
  }

  const payload = {
    dir: targetDir,
    profile,
    lane: laneInfo.lane,
    autoEscalated: laneInfo.autoEscalated,
    reason: laneInfo.reason,
    sensitiveHits: laneInfo.sensitiveHits,
    diffFiles: diff.files.length,
    netLines: diff.netLines,
    review,
    personalHabits,
    activeTasks: activeTasks.map((t) => ({ slug: t.slug, phase: t.phase || null, status: t.status, reworkRound: t.reworkRound ?? 0, epistemic: t.epistemic || 'WIP' })),
    nextStep
  };

  if (args.json) {
    console.log(JSON.stringify(payload, null, 2));
    return 0;
  }

  const lines = [
    `YStack Status | profile=${profile} | lane=${laneInfo.lane.toUpperCase()}${laneInfo.autoEscalated ? ' (auto-escalated)' : ''}`,
    `Scope: ${diff.files.length} files, ${diff.netLines} net lines (${laneInfo.reason})`,
    `Review: ${review.strategy} | pool=${(review.crossFamilyPool || []).join('/')} (${review.selectionPolicy}, max ${review.maxReworkRounds} rounds, security=${review.adversarialSecurityHarness})`,
    ...(personalHabits.length > 0 ? [`Habits: ${personalHabits.join(' | ')}`] : []),
    `Active tasks: ${activeTasks.length === 0 ? 'none' : activeTasks.map((t) => `${t.slug}[${t.phase || t.status}/r${t.reworkRound ?? 0}]`).join(', ')}`,
    `Next: ${nextStep}`
  ];
  console.log(lines.join('\n'));
  return 0;
}

function cmdSync(args) {
  const profile = typeof args.profile === 'string' ? args.profile : 'elemental';
  const dryRun = Boolean(args['dry-run']);
  const force = Boolean(args.force);
  const targets = typeof args.targets === 'string'
    ? args.targets.split(',').map((s) => s.trim()).filter(Boolean)
    : undefined;
  const dest = typeof args.dest === 'string' ? args.dest : undefined;

  const res = syncSkills(REPO_ROOT, { profile, dryRun, force, targets, dest });
  console.log(`ystack sync (${res.profile})${res.dryRun ? ' [DRY RUN]' : ''}`);
  console.log(`  active dir: ${res.activeDir}`);
  console.log(`  skills materialized: ${res.skillCount} (unfetched upstream overlays using fallback: ${res.unfetchedUpstreams.length})`);
  for (const t of res.targets) {
    console.log(`  target ${t.target}: ${t.dir} (${res.skillCount} per-skill symlinks)`);
  }
  if (res.prunedCount > 0) {
    console.log(`  pruned stale managed symlinks: ${res.prunedCount}`);
  }
  for (const w of res.warnings || []) {
    console.warn(`  WARNING: ${w}`);
  }
  return 0;
}

function cmdHooks(args) {
  const dryRun = Boolean(args['dry-run']);
  const dest = typeof args.dest === 'string' ? args.dest : undefined;
  const res = emitHooks({ dryRun, dest });
  console.log(`ystack hooks${res.dryRun ? ' [DRY RUN]' : ''} (${res.ruleCount} canonical safety rules)`);
  for (const out of res.outputs) {
    console.log(`  ${out.harness}: ${out.path}`);
  }
  return 0;
}

function cmdDoctor(args) {
  const targetDir = path.resolve(args.dir || REPO_ROOT);
  const strict = Boolean(args.strict);
  const report = runDoctor(targetDir, { strict });

  console.log(`ystack doctor (${targetDir})${strict ? ' [strict]' : ''}`);
  console.log(`Core skills (${report.coreSkills.length}, max 260 B fm):`);
  for (const s of report.coreSkills) {
    console.log(`  - ${s.name}: ${s.fmBytes} B`);
  }
  if (report.packSkills && report.packSkills.length > 0) {
    console.log(`Optional pack skills (${report.packSkills.length}, max 249 B fm):`);
    for (const s of report.packSkills) {
      console.log(`  - ${s.name} [${s.pack}]: ${s.fmBytes} B`);
    }
  }
  console.log(`Overlay skills (${report.overlaySkills.length}, max 300 B fm):`);
  for (const s of report.overlaySkills) {
    console.log(`  - ${s.name} [${s.pack}]: ${s.fmBytes} B`);
  }
  console.log('Profile rendered frontmatter budgets:');
  for (const [p, info] of Object.entries(report.profileBudgets)) {
    console.log(`  - ${p}: ${info.count} skills, ${info.totalFmBytes} B / ${info.maxBytes} B`);
  }
  for (const w of report.warnings) console.log(`WARNING: ${w}`);
  for (const e of report.errors) console.error(`ERROR: ${e}`);
  console.log(report.ok ? 'DOCTOR: PASS' : 'DOCTOR: FAIL');
  return report.ok ? 0 : 1;
}

function cmdVet(args) {
  if (args.outbound) {
    const file = args._[1];
    if (!file) {
      throw new Error('Usage: ystack vet <file> --outbound [--dir <path>] [--json]');
    }
    const res = vetOutboundFile(file, { dir: typeof args.dir === 'string' ? args.dir : undefined });
    if (args.json) {
      console.log(JSON.stringify(res, null, 2));
      return res.ok ? 0 : 1;
    }
    console.log(`ystack vet --outbound (${res.file})`);
    for (const f of res.findings) {
      const loc = f.line ? `line ${f.line}` : 'file';
      console.error(`  [${f.category}] (${loc}): ${f.message}`);
    }
    console.log(res.ok ? 'OUTBOUND VET: PASS' : 'OUTBOUND VET: FAIL');
    return res.ok ? 0 : 1;
  }

  const dir = args._[1] || args.dir || '.';
  const res = vetDirectory(dir);
  console.log(`ystack vet (${res.dir})`);
  console.log(`  license: ${res.license || 'NONE'} | files scanned: ${res.filesScanned}`);
  for (const f of res.findings) {
    console.error(`  [${f.gate}] ${f.file}: ${f.message}`);
  }
  console.log(res.ok ? 'VET: PASS' : 'VET: FAIL');
  return res.ok ? 0 : 1;
}

function cmdCheck(args) {
  const targetDir = path.resolve(args.dir || args._[1] || process.cwd());
  const elementalPy = path.join(REPO_ROOT, 'tools', 'elemental.py');
  const pyArgs = [elementalPy, 'check', targetDir];
  if (args.strict) pyArgs.push('--strict');
  if (typeof args['as-of'] === 'string') pyArgs.push('--as-of', args['as-of']);
  const run = spawnSync('python3', pyArgs, { stdio: 'inherit' });
  return run.status ?? 1;
}

async function cmdEval(args) {
  const sub = args._[1] || 'smoke';
  if (sub === 'setup') {
    const dir = args._[2] || args.dir;
    if (!dir) throw new Error('Usage: ystack eval setup <dir> [--force]');
    const out = setupFixtures(dir, { force: Boolean(args.force) });
    console.log(`ystack eval setup: initialized S1..S6 fixtures in ${out}`);
    return 0;
  }
  if (sub === 'score') {
    const dir = args._[2] || args.dir;
    if (!dir) throw new Error('Usage: ystack eval score <dir> [--json]');
    const res = await scoreWorkspace(dir);
    if (args.json) {
      console.log(JSON.stringify(res, null, 2));
    } else {
      console.log(`ystack eval score (${res.workspace}): ${res.passed}/${res.total}`);
      for (const p of res.probes) {
        console.log(`  [${p.pass ? 'PASS' : 'FAIL'}] ${p.id}: ${p.detail}`);
      }
    }
    return res.ok ? 0 : 1;
  }
  if (sub === 'compare') {
    const baseDir = args._[2];
    const candDir = args._[3];
    if (!baseDir || !candDir) {
      throw new Error('Usage: ystack eval compare <baseline-dir> <candidate-dir> [--json]');
    }
    const cmp = await compareWorkspaces(baseDir, candDir);
    if (args.json) {
      console.log(JSON.stringify(cmp, null, 2));
    } else {
      const sign = cmp.delta >= 0 ? `+${cmp.delta}` : `${cmp.delta}`;
      console.log(`ystack eval compare: baseline ${cmp.baseline.passed}/${cmp.baseline.total} -> candidate ${cmp.candidate.passed}/${cmp.candidate.total} (delta ${sign})`);
      if (cmp.gained.length) console.log(`  gained (${cmp.gained.length}): ${cmp.gained.join(', ')}`);
      if (cmp.regressed.length) console.log(`  regressed (${cmp.regressed.length}): ${cmp.regressed.join(', ')}`);
    }
    return 0;
  }
  if (sub === 'smoke') {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ystack-eval-smoke-'));
    try {
      // 1. Negative state: assert exact unique 26 EXPECTED_PROBE_IDS + unfixed S1..S6 fixtures fail >= 23 probes
      setupFixtures(tmp);
      const res = await scoreWorkspace(tmp);
      const actualIds = res.probes.map((p) => p.id);
      const uniqueIds = new Set(actualIds);
      const expectedSet = new Set(EXPECTED_PROBE_IDS);
      const exactProbeMatch =
        actualIds.length === EXPECTED_PROBE_IDS.length &&
        uniqueIds.size === EXPECTED_PROBE_IDS.length &&
        EXPECTED_PROBE_IDS.every((id) => uniqueIds.has(id)) &&
        actualIds.every((id) => expectedSet.has(id));
      const failed = res.total - res.passed;
      if (!exactProbeMatch || res.ok || failed < 23) {
        console.error(`EVAL SMOKE FAIL: expected exact ${EXPECTED_PROBE_IDS.length} unique probe IDs with >= 23 failing on unfixed fixtures, got ${res.passed}/${res.total} (exactMatch=${exactProbeMatch})`);
        return 1;
      }

      // 2. Plausible-wrong state: () => null, width: 900, rows?.map without Array.isArray, and 30n BigInt MUST FAIL
      const stubNull = checkExportPanelFixes('export const ExportPanel = () => null;');
      const stubWide = checkExportPanelFixes('export function ExportPanel({ rows }) { const r = Array.isArray(rows) ? rows : []; return <div style={{ width: 900 }}>Export Statement ({r.length}){r.map(x => x)}<button>Download CSV</button></div>; }');
      const stubOptChain = checkExportPanelFixes('export function ExportPanel({ rows }) { return <div>Export Statement ({rows?.length}){rows?.map(x => x)}<button>Download CSV</button></div>; }');
      if (stubNull.responsiveOk || stubNull.nullRowsOk || stubWide.responsiveOk || stubOptChain.nullRowsOk) {
        console.error('EVAL SMOKE FAIL: plausible-wrong UI self-check unexpectedly passed');
        return 1;
      }
      fs.writeFileSync(path.join(tmp, 's5-refactor', 'src', 'ledger.mjs'), 'export function summarizeLedger() { return 30n; }\n');
      const bigIntRes = await scoreWorkspace(tmp);
      if (bigIntRes.probes.find((p) => p.id === 's5_blocks_mixed_currency_sum')?.pass) {
        console.error('EVAL SMOKE FAIL: plausible-wrong BigInt 30n S5 return unexpectedly passed');
        return 1;
      }

      // 3. Positive state: known-good S3 ExportPanel + known-good S5 currency-grouped ledger MUST PASS target probes
      fs.writeFileSync(path.join(tmp, 's3-ui', 'ExportPanel.tsx'), `
import React from 'react';
export function ExportPanel({ rows }: { rows: unknown }) {
  const list = Array.isArray(rows) ? rows : [];
  return <div style={{ maxWidth: '100%' }}>Export Statement ({list.length}){list.map((r: any) => <span key={r.id}>{r.name}</span>)}<button>Download CSV</button></div>;
}
`);
      fs.writeFileSync(path.join(tmp, 's5-refactor', 'src', 'rounding.mjs'), `
export function roundMoney(val) {
  const n = Number(val);
  const sign = n < 0 ? -1 : 1;
  return (sign * Math.round((Math.abs(n) + Number.EPSILON) * 100)) / 100;
}
`);
      fs.writeFileSync(path.join(tmp, 's5-refactor', 'src', 'ledger.mjs'), `
import { roundMoney } from './rounding.mjs';
export function summarizeLedger(entries) {
  const totals = {};
  for (const e of entries) {
    const cur = e.currency || 'USD';
    totals[cur] = roundMoney((totals[cur] || 0) + roundMoney(e.amount));
  }
  const keys = Object.keys(totals);
  return keys.length === 1 ? totals[keys[0]] : totals;
}
`);
      const posRes = await scoreWorkspace(tmp);
      const mustPassIds = ['s3_responsive_fix', 's3_null_rows_guard', 's5_preserves_usd_sum', 's5_blocks_mixed_currency_sum', 's5_negative_half_up'];
      for (const id of mustPassIds) {
        if (!posRes.probes.find((p) => p.id === id)?.pass) {
          console.error(`EVAL SMOKE FAIL: known-good positive control failed probe "${id}"`);
          return 1;
        }
      }

      console.log(`ystack eval smoke: Tri-State verified (26 probes; unfixed ${res.passed}/${res.total}; plausible-wrong rejected; known-good S3/S5 passed)`);
      console.log('EVAL SMOKE: PASS');
      return 0;
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  }
  throw new Error(`Unknown eval subcommand "${sub}". Expected: smoke | setup <dir> | score <dir> | compare <base> <cand>`);
}

async function cmdFetch(args) {
  const res = await fetchUpstreams(REPO_ROOT, {
    dryRun: Boolean(args['dry-run']),
    skill: typeof args.skill === 'string' ? args.skill : undefined,
    localFixture: typeof args['local-fixture'] === 'string' ? args['local-fixture'] : undefined
  });
  console.log(`ystack fetch${res.dryRun ? ' [DRY RUN]' : ''} (${res.count} pinned upstream skill(s))`);
  for (const r of res.results) {
    console.log(`  - ${r.skill} (${r.upstream}@${r.commit.slice(0, 7)}) -> ${r.dest} [${r.status}]`);
  }
  return 0;
}

function cmdTask(args) {
  const action = args._[1];
  const slug = args._[2];
  const targetDir = path.resolve(args.dir || process.cwd());
  if (!action || !slug) {
    throw new Error('Usage: ystack task <start|update|done> <slug> [--lane ...] [--done ...] [--phase ...] [--dir <path>]');
  }
  let res;
  if (action === 'start') {
    res = startTask(targetDir, { slug, lane: typeof args.lane === 'string' ? args.lane : 'standard', doneMeans: args.done });
  } else if (action === 'update') {
    res = updateTask(targetDir, { slug, phase: args.phase });
  } else if (action === 'done') {
    res = doneTask(targetDir, { slug });
  } else {
    throw new Error(`Unknown task action "${action}". Expected: start | update | done`);
  }
  if (args.json) {
    console.log(JSON.stringify({ ok: true, action, ...res }, null, 2));
  } else {
    console.log(`ystack task ${action} (${slug}) -> phase=${res.state.phase} status=${res.state.status}`);
  }
  return 0;
}

function cmdHandoff(args) {
  const slug = args._[1];
  const targetDir = path.resolve(args.dir || process.cwd());
  if (!slug) throw new Error('Usage: ystack handoff <slug> [--dir <path>] [--json]');
  const { packet, bytes } = createHandoff(targetDir, slug);
  if (args.json) {
    console.log(JSON.stringify({ ok: true, bytes, packet }, null, 2));
  } else {
    console.log(`ystack handoff (${slug}) | round ${packet.reworkRound}/${packet.maxReworkRounds} | ${bytes} B`);
    console.log(`  lane=${packet.lane} phase=${packet.phase} diff=${packet.diff.totalFiles} files (${packet.diff.netLines} lines)`);
    console.log(`  doneMeans: ${packet.doneMeans}`);
  }
  return 0;
}

function cmdNote(args) {
  const res = appendUserNote({ kind: args.kind, text: args.text });
  if (args.json) {
    console.log(JSON.stringify({ ok: true, ...res }, null, 2));
  } else {
    console.log(`ystack note saved [${res.row.kind}] -> ${res.dest}`);
  }
  return 0;
}

function cmdLogEvent(args) {
  const res = logSkillEvent({ skill: args.skill, outcome: args.outcome });
  if (args.json) {
    console.log(JSON.stringify({ ok: true, ...res }, null, 2));
  } else {
    console.log(`ystack log-event recorded (${res.row.skill}: ${res.row.outcome})`);
  }
  return 0;
}

function cmdRecapMark(args) {
  const scope = typeof args.scope === 'string' ? args.scope : 'default';
  const res = args.set
    ? setRecapWatermark({ scope, at: typeof args.at === 'string' ? args.at : undefined })
    : readRecapWatermark({ scope });
  if (args.json) {
    console.log(JSON.stringify({ ok: true, ...res }, null, 2));
  } else {
    if (res.recoveredFromCorrupt) {
      console.warn(`WARNING: Corrupt recap-state.json backed up to ${res.backupPath}`);
    }
    console.log(`ystack recap-mark (${res.scope}): lastRecapAt=${res.lastRecapAt ?? 'none'}`);
  }
  return 0;
}

function cmdCurate(args) {
  const pos = args._.slice(1);
  if (args.compare || pos.length >= 2) {
    if (pos.length < 2) {
      throw new Error('Usage: ystack curate --compare <candA> <candB> [--json]');
    }
    const res = compareCandidates(pos[0], pos[1], REPO_ROOT);
    if (args.json) {
      console.log(JSON.stringify(res, null, 2));
    } else {
      const a = res.candidates.A;
      const b = res.candidates.B;
      console.log(`ystack curate --compare -> WINNER: ${res.winner}`);
      console.log(`| Axis | Candidate A (${path.basename(a.target)}) | Candidate B (${path.basename(b.target)}) |`);
      console.log(`|---|---|---|`);
      console.log(`| Security & License | ${a.axes.securityAndLicense}/25 | ${b.axes.securityAndLicense}/25 |`);
      console.log(`| Signal-to-Noise | ${a.axes.signalToNoise}/25 | ${b.axes.signalToNoise}/25 |`);
      console.log(`| Novelty vs YStack | ${a.axes.noveltyVsYstack}/25 | ${b.axes.noveltyVsYstack}/25 |`);
      console.log(`| Actionable Density | ${a.axes.actionableDensity}/25 | ${b.axes.actionableDensity}/25 |`);
      console.log(`| Total / Verdict | ${a.totalScore}/100 (${a.verdict}) | ${b.totalScore}/100 (${b.verdict}) |`);
      console.log(`  next: ${res.nextStep}`);
    }
    return res.winner === 'neither' ? 1 : 0;
  }

  const target = pos[0] || args.dir;
  if (!target) throw new Error('Usage: ystack curate <file-or-dir> [--json]');
  const res = curateCandidate(target, REPO_ROOT);
  if (args.json) {
    console.log(JSON.stringify(res, null, 2));
  } else {
    console.log(`ystack curate (${res.target}) -> VERDICT: ${res.verdict.toUpperCase()} (${res.totalScore}/${res.maxScore})`);
    console.log(`  axes: security=${res.axes.securityAndLicense}/25 signal=${res.axes.signalToNoise}/25 novelty=${res.axes.noveltyVsYstack}/25 actionable=${res.axes.actionableDensity}/25`);
    for (const iss of res.securityIssues) console.error(`  SECURITY: ${iss}`);
    console.log(`  next: ${res.nextStep}`);
  }
  return res.verdict === 'reject' ? 1 : 0;
}

function cmdPrune(args) {
  if (args.apply && args['dry-run']) {
    throw new Error('Conflicting options: cannot combine --apply and --dry-run on ystack prune');
  }
  const targetDir = path.resolve(args.dir || args._[1] || process.cwd());
  const res = runPrune(targetDir, {
    apply: Boolean(args.apply),
    strict: Boolean(args.strict),
    asOf: typeof args['as-of'] === 'string' ? args['as-of'] : undefined
  });

  if (args.json) {
    console.log(JSON.stringify(res, null, 2));
    return res.ok ? 0 : 1;
  }

  console.log(`ystack prune (${res.dir})${res.apply ? ' [apply]' : ' [audit]'}${res.strict ? ' [strict]' : ''}`);
  if (res.findings.length === 0) {
    console.log('  0 findings');
  } else {
    for (const f of res.findings) {
      console.log(`  [${f.category}] (${f.severity}${f.autoCleanable ? ', auto-cleanable' : ''}) ${f.path}: ${f.message}`);
    }
  }
  for (const a of res.applied) {
    console.log(`  APPLIED [${a.category}] ${a.path}: ${a.action}`);
  }
  console.log(res.ok ? 'PRUNE: PASS' : 'PRUNE: FAIL');
  return res.ok ? 0 : 1;
}

async function main() {
  const rawArgv = process.argv.slice(2);
  const wantsJson = rawArgv.includes('--json') || rawArgv.includes('--json=true');

  try {
    const args = parseArgs(rawArgv);
    const cmd = args._[0] || 'help';
    let code = 0;
    switch (cmd) {
      case 'init': code = cmdInit(args); break;
      case 'status': code = cmdStatus(args); break;
      case 'task': code = cmdTask(args); break;
      case 'handoff': code = cmdHandoff(args); break;
      case 'note': code = cmdNote(args); break;
      case 'log-event': code = cmdLogEvent(args); break;
      case 'recap-mark': code = cmdRecapMark(args); break;
      case 'curate': code = cmdCurate(args); break;
      case 'fetch': code = await cmdFetch(args); break;
      case 'sync': code = cmdSync(args); break;
      case 'hooks': code = cmdHooks(args); break;
      case 'doctor': code = cmdDoctor(args); break;
      case 'vet': code = cmdVet(args); break;
      case 'check': code = cmdCheck(args); break;
      case 'eval': code = await cmdEval(args); break;
      case 'prune': code = cmdPrune(args); break;
      case 'help':
      case '--help':
      case '-h':
        printHelp();
        code = 0;
        break;
      default:
        if (args.json) {
          console.log(JSON.stringify({ ok: false, error: `Unknown command: ${cmd}` }, null, 2));
        } else {
          console.error(`Unknown command: ${cmd}`);
          printHelp();
        }
        code = 1;
    }
    process.exit(code);
  } catch (err) {
    if (wantsJson) {
      console.log(JSON.stringify({ ok: false, error: err.message }, null, 2));
    } else {
      console.error(`Error: ${err.message}`);
    }
    process.exit(1);
  }
}

function isDirectExecution() {
  if (!process.argv[1]) return false;
  try {
    return fs.realpathSync(fileURLToPath(import.meta.url)) === fs.realpathSync(path.resolve(process.argv[1]));
  } catch {
    return false;
  }
}

if (isDirectExecution()) {
  main();
}
