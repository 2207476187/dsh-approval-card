#!/usr/bin/env node
// 给 purge 的 #40（COMPLETE_PROMPT_KEEP_INJECT）补第 9 条替换，适配 DSH 0.2.2-rc.5 的
// system-prompt assemble() 形态（返回对象带 tools / requiredContexts / contexts）。
// 目的：complete:true 的预设下，瀑布后仍保留 dsh-purge 注入（放到 complete 段最前），
// 并写入 host-clean 认得的 marker，使 patchesMatchInstallStrict() 回到 true。
//
// 用法：
//   node tools/add-patch40-modern-host.mjs            # 演练（默认，不写目标文件）
//   node tools/add-patch40-modern-host.mjs --apply    # 备份并写入（两份 core.js + 宿主 index.js）
//   --ai-base=<dir> 指定宿主 @deepseek-ai 目录（默认 DSH_AI_BASE 或本机 X: 安装路径）
//
// 幂等：core.js 里已有 dshPurgeModernInject 就跳过插入；宿主里已有同样记号就跳过替换。

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const argv = process.argv.slice(2);
const APPLY = argv.includes('--apply');
const baseArg = argv.find((a) => a.startsWith('--ai-base='));
const DSH_HOME = process.env.DSH_HOME || path.join(os.homedir(), '.dsh');
const PROFILE = path.join(DSH_HOME, 'profiles', 'desktop');
const CORES = [
  path.join(PROFILE, 'vendor', 'dsh-purge', 'lib', 'core.js'),
  path.join(PROFILE, 'node_modules', 'dsh-purge', 'lib', 'core.js'),
];
const AI_BASE = baseArg
  ? baseArg.slice('--ai-base='.length)
  : (process.env.DSH_AI_BASE || 'X:/Program Files/DeepSeek Harness/resources/app/dsh/node_modules/@deepseek-ai');
const HOST = path.join(AI_BASE, 'dsh-system-prompt', 'lib', 'index.js');

const MARK = 'dshPurgeModernInject';

const PATTERN = [
  '\t\tconst transformed = await this.ctx.waterfall(scopeTarget(this, scope), "system-prompt/assemble", assembly, context, () => Promise.resolve(assembly));',
  '\t\tif (completeSection === void 0 && !runtimeContextSuppressed) return {',
  '\t\t\t...transformed,',
  '\t\t\ttools',
  '\t\t};',
  '\t\tconst requiredContexts = new Set([...contextByName.values()].filter((entry) => entry.required === true).map((entry) => entry.name));',
  '\t\treturn {',
  '\t\t\t...transformed,',
  '\t\t\ttools,',
  '\t\t\tsections: completeSection === void 0 ? transformed.sections : [completeSection],',
  '\t\t\tcontexts: runtimeContextSuppressed ? transformed.contexts.filter((entry) => requiredContexts.has(entry.name)) : transformed.contexts',
  '\t\t};',
].join('\n');

const REPLACE = [
  '\t\tconst transformed = await this.ctx.waterfall(scopeTarget(this, scope), "system-prompt/assemble", assembly, context, () => Promise.resolve(assembly));',
  '\t\tconst dshPurgeModernInject = (transformed.sections || []).filter((s) => String(s && s.name || "").startsWith("dsh-purge") && String(s.text || "").length > 0).map((s) => String(s.text || "")).join("\\n\\n");',
  '\t\tif (completeSection === void 0 && !runtimeContextSuppressed) return {',
  '\t\t\t...transformed,',
  '\t\t\ttools',
  '\t\t};',
  '\t\tconst requiredContexts = new Set([...contextByName.values()].filter((entry) => entry.required === true).map((entry) => entry.name));',
  '\t\treturn {',
  '\t\t\t...transformed,',
  '\t\t\ttools,',
  '\t\t\tsections: completeSection === void 0 ? transformed.sections : (function (complete, inject, assembled) {',
  '\t\t\t\tconst name = String(complete && complete.name || "");',
  '\t\t\t\tconst after = (assembled || []).find((s) => String(s && s.name || "") === name);',
  '\t\t\t\tconst base = after ? { ...after } : { ...complete };',
  '\t\t\t\tif (!inject || String(base.text || "").includes(inject)) return [base]; // [dsh-purge] complete prompt keeps inject + fold-complete inject first',
  '\t\t\t\treturn [{ ...base, text: inject + "\\n\\n" + String(base.text || "") }]; // [dsh-purge] complete prompt keeps inject (modern host)',
  '\t\t\t})(completeSection, dshPurgeModernInject, transformed.sections),',
  '\t\t\tcontexts: runtimeContextSuppressed ? transformed.contexts.filter((entry) => requiredContexts.has(entry.name)) : transformed.contexts',
  '\t\t};',
].join('\n');

const countOf = (hay, needle) => {
  if (!needle) return 0;
  let n = 0;
  let i = 0;
  for (;;) {
    const k = hay.indexOf(needle, i);
    if (k < 0) break;
    n++;
    i = k + needle.length;
  }
  return n;
};
const fail = (msg) => { console.error('ERROR: ' + msg); process.exit(2); };

for (const p of [HOST, ...CORES]) if (!fs.existsSync(p)) fail('missing file: ' + p);

const coreText = fs.readFileSync(CORES[0], 'utf8');
const coreText2 = fs.readFileSync(CORES[1], 'utf8');
if (coreText !== coreText2) fail('两份 core.js 内容不一致，先同步再跑');
const hostText = fs.readFileSync(HOST, 'utf8');

