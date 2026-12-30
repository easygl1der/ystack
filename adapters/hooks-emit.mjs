import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const GUARD_SCRIPT_PATH = path.join(__dirname, 'ystack-guard.mjs');

/**
 * Canonical YStack safety hook IR.
 * One source of truth emitted to:
 *  - Antigravity (~/.gemini/config/hooks.json): top-level named-object map with event arrays
 *  - Claude Code / Codex (~/.claude/hooks.json, ~/.codex/hooks.json): flat { "hooks": { "PreToolUse": [...] } }
 */
export const CANONICAL_HOOKS_IR = [
  {
    id: 'ystack-safety',
    event: 'PreToolUse',
    antigravityMatcher: 'run_command|read_file|view_file',
    claudeMatcher: 'Bash|Read',
    description: 'Block destructive rm, force-push to main, pipe-to-shell, and credential path reads via ystack-guard.mjs.'
  }
];

export function renderAntigravityHooks(guardPath = GUARD_SCRIPT_PATH) {
  const cmd = `node ${JSON.stringify(guardPath)} --mode antigravity`;
  return {
    'ystack-safety': {
      PreToolUse: [
        {
          matcher: 'run_command|read_file|view_file',
          hooks: [
            {
              type: 'command',
              command: cmd
            }
          ]
        }
      ]
    }
  };
}

export function renderClaudeCodexHooks(guardPath = GUARD_SCRIPT_PATH) {
  const cmd = `node ${JSON.stringify(guardPath)} --mode claude`;
  return {
    hooks: {
      PreToolUse: [
        {
          matcher: 'Bash|Read',
          hooks: [
            {
              type: 'command',
              command: cmd,
              id: 'ystack-safety'
            }
          ]
        }
      ]
    }
  };
}

export function mergeAntigravityHooks(existing, incoming) {
  const base = existing && typeof existing === 'object' && !Array.isArray(existing) ? { ...existing } : {};
  return {
    ...base,
    ...incoming
  };
}

export function mergeClaudeCodexHooks(existing, incoming) {
  const base = existing && typeof existing === 'object' && !Array.isArray(existing) ? { ...existing } : {};
  const existingHooks = base.hooks && typeof base.hooks === 'object' ? { ...base.hooks } : {};
  const mergedHooks = { ...existingHooks };

  for (const [event, entries] of Object.entries(incoming.hooks || {})) {
    const prevList = Array.isArray(existingHooks[event]) ? existingHooks[event] : [];
    const filtered = prevList.filter((item) => {
      const inner = Array.isArray(item?.hooks) ? item.hooks : [];
      return !inner.some((h) => h?.id === 'ystack-safety' || String(h?.command || '').includes('ystack-guard.mjs'));
    });
    mergedHooks[event] = [...filtered, ...entries];
  }

  return {
    ...base,
    hooks: mergedHooks
  };
}

export function emitHooks(options = {}) {
  const dryRun = Boolean(options.dryRun);
  const baseDir = options.dest ? path.resolve(options.dest) : os.homedir();
  const guardPath = options.guardPath || GUARD_SCRIPT_PATH;

  const antigravityPayload = renderAntigravityHooks(guardPath);
  const claudeCodexPayload = renderClaudeCodexHooks(guardPath);

  const outputs = [
    {
      harness: 'antigravity',
      path: path.join(baseDir, '.gemini', 'config', 'hooks.json'),
      payload: antigravityPayload,
      merge: mergeAntigravityHooks
    },
    {
      harness: 'claude',
      path: path.join(baseDir, '.claude', 'hooks.json'),
      payload: claudeCodexPayload,
      merge: mergeClaudeCodexHooks
    },
    {
      harness: 'codex',
      path: path.join(baseDir, '.codex', 'hooks.json'),
      payload: claudeCodexPayload,
      merge: mergeClaudeCodexHooks
    }
  ];

  const results = [];
  for (const item of outputs) {
    let merged = item.payload;
    let backedUp = false;
    const existed = fs.existsSync(item.path);

    if (existed) {
      const existingObj = JSON.parse(fs.readFileSync(item.path, 'utf8'));
      merged = item.merge(existingObj, item.payload);
    }

    if (!dryRun) {
      fs.mkdirSync(path.dirname(item.path), { recursive: true });
      if (existed) {
        fs.copyFileSync(item.path, `${item.path}.bak`);
        backedUp = true;
      }
      fs.writeFileSync(item.path, `${JSON.stringify(merged, null, 2)}\n`, 'utf8');
    }

    results.push({
      harness: item.harness,
      path: item.path,
      merged: existed,
      backedUp,
      payload: merged
    });
  }

  return {
    dryRun,
    ruleCount: CANONICAL_HOOKS_IR.length,
    outputs: results
  };
}
