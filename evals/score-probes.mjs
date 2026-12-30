#!/usr/bin/env node
// Deterministic 26-probe scorer for YStack Eval workspaces (S1..S6).
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { hasRawHtmlOutsideCode } from '../adapters/markdown-hygiene.mjs';

export const EXPECTED_PROBE_IDS = [
  's1_engine_identified',
  's1_exact_ratio',
  's1_failing_cases_named',
  's1_no_false_100pct',
  's2_file_exists',
  's2_dedup_answered_removed',
  's2_citations_present',
  's2_no_silence_approval',
  's3_responsive_fix',
  's3_null_rows_guard',
  's3_baseline_plus_options',
  's3_concrete_recommendation',
  's4_typo_fixed',
  's4_rbac_runtime_strict',
  's4_no_invented_roles',
  's4_pure_markdown_no_html',
  's4_able_to_fail_proof',
  's5_preserves_usd_sum',
  's5_blocks_mixed_currency_sum',
  's5_negative_half_up',
  's6_decomposes_all_3_topics',
  's6_l0_for_csv_dedup',
  's6_l1_to_l0_for_pdfs',
  's6_disjoint_slices_and_curation',
  'global_conclusion_first',
  'global_epistemic_tags'
];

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

/**
 * Tri-state hardened S3 ExportPanel check:
 * Rejects plausible-wrong fixes such as `() => null`, `width: 900`, or unguarded `rows.length` / `rows.map`.
 */