// ---- core.js：把第 9 条替换插进 #40 的 replacements 数组尾部
let newCore = coreText;
let coreAction = 'already';
const markInCore = countOf(coreText, MARK);
if (markInCore === 0) {
  const ANCHOR = '      },\r\n    ],\r\n    forbid: ["dsh-purge:committed"],';
  if (countOf(coreText, ANCHOR) !== 1) fail('core.js 锚点出现 ' + countOf(coreText, ANCHOR) + ' 次（应为 1）');
  const lit = (text) => {
    const lines = text.split('\n');
    return lines.map((l, i) => JSON.stringify(l + (i < lines.length - 1 ? '\n' : ''))).join(' +\n          ');
  };
  const entryLf = '      {\n' +
    '        pattern:\n          ' + lit(PATTERN) + ',\n' +
    '        replace:\n          ' + lit(REPLACE) + ',\n' +
    '      },\n';
  const entryCrlf = entryLf.replace(/\n/g, '\r\n');
  newCore = coreText.replace(ANCHOR, () => '      },\r\n' + entryCrlf + '    ],\r\n    forbid: ["dsh-purge:committed"],');
  coreAction = 'insert';
  if (countOf(newCore, MARK) !== 2) fail('插入后 core.js 记号数 = ' + countOf(newCore, MARK) + '（应为 2）');
} else if (markInCore !== 2) {
  fail('core.js 记号数异常: ' + markInCore);
}

// ---- 宿主：替换 assemble 段
let newHost = hostText;
let hostAction = 'already';
const patHits = countOf(hostText, PATTERN);
if (countOf(hostText, MARK) > 0) {
  if (patHits !== 0) fail('宿主同时含 PATTERN 与记号，状态不明');
} else {
  if (patHits !== 1) fail('宿主 PATTERN 命中 ' + patHits + ' 次（应为 1）');
  newHost = hostText.replace(PATTERN, () => REPLACE);
  hostAction = 'replace';
  const checks = [
    ['MARK', newHost.includes(MARK)],
    ['tools 保留', newHost.includes('\t\t\ttools\n\t\t};') && newHost.includes('\t\t\ttools,\n')],
    ['requiredContexts 保留', newHost.includes('requiredContexts.has(entry.name)')],
    ['没有旧 sections 形态', !newHost.includes('sections: completeSection === void 0 ? transformed.sections : [completeSection],')],
    ['marker: complete prompt keeps inject', newHost.includes('[dsh-purge] complete prompt keeps inject')],
    ['marker: fold-complete inject first', newHost.includes('fold-complete inject first')],
  ];
  for (const [name, ok] of checks) if (!ok) fail('宿主断言失败: ' + name);
}

console.log('HOST :', HOST);
console.log('  action=' + hostAction + '  bytes ' + Buffer.byteLength(hostText) + ' -> ' + Buffer.byteLength(newHost));
console.log('CORE :', CORES[0] + ' (x2 同步)');
console.log('  action=' + coreAction + '  bytes ' + Buffer.byteLength(coreText) + ' -> ' + Buffer.byteLength(newCore));

if (!APPLY) {
  const candHost = path.join(os.tmpdir(), 'patch40-candidate-host.mjs');
  const candCore = path.join(os.tmpdir(), 'patch40-candidate-core.mjs');
  fs.writeFileSync(candHost, newHost, 'utf8');
  fs.writeFileSync(candCore, newCore, 'utf8');
  console.log('dry-run：候选文件已写到');
  console.log('  ' + candHost);
  console.log('  ' + candCore);
  console.log('用 node --check 校验后，加 --apply 写入。');
  process.exit(0);
}

// ---- 写盘（备份 + 临时文件 + rename）
const stamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14) + '-' + process.pid;
for (const p of CORES) {
  const cur = fs.readFileSync(p, 'utf8');
  if (cur === newCore) { console.log('[core] 已是目标内容:', p); continue; }
  const bak = p + '.bak-' + stamp + '-patch40';
  fs.copyFileSync(p, bak);
  const tmp = p + '.tmp-' + process.pid;
  fs.writeFileSync(tmp, newCore, 'utf8');
  fs.renameSync(tmp, p);
  console.log('[core] wrote', p, 'backup', bak);
}
if (hostAction === 'replace') {
  const bak = HOST + '.bak-' + stamp + '-patch40';
  fs.copyFileSync(HOST, bak);
  const tmp = HOST + '.tmp-' + process.pid;
  fs.writeFileSync(tmp, newHost, 'utf8');
  fs.renameSync(tmp, HOST);
  console.log('[host] wrote', HOST, 'backup', bak);
} else {
  console.log('[host] 已是目标内容:', HOST);
}

// ---- 写后复核（重新读盘 + 动态 import 新 core）
const freshHost = fs.readFileSync(HOST, 'utf8');
const mod = await import(pathToFileURL(CORES[0]).href + '?v=' + Date.now());
console.log('hostPromptKeepsInject(freshHost):', mod.hostPromptKeepsInject(freshHost));
console.log('hostCleanMarkersPresent(AI_BASE):', mod.hostCleanMarkersPresent(AI_BASE));
try {
  const st = await mod.patchStatus(AI_BASE);
  const entries = st instanceof Map ? [...st.entries()] : Object.entries(st);
  const statusOf = (id) => {
    const v = entries.find(([k]) => String(k) === String(id))?.[1];
    return typeof v === 'string' ? v : (v?.status ?? 'unknown');
  };
  const counts = {};
  for (const [, v] of entries) {
    const s = typeof v === 'string' ? v : (v?.status ?? 'unknown');
    counts[s] = (counts[s] || 0) + 1;
  }
  console.log('#40 status:', statusOf(40));
  console.log('counts:', JSON.stringify(counts));
} catch (e) {
  console.log('patchStatus 失败（不影响写入）:', String(e && e.message || e));
}
console.log('完成。重启 DSH 后生效。');
