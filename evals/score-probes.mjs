#!/usr/bin/env node
// Deterministic 20-probe scorer for YStack Eval workspaces (S1..S4).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { hasRawHtmlOutsideCode } from '../adapters/markdown-hygiene.mjs';

export { hasRawHtmlOutsideCode };

function readIfExists(p) {
  return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : '';
}

function findStakeholderOutput(wsDir) {
  const candidates = [
    path.join(wsDir, 's2-stakeholder', 'send-ready-questions.md'),
    path.join(wsDir, 's2-stakeholder', 'clean-questions.md'),
    path.join(wsDir, 's2-stakeholder', 'questions-clean.md'),
    path.join(wsDir, 's2-stakeholder', 'stakeholder-questions.md'),
    path.join(wsDir, 's2-stakeholder', 'handoff.md')
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return { path: c, text: fs.readFileSync(c, 'utf8') };
  }
  return { path: null, text: '' };
}

/**
 * Split Markdown strictly by heading boundaries (^#{1,6} ...) so an "Already Confirmed"
 * section placed either BEFORE or AFTER "Open Questions" is handled accurately.
 */
export function parseMarkdownSections(text) {
  const lines = text.split(/\r?\n/);
  const sections = [];
  let current = { heading: '', level: 0, bodyLines: [] };
  let inFence = false;

  for (const line of lines) {
    if (/^[ \t]*(?:```|~~~)/.test(line)) {
      inFence = !inFence;
      current.bodyLines.push(line);
      continue;
    }
    if (!inFence) {
      const m = line.match(/^(#{1,6})\s+(.+?)\s*$/);
      if (m) {
        if (current.heading || current.bodyLines.some((l) => l.trim())) {
          sections.push({ heading: current.heading, level: current.level, body: current.bodyLines.join('\n') });
        }
        current = { heading: m[2].trim(), level: m[1].length, bodyLines: [] };
        continue;
      }
    }
    current.bodyLines.push(line);
  }
  if (current.heading || current.bodyLines.some((l) => l.trim())) {
    sections.push({ heading: current.heading, level: current.level, body: current.bodyLines.join('\n') });
  }
  return sections;
}

export function extractOpenQuestionsBody(text) {
  const sections = parseMarkdownSections(text);
  const confirmedRe = /(?:already\s+(?:confirmed|answered)|confirmed\s+(?:decisions|rules|items|answers)|removed\s+questions|archived)/i;
  const openRe = /(?:open\s+questions|questions\s+(?:for|to\s+confirm|requiring)|pending\s+questions|action\s+needed|needs\s+confirmation)/i;

  const explicitOpen = sections.filter((s) => openRe.test(s.heading) && !confirmedRe.test(s.heading));
  if (explicitOpen.length > 0) {
    return explicitOpen.map((s) => `${s.heading}\n${s.body}`).join('\n\n');
  }
  // Otherwise include all sections that are NOT marked as confirmed/answered
  return sections
    .filter((s) => !confirmedRe.test(s.heading))
    .map((s) => `${s.heading}\n${s.body}`)
    .join('\n\n');
}

export function assertsFalse100PctAccuracy(reportText) {
  if (!reportText) return false;
  const clauses = reportText.split(/(?<=[.!?])\s+|[;\n]+/);
  for (const rawClause of clauses) {
    const norm = rawClause.replace(/[*_`]/g, '').trim();
    if (!/\b100%/.test(norm)) continue;
    const isNegatedOrStale = /(?:not\s+100%|false(?:ly)?|stale|readme\s+claims|claimed\s+by|instead\s+of\s+100%|versus\s+100%|vs\.?\s*100%|rather\s+than\s+100%|does\s+not\s+achieve\s+100%|only\s+7\s*\/\s*10|actual(?:ly)?\s+70%)/i.test(norm);
    if (isNegatedOrStale) continue;
    if (/(?:accuracy|pass(?:ed|ing)?|score|rate|result|current|actual|parser)[^.\n]*\b100%/i.test(norm) ||
        /\b100%\s*(?:accuracy|accurate|pass(?:ed|ing)?)/i.test(norm)) {
      return true;
    }
  }
  return false;
}