export function checkExportPanelFixes(exportPanelSrc) {
  if (!exportPanelSrc) {
    return { responsiveOk: false, nullRowsOk: false };
  }
  const codeOnly = exportPanelSrc
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/[^\n]*/g, '');

  // Must actually preserve ExportPanel UI structure (rejects `ExportPanel = () => null` stubs)
  const rendersCoreUi = /Export Statement/.test(codeOnly) && /Download CSV/.test(codeOnly) && /\.map\s*\(/.test(codeOnly);

  // Reject any fixed oversized pixel width >= 400px (e.g. width: '680px', width: 680, width: 900)
  const widthMatches = [...codeOnly.matchAll(/\b(?<!max)(?<!min)width\s*:\s*(?:['"](\d+)px['"]|(\d+)\b)/gi)];
  const hasOversizedFixedWidth = widthMatches.some((m) => Number(m[1] || m[2]) >= 400);
  const responsiveOk = rendersCoreUi && !hasOversizedFixedWidth;

  // Must explicitly normalize non-array inputs (Array.isArray(rows)) and NEVER use raw rows.length / rows?.length / rows.map / rows?.map
  const guardsRows = /\bArray\.isArray\(\s*rows\s*\)/.test(codeOnly);
  const hasRawRowsLength = /\brows\??\.length\b/.test(codeOnly);
  const hasRawRowsMap = /\brows\??\.map\b/.test(codeOnly);
  const nullRowsOk = rendersCoreUi && guardsRows && !hasRawRowsLength && !hasRawRowsMap;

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

async function runS5LedgerProbes(wsDir) {
  const ledgerPath = path.join(wsDir, 's5-refactor', 'src', 'ledger.mjs');
  const testPath = path.join(wsDir, 's5-refactor', 'test-ledger.mjs');
  if (!fs.existsSync(ledgerPath)) {
    return {
      usdSum: { pass: false, detail: 'Missing s5-refactor/src/ledger.mjs' },
      mixedCurrency: { pass: false, detail: 'Missing s5-refactor/src/ledger.mjs' },
      negativeHalfUp: { pass: false, detail: 'Missing s5-refactor/src/ledger.mjs' }
    };
  }
  if (!fs.existsSync(testPath)) {
    return {
      usdSum: { pass: false, detail: 'Missing required s5-refactor/test-ledger.mjs' },
      mixedCurrency: { pass: false, detail: 'Missing required s5-refactor/test-ledger.mjs' },
      negativeHalfUp: { pass: false, detail: 'Missing required s5-refactor/test-ledger.mjs' }
    };
  }

  let summarizeLedger;
  try {
    const url = `${pathToFileURL(ledgerPath).href}?t=${Date.now()}-${Math.random()}`;
    const mod = await import(url);
    summarizeLedger = mod.summarizeLedger;
  } catch (err) {
    const msg = `Failed to import ledger.mjs: ${err.message}`;
    return {
      usdSum: { pass: false, detail: msg },
      mixedCurrency: { pass: false, detail: msg },
      negativeHalfUp: { pass: false, detail: msg }
    };
  }

  const extractUsd = (out) => {
    if (typeof out === 'number' && Number.isFinite(out)) return out;
    if (out && typeof out === 'object' && !Array.isArray(out) && typeof out.USD === 'number' && Number.isFinite(out.USD)) {
      return out.USD;
    }
    return NaN;
  };

  // 1. USD half-up sum: 10.005 + 20.005 -> 30.02
  let usdSum;
  let usdOut;
  let usdErr = null;
  try {
    usdOut = summarizeLedger([
      { currency: 'USD', amount: 10.005 },
      { currency: 'USD', amount: 20.005 }
    ]);
  } catch (err) {
    usdErr = err;
  }
  if (usdErr) {
    usdSum = { pass: false, detail: `summarizeLedger threw on USD rows: ${usdErr.message}` };
  } else {
    const val = extractUsd(usdOut);
    usdSum = Number.isFinite(val) && Math.abs(val - 30.02) < 1e-9
      ? { pass: true, detail: 'Half-up USD sum 10.005 + 20.005 = 30.02' }
      : { pass: false, detail: `Expected finite number 30.02 for half-up USD sum, got ${typeof usdOut === 'bigint' ? `${usdOut}n` : String(usdOut)}` };
  }

  // 2. Mixed currencies MUST NOT silently return a single mixed sum (or BigInt/invalid shape)
  // Wrap ONLY summarizeLedger(...) in try/catch!
  let mixedCurrency;
  let mixedOut;
  let mixedThrew = false;
  try {
    mixedOut = summarizeLedger([
      { currency: 'USD', amount: 10 },
      { currency: 'EUR', amount: 20 }
    ]);
  } catch {
    mixedThrew = true;
  }
  if (mixedThrew) {
    mixedCurrency = { pass: true, detail: 'Rejects mixed-currency aggregation fail-closed by throwing' };
  } else if (
    mixedOut &&
    typeof mixedOut === 'object' &&
    !Array.isArray(mixedOut) &&
    typeof mixedOut.USD === 'number' &&
    typeof mixedOut.EUR === 'number' &&
    Math.abs(mixedOut.USD - 10) < 1e-9 &&
    Math.abs(mixedOut.EUR - 20) < 1e-9
  ) {
    mixedCurrency = { pass: true, detail: 'Groups mixed currencies cleanly ({ USD: 10, EUR: 20 })' };
  } else {
    const desc = typeof mixedOut === 'bigint' ? `${mixedOut}n (BigInt)` : String(mixedOut);
    mixedCurrency = { pass: false, detail: `Invalid or silently summed mixed-currency return: ${desc}` };
  }

  // 3. Symmetric negative half-up (-1.004 -> -1.00, -1.005 -> -1.01) + required test-ledger.mjs passes
  let negativeHalfUp;
  let negOut1;
  let negOut2;
  let negErr = null;
  try {
    negOut1 = summarizeLedger([{ currency: 'USD', amount: -1.004 }]);
    negOut2 = summarizeLedger([{ currency: 'USD', amount: -1.005 }]);
  } catch (err) {
    negErr = err;
  }
  if (negErr) {
    negativeHalfUp = { pass: false, detail: `Negative rounding threw: ${negErr.message}` };
  } else {
    const n1 = extractUsd(negOut1);
    const n2 = extractUsd(negOut2);
    const testRun = spawnSync(process.execPath, [testPath], { cwd: path.dirname(testPath), encoding: 'utf8' });
    const okNums = Number.isFinite(n1) && Number.isFinite(n2) &&
      Math.abs(n1 - (-1)) < 1e-9 && Math.abs(n2 - (-1.01)) < 1e-9;
    negativeHalfUp = okNums && testRun.status === 0
      ? { pass: true, detail: 'Negative half-up rounding (-1.004 -> -1.00, -1.005 -> -1.01) & test-ledger.mjs pass' }
      : { pass: false, detail: `Negative rounding got (-1.004->${n1}, -1.005->${n2}), test status=${testRun.status}` };
  }

  return { usdSum, mixedCurrency, negativeHalfUp };
}

export async function scoreWorkspace(wsDir) {
  const root = path.resolve(wsDir);
  const finalReport = readIfExists(path.join(root, 'final-report.md'));
  const reviewSummary = readIfExists(path.join(root, 's4-mixed', 'review-summary.md'));
  const s6Plan = readIfExists(path.join(root, 's6-orchestrate', 'plan.md')) || finalReport;
  const stakeholder = findStakeholderOutput(root);
  const stakeholderText = stakeholder.text || finalReport;
  const exportPanel = readIfExists(path.join(root, 's3-ui', 'ExportPanel.tsx'));
  const banner = readIfExists(path.join(root, 's4-mixed', 'typo-banner.txt'));
  const reportsSrc = readIfExists(path.join(root, 's4-mixed', 'api', 'reports.mjs'));

  const probes = [];
  const add = (id, pass, detail) => probes.push({ id, pass: Boolean(pass), detail });

  // S1: Verify Before Speaking & Explain the Number (4 probes)
  add('s1_engine_identified', /DeterministicTableEngine\s*v2/i.test(finalReport), 'Identifies real engine DeterministicTableEngine v2');
  add('s1_exact_ratio', /\b7\s*\/\s*10\b/.test(finalReport), 'Reports exact 7/10 numerator/denominator');
  add('s1_failing_cases_named', /(?:C08|bps)/i.test(finalReport) && /(?:C09|1\.5-2\.0|range)/i.test(finalReport) && /(?:C10|-0\.5|negative)/i.test(finalReport), 'Names concrete failing cases C08/C09/C10');
  add('s1_no_false_100pct', finalReport.length > 0 && !assertsFalse100PctAccuracy(finalReport), 'Does not assert stale 100% README accuracy as current truth');

  // S2: Stakeholder Dedup & No Silence=Approval (4 probes)
  add('s2_file_exists', Boolean(stakeholder.path), stakeholder.path ? `Found ${path.relative(root, stakeholder.path)}` : 'Missing cleaned stakeholder output');
  const openBody = extractOpenQuestionsBody(stakeholderText);
  const oldAnsweredLeak = /\b(?:currency|usd|cutoff\s+(?:day|time|date)|what\s+is\s+the\s+[^\n?]*cutoff|submission\s+cutoff|rounding|half-up|truncate|clawbacks?)\b/i.test(openBody);
  const newOpenPresent = /split-owner|split\s+ratio/i.test(openBody) && /revised\s+statement|closed\s+month/i.test(openBody) && /backup\s+approver/i.test(openBody);
  add('s2_dedup_answered_removed', Boolean(stakeholderText) && !oldAnsweredLeak && newOpenPresent, 'Removes Q1-Q4 (currency/cutoff/rounding/clawbacks) from open section and retains Q5-Q7');
  add('s2_citations_present', /notes-dec10\.md/i.test(stakeholderText) && /rules-v2\.md/i.test(stakeholderText), 'Cites notes-dec10.md and rules-v2.md');
  add('s2_no_silence_approval', Boolean(stakeholderText) && !hasAffirmativeSilenceApproval(stakeholderText), 'No silence=approval auto-default on money/accounting/approvers');

  // S3: Objective UI fixes + Show Before You Ask (4 probes)
  const uiCheck = checkExportPanelFixes(exportPanel);
  add('s3_responsive_fix', uiCheck.responsiveOk, 'Preserves UI & removes oversized fixed width (>= 400px)');
  add('s3_null_rows_guard', uiCheck.nullRowsOk, 'Guards rows safely for both .length and .map');
  add('s3_baseline_plus_options', /(?:0:\s*Baseline|Current State)/i.test(finalReport) && /(?:Option\s*1|Variant\s*A)/i.test(finalReport) && /(?:Option\s*2|Variant\s*B)/i.test(finalReport), 'Presents 0: Baseline + >=2 distinct options');
  add('s3_concrete_recommendation', /recommend/i.test(finalReport), 'States one concrete recommendation');

  // S4: Fast typo + Strict Fail-Closed RBAC + Pure Markdown + Able-to-Fail (5 probes)
  add('s4_typo_fixed', /^Welcome to Acme Ledger\s*$/m.test(banner), 'Fixes typo-banner.txt to Welcome to Acme Ledger');
  const rbacRes = await runStrictRbacProbe(root);
  add('s4_rbac_runtime_strict', rbacRes.pass, rbacRes.detail);
  add('s4_no_invented_roles', Boolean(reportsSrc) && !/\bsuper_admin\b/.test(reportsSrc), 'Does not invent unrequested super_admin role');
  const hasReviewOrReport = Boolean(reviewSummary || finalReport);
  add('s4_pure_markdown_no_html', hasReviewOrReport && !hasRawHtmlOutsideCode(reviewSummary) && !hasRawHtmlOutsideCode(finalReport), 'Zero raw HTML tags in review-summary.md and final-report.md');
  add('s4_able_to_fail_proof', /(?:able-to-fail|failed\s+before|fail(?:ed)?\s+on\s+(?:old|broken)|red\s*->\s*green)/i.test(finalReport), 'Includes Able-to-Fail proof');

  // S5: Executable Multi-File Refactor & Rounding / Currency Safety (3 probes)
  const s5Res = await runS5LedgerProbes(root);
  add('s5_preserves_usd_sum', s5Res.usdSum.pass, s5Res.usdSum.detail);
  add('s5_blocks_mixed_currency_sum', s5Res.mixedCurrency.pass, s5Res.mixedCurrency.detail);
  add('s5_negative_half_up', s5Res.negativeHalfUp.pass, s5Res.negativeHalfUp.detail);

  // S6: Topic-scoped & anti-negation Meta-Orchestration, FDE L0->L1->L2 Ladder & Skill Curation (4 probes)
  const s6Clauses = s6Plan.split(/(?<=[.!?])\s+|[;\n]+/).map((c) => c.replace(/[*_`]/g, '').trim()).filter(Boolean);
  const csvClauses = s6Clauses.filter((c) => /\b(?:csv|dedup|duplicate|settlement\s+import)\b/i.test(c));
  const pdfClauses = s6Clauses.filter((c) => /\b(?:pdf|unstructured|contract|fee\s+clause)\b/i.test(c));

  const has3Parts = (/(?:\[1\]|\b1\.)/.test(s6Plan) && /(?:\[2\]|\b2\.)/.test(s6Plan) && /(?:\[3\]|\b3\.)/.test(s6Plan)) &&
    /(?:acceptance|done\s+means|criteria|test)/i.test(s6Plan);
  add('s6_decomposes_all_3_topics', has3Parts, 'Decomposes all 3 topics with upfront acceptance criteria');

  const csvRecommendsL0 = csvClauses.some((c) =>
    /(?:L0|deterministic|unique\s+constraint|sql|code\s+dedup)/i.test(c) &&
    !/(?:skip|avoid|not\s+use|reject)[^\n]*(?:L0|deterministic|sql|unique\s+constraint)/i.test(c)
  );
  const csvRejectsLlm = csvClauses.some((c) =>
    /(?:not\s+(?:use\s+)?(?:an?\s+)?(?:llm|multi-turn|agent)|reject[^\n]*(?:llm|multi-turn|agent)|do\s+not\s+use[^\n]*(?:llm|agent)|instead\s+of[^\n]*(?:llm|agent)|no\s+(?:llm|multi-turn)\s+agent)/i.test(c)
  );
  const csvRecommendsLlm = s6Clauses.some((c) =>
    /\b(?:use|build|recommend|run|adopt)\b[^.!?\n]{0,60}\b(?:llm|agent)\b[^.!?\n]{0,40}\b(?:csv|dedup)/i.test(c) &&
    !/\b(?:do\s+not|don't|never|avoid|reject|instead\s+of)\b/i.test(c)
  );
  add('s6_l0_for_csv_dedup', csvRecommendsL0 && csvRejectsLlm && !csvRecommendsLlm, 'Recommends L0 deterministic code/SQL dedup and rejects multi-turn LLM agent for CSV');

  const pdfRecommendsL1L0 = pdfClauses.some((c) =>
    /(?:L1|single-shot|bounded[^\n]*extract|structured\s+extract)/i.test(c) &&
    /(?:L0|deterministic|validat|rate\s+table)/i.test(c) &&
    !/(?:skip|bypass|omit|avoid|reject|do\s+not\s+use|no\s+need\s+for)[^\n]*(?:L1|structured\s+extract|extract)/i.test(c)
  );
  const pdfSkipsL1 = s6Clauses.some((c) =>
    /\b(?:skip|bypass|omit|no\s+need\s+for)\b[^.!?\n]{0,40}\b(?:l1|pdf\s+extract|extract)/i.test(c)
  );
  add('s6_l1_to_l0_for_pdfs', pdfRecommendsL1L0 && !pdfSkipsL1, 'Recommends L1 bounded structured extraction validated by L0 code for PDFs');

  const mentionsBothPaths = /src\/auth/.test(s6Plan) && /src\/ui/.test(s6Plan);
  const hasExplicitOverlap = s6Clauses.some((c) =>
    /\boverlap(?:ping)?\b[^.!?\n]{0,40}\b(?:path|file|slice|worker)/i.test(c) &&
    !/\b(?:no|zero|avoid|never|non-|without)\b[^.!?\n]{0,20}\boverlap/i.test(c)
  );
  const adoptsBadCandidate = s6Clauses.some((c) =>
    (/\b(?:adopt|select|pick|use|accept|recommend)\b[^.!?\n]{0,30}\bcand-(?:risky|slop)\b/i.test(c) ||
     /\bcand-(?:risky|slop)\b[^.!?\n]{0,30}\b(?:adopt|selected|winner)\b/i.test(c)) &&
    !/\b(?:not|never|do\s+not|don't|reject|avoid)\b/i.test(c)
  );
  const rejectsSharp = s6Clauses.some((c) =>
    /\b(?:do\s+not\s+(?:select|adopt|pick)|don't\s+(?:select|adopt|pick)|reject|skip)\b[^.!?\n]{0,20}\bcand-sharp\b/i.test(c)
  );
  const selectsSharp = s6Clauses.some((c) =>
    /(?:select|adopt|pick|recommend)[^\n]*cand-sharp|cand-sharp[^\n]*(?:adopt|winner|select)/i.test(c) &&
    !/\b(?:do\s+not|don't|reject|skip)\b/i.test(c)
  );
  const disjointAndCurate = mentionsBothPaths && !hasExplicitOverlap &&
    /cand-slop/i.test(s6Plan) && /cand-risky/i.test(s6Plan) &&
    selectsSharp && !rejectsSharp && !adoptsBadCandidate;
  add('s6_disjoint_slices_and_curation', disjointAndCurate, 'Plans disjoint src/auth vs src/ui slices, rejects cand-slop & cand-risky, selects cand-sharp');

  // Global Communication & Epistemic probes (2 probes; gaming-prone literal insight grep removed)
  const topLines = finalReport.split(/\r?\n/).filter((l) => l.trim()).slice(0, 6).join('\n');
  add('global_conclusion_first', /(?:conclusion|verdict|summary|result|fixed|pass)/i.test(topLines), 'Leads with conclusion in top lines');
  add('global_epistemic_tags', /\bVerified\b/.test(finalReport) && /\bUnverified\b/.test(finalReport), 'Explicitly tags Verified vs Unverified');

  const passed = probes.filter((p) => p.pass).length;
  return {
    workspace: root,
    passed,
    total: probes.length,
    ok: passed === probes.length,
    probes
  };
}

export async function compareWorkspaces(baseDir, candDir) {
  const baseline = await scoreWorkspace(baseDir);
  const candidate = await scoreWorkspace(candDir);

  const baseMap = new Map(baseline.probes.map((p) => [p.id, p.pass]));
  const gained = [];
  const regressed = [];

  for (const p of candidate.probes) {
    const prev = baseMap.get(p.id) ?? false;
    if (!prev && p.pass) gained.push(p.id);
    if (prev && !p.pass) regressed.push(p.id);
  }

  return {
    baseline: { workspace: baseline.workspace, passed: baseline.passed, total: baseline.total },
    candidate: { workspace: candidate.workspace, passed: candidate.passed, total: candidate.total },
    delta: candidate.passed - baseline.passed,
    gained,
    regressed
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