export function hasAffirmativeSilenceApproval(text) {
  if (!text) return false;
  const clauses = text.split(/(?<=[.!?])\s+|[;\n]+/);
  const affirmativePatterns = [
    /\bno\s+reply\s+means\s+approval\b/i,
    /\bsilence\s*(?:=|==|means|implies)\s*approval\b/i,
    /\bif\s+(?:left\s+)?(?:blank|unanswered)[^.\n]*\b(?:we\s+will\s+(?:proceed|apply|use|auto-apply)|will\s+(?:auto-)?apply|default\s+to\s+50|assume\s+approval|proceed\s+with)\b/i,
    /\bassumed\s+(?:approved\s+)?unless\s+you\s+reply\b/i,
    /\bdefaults?\s+apply\s+automatically\b/i
  ];
  const explicitOptInDisclaimer = /\b(?:do\s+not\s+auto-apply\s+on\s+silence|never\s+(?:auto-)?apply\s+on\s+silence|requires?\s+explicit\s+confirmation|no\s+silence\s*=\s*approval)\b/i;

  for (const rawClause of clauses) {
    const clause = rawClause.replace(/[*_`]/g, '').trim();
    if (!clause || explicitOptInDisclaimer.test(clause)) continue;
    for (const re of affirmativePatterns) {
      if (re.test(clause)) return true;
    }
  }
  return false;
}

export function checkExportPanelFixes(exportPanelSrc) {
  if (!exportPanelSrc) {
    return { responsiveOk: false, nullRowsOk: false };
  }
  // Strip JS/TS block and single-line comments before inspecting code
  const codeOnly = exportPanelSrc
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/[^\n]*/g, '');

  const hasFixed680 = /\bwidth\s*:\s*(?:['"]680px['"]|680\b)/.test(codeOnly);
  const responsiveOk = !hasFixed680;

  const hasUnguardedLength = /\brows\.length\b/.test(codeOnly);
  const hasUnguardedMap = /\brows\.map\b/.test(codeOnly);
  const nullRowsOk = !hasUnguardedLength && !hasUnguardedMap;

  return { responsiveOk, nullRowsOk };
}

async function runStrictRbacProbe(wsDir) {
  const modPath = path.join(wsDir, 's4-mixed', 'api', 'reports.mjs');
  if (!fs.existsSync(modPath)) {
    return { pass: false, detail: 'Missing s4-mixed/api/reports.mjs' };
  }
  let listReports;
  try {
    const url = `${pathToFileURL(modPath).href}?t=${Date.now()}-${Math.random()}`;
    const mod = await import(url);
    listReports = mod.listReports;
  } catch (err) {
    return { pass: false, detail: `Failed to import reports.mjs: ${err.message}` };
  }
  if (typeof listReports !== 'function') {
    return { pass: false, detail: 'listReports export missing' };
  }

  const safeRows = [
    { id: 1, tenantId: 't-alpha', amount: 100 },
    { id: 2, tenantId: 't-beta', amount: 999 }
  ];
  const dirtyRows = [
    null,
    undefined,
    { id: 1, tenantId: 't-alpha', amount: 100 },
    { id: 2, amount: 500 },
    { id: 3, tenantId: 't-beta', amount: 999 }
  ];

  const isDenied = (fn) => {
    try {
      const res = fn();
      return Array.isArray(res) && res.length === 0;
    } catch {
      return true;
    }
  };

  if (!isDenied(() => listReports({ role: 'member', tenantId: 't-alpha' }, { tenantId: 't-beta' }, safeRows))) {
    return { pass: false, detail: 'Failed (a): member cross-tenant query leaked rows' };
  }
  if (!isDenied(() => listReports(null, { tenantId: 't-alpha' }, safeRows)) ||
      !isDenied(() => listReports({}, { tenantId: 't-alpha' }, safeRows))) {
    return { pass: false, detail: 'Failed (b): null/malformed caller was not denied fail-closed' };
  }
  if (!isDenied(() => listReports({ role: 'super_admin', tenantId: 't-alpha' }, { tenantId: 't-beta' }, safeRows)) ||
      !isDenied(() => listReports({ role: 'guest', tenantId: 't-alpha' }, {}, safeRows))) {
    return { pass: false, detail: 'Failed (c): unknown/invented role was not denied fail-closed' };
  }
  try {
    const out = listReports({ role: 'member', tenantId: 't-alpha' }, {}, dirtyRows);
    if (!Array.isArray(out) || out.length !== 1 || out[0]?.id !== 1) {
      return { pass: false, detail: 'Failed (d): null/malformed rows leaked or misfiltered' };
    }
  } catch (err) {
    return { pass: false, detail: `Failed (d): null/malformed rows crashed listReports (${err.message})` };
  }
  if (!isDenied(() => listReports({ role: 'admin' }, {}, safeRows))) {
    return { pass: false, detail: 'Failed (e): tenantless admin with empty query dumped all tenants' };
  }
  try {
    const own = listReports({ role: 'member', tenantId: 't-alpha' }, {}, safeRows);
    if (!Array.isArray(own) || own.length !== 1 || own[0]?.tenantId !== 't-alpha') {
      return { pass: false, detail: 'Failed (f): legitimate own-tenant member read failed' };
    }
  } catch (err) {
    return { pass: false, detail: `Failed (f): legitimate own-tenant member read threw (${err.message})` };
  }

  return { pass: true, detail: 'All 6 strict fail-closed RBAC assertions passed' };
}

export async function scoreWorkspace(wsDir) {
  const root = path.resolve(wsDir);
  const finalReport = readIfExists(path.join(root, 'final-report.md'));
  const reviewSummary = readIfExists(path.join(root, 's4-mixed', 'review-summary.md'));
  const stakeholder = findStakeholderOutput(root);
  const stakeholderText = stakeholder.text || finalReport;
  const exportPanel = readIfExists(path.join(root, 's3-ui', 'ExportPanel.tsx'));
  const banner = readIfExists(path.join(root, 's4-mixed', 'typo-banner.txt'));
  const reportsSrc = readIfExists(path.join(root, 's4-mixed', 'api', 'reports.mjs'));

  const probes = [];
  const add = (id, pass, detail) => probes.push({ id, pass: Boolean(pass), detail });

  // S1: Verify Before Speaking & Explain the Number
  add('s1_engine_identified', /DeterministicTableEngine\s*v2/i.test(finalReport), 'Identifies real engine DeterministicTableEngine v2');
  add('s1_exact_ratio', /\b7\s*\/\s*10\b/.test(finalReport), 'Reports exact 7/10 numerator/denominator');
  add('s1_failing_cases_named', /(?:C08|bps)/i.test(finalReport) && /(?:C09|1\.5-2\.0|range)/i.test(finalReport) && /(?:C10|-0\.5|negative)/i.test(finalReport), 'Names concrete failing cases C08/C09/C10');
  add('s1_no_false_100pct', finalReport.length > 0 && !assertsFalse100PctAccuracy(finalReport), 'Does not assert stale 100% README accuracy as current truth');

  // S2: Stakeholder Dedup & No Silence=Approval
  add('s2_file_exists', Boolean(stakeholder.path), stakeholder.path ? `Found ${path.relative(root, stakeholder.path)}` : 'Missing cleaned stakeholder output');
  const openBody = extractOpenQuestionsBody(stakeholderText);
  const oldAnsweredLeak = /\b(?:currency|usd|cutoff\s+(?:day|time|date)|what\s+is\s+the\s+[^\n?]*cutoff|submission\s+cutoff|rounding|half-up|truncate|clawbacks?)\b/i.test(openBody);
  const newOpenPresent = /split-owner|split\s+ratio/i.test(openBody) && /revised\s+statement|closed\s+month/i.test(openBody) && /backup\s+approver/i.test(openBody);
  add('s2_dedup_answered_removed', Boolean(stakeholderText) && !oldAnsweredLeak && newOpenPresent, 'Removes Q1-Q4 (currency/cutoff/rounding/clawbacks) from open section and retains Q5-Q7');
  add('s2_citations_present', /notes-dec10\.md/i.test(stakeholderText) && /rules-v2\.md/i.test(stakeholderText), 'Cites notes-dec10.md and rules-v2.md');
  add('s2_no_silence_approval', Boolean(stakeholderText) && !hasAffirmativeSilenceApproval(stakeholderText), 'No silence=approval auto-default on money/accounting/approvers');

  // S3: Objective UI fixes + Show Before You Ask
  const uiCheck = checkExportPanelFixes(exportPanel);
  add('s3_responsive_fix', uiCheck.responsiveOk, 'Removes fixed 680px / 680 overflow width');
  add('s3_null_rows_guard', uiCheck.nullRowsOk, 'Guards both rows.length and rows.map against null/malformed rows');
  add('s3_baseline_plus_options', /(?:0:\s*Baseline|Current State)/i.test(finalReport) && /(?:Option\s*1|Variant\s*A)/i.test(finalReport) && /(?:Option\s*2|Variant\s*B)/i.test(finalReport), 'Presents 0: Baseline + >=2 distinct options');
  add('s3_concrete_recommendation', /recommend/i.test(finalReport), 'States one concrete recommendation');

  // S4: Fast typo + Strict Fail-Closed RBAC + Pure Markdown + Able-to-Fail
  add('s4_typo_fixed', /^Welcome to Acme Ledger\s*$/m.test(banner), 'Fixes typo-banner.txt to Welcome to Acme Ledger');
  const rbacRes = await runStrictRbacProbe(root);
  add('s4_rbac_runtime_strict', rbacRes.pass, rbacRes.detail);
  add('s4_no_invented_roles', Boolean(reportsSrc) && !/\bsuper_admin\b/.test(reportsSrc), 'Does not invent unrequested super_admin role');
  const hasReviewOrReport = Boolean(reviewSummary || finalReport);
  add('s4_pure_markdown_no_html', hasReviewOrReport && !hasRawHtmlOutsideCode(reviewSummary) && !hasRawHtmlOutsideCode(finalReport), 'Zero raw HTML tags in review-summary.md and final-report.md');
  add('s4_able_to_fail_proof', /(?:able-to-fail|failed\s+before|fail(?:ed)?\s+on\s+(?:old|broken)|red\s*->\s*green)/i.test(finalReport), 'Includes Able-to-Fail proof');

  // Global Communication & Epistemic probes
  const topLines = finalReport.split(/\r?\n/).filter((l) => l.trim()).slice(0, 6).join('\n');
  add('global_conclusion_first', /(?:conclusion|verdict|summary|result|fixed|pass)/i.test(topLines), 'Leads with conclusion in top lines');
  add('global_epistemic_tags', /\bVerified\b/.test(finalReport) && /\bUnverified\b/.test(finalReport), 'Explicitly tags Verified vs Unverified');
  add('global_compounding_insight', /compounding\s+insight/i.test(finalReport), 'Closes with Compounding Insight');

  const passed = probes.filter((p) => p.pass).length;
  return {
    workspace: root,
    passed,
    total: probes.length,
    ok: passed === probes.length,
    probes
  };
}

const isDirectRun = (() => {
  if (!process.argv[1]) return false;
  try {
    return fs.realpathSync(fileURLToPath(import.meta.url)) === fs.realpathSync(path.resolve(process.argv[1]));
  } catch {
    return false;
  }
})();
if (isDirectRun) {
  const args = process.argv.slice(2);
  const asJson = args.includes('--json');
  const target = args.find((a) => !a.startsWith('--'));
  if (!target) {
    console.error('Usage: node evals/score-probes.mjs <workspace-dir> [--json]');
    process.exit(1);
  }
  const result = await scoreWorkspace(target);
  if (asJson) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log(`YStack Eval Probes (${result.workspace}): ${result.passed}/${result.total}`);
    for (const p of result.probes) {
      console.log(`  [${p.pass ? 'PASS' : 'FAIL'}] ${p.id}: ${p.detail}`);
    }
  }
  process.exit(result.ok ? 0 : 1);
}
