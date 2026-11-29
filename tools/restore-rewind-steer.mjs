#!/usr/bin/env node
/**
 * 定点还原 purge 的 #58 / #75 / #86 留下的三处代码改动。
 *
 * 为什么不用 .dshpurge.bak 整文件覆盖：
 *   - dsh-session 的备份缺「rewind markers stay off the model transcript」那一段
 *   - dsh-agent-loop 的备份比 live 少 251 字节，混着 #68 / #89 的改动
 * 整文件覆盖会把别的补丁一起回滚，所以只能逐处替换。
 *
 * #58  REWIND_SKIP_DERIVE      dsh-session        把单行 case 拆成了三行
 * #75  REWIND_RESET_TODOS      dsh-tool-todo      插了六行 rewind 重置块
 * #86  SESSION_QUEUE_STEER_INTERRUPT  dsh-agent-loop 只多了尾部注释
 *
 * 用法：
 *   node tools/restore-rewind-steer.mjs            预览
 *   node tools/restore-rewind-steer.mjs --apply    写盘（需 danger-full-access）
 *   node tools/restore-rewind-steer.mjs --apply --file <path>   只处理某一个文件（测试用）
 */

import { readFileSync, writeFileSync, existsSync, copyFileSync, statSync } from 'node:fs';
import { join, basename } from 'node:path';
import { homedir } from 'node:os';

const DSH_AI_BASE = process.env.DSH_AI_BASE
  || 'X:\\Program Files\\DeepSeek Harness\\resources\\app\\dsh\\node_modules\\@deepseek-ai';

const APPLY = process.argv.includes('--apply');
const ONLY = (() => {
  const i = process.argv.indexOf('--file');
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : null;
})();

const T = '\t';

const EDITS = [
  {
    id: '#58',
    pkg: 'dsh-session',
    rel: join('lib', 'index.js'),
    note: 'rewind 判断行删掉，恢复官方单行 case',
    from: [
      `${T}${T}case "user/message":`,
      `${T}${T}${T}if (typeof event.data?.id === "string" && event.data.id.indexOf("rewind-") === 0) return null;`,
      `${T}${T}${T}return event.data; // [dsh-purge] rewind markers stay off the model transcript`,
    ].join('\n'),
    to: `${T}${T}case "user/message": return event.data;`,
  },
  {
    id: '#75',
    pkg: 'dsh-tool-todo',
    rel: join('lib', 'index.js'),
    note: '删掉 rewind 重置 todo 的六行插入块',
    from: [
      `${T}${T}${T}if (event.type === "user/message") {`,
      `${T}${T}${T}${T}const id = event.data && event.data.id;`,
      `${T}${T}${T}${T}if (typeof id === "string" && id.indexOf("rewind-") === 0 && Array.isArray(state)) {`,
      `${T}${T}${T}${T}${T}return state.map((item) => ({ ...item, status: "pending" })); // [dsh-purge] rewind resets completed todos`,
      `${T}${T}${T}${T}}`,
      `${T}${T}${T}}`,
    ].join('\n'),
    to: '',
  },
  {
    id: '#86',
    pkg: 'dsh-agent-loop',
    rel: join('lib', 'index.js'),
    note: 'steer() 那行去掉 purge 注释',
    from: `${T}${T}this.send(input, "next-step", true); // [dsh-purge-86] steer() stays next-step for send_message`,
    to: `${T}${T}this.send(input, "next-step", true);`,
  },
];

function stamp() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}

const STAMP = stamp();
let changed = 0;
let failed = 0;

for (const edit of EDITS) {
  const file = join(DSH_AI_BASE, edit.pkg, edit.rel);
  if (ONLY && !file.toLowerCase().includes(ONLY.toLowerCase())) continue;
  console.log(`\n[${edit.id}] ${edit.pkg}/${edit.rel}`);
  console.log(`  说明：${edit.note}`);

  if (!existsSync(file)) {
    console.log('  ✗ 文件不存在，跳过');
    failed++;
    continue;
  }

  const raw = readFileSync(file, 'utf8');
  const crlf = raw.includes('\r\n');
  let text = crlf ? raw.split('\r\n').join('\n') : raw;
  const before = text.length;

  if (!text.includes(edit.from)) {
    const already = !text.includes('[dsh-purge] rewind') && !text.includes('[dsh-purge-86]');
    console.log(already ? '  · 已是官方形态，无需改动' : '  ✗ 没找到待替换片段，跳过（可能已被别的补丁改过）');
    if (!already) failed++;
    continue;
  }

  const count = text.split(edit.from).length - 1;
  if (count !== 1) {
    console.log(`  ✗ 待替换片段出现 ${count} 次（要求恰好 1 次），拒绝改动`);
    failed++;
    continue;
  }

  let next = text.replace(edit.from, edit.to);
  // 删块后可能留下空行：把「连续两个空行」压成一个
  next = next.replace(/\n\n\n+/g, '\n\n');

  const after = next.length;
  console.log(`  ${before} → ${after} 字符（${after - before >= 0 ? '+' : ''}${after - before}）`);

  if (!APPLY) {
    console.log('  （预览，未写盘；加 --apply 执行）');
    continue;
  }

  const bak = `${file}.bak-${STAMP}-rewind`;
  copyFileSync(file, bak);
  writeFileSync(file, crlf ? next.split('\n').join('\r\n') : next, 'utf8');
  const size = statSync(file).size;
  console.log(`  ✓ 已写入，${size.toLocaleString()} B；备份 ${basename(bak)}`);
  changed++;
}

console.log(`\n结果：写盘 ${changed} 处，失败/跳过 ${failed} 处${APPLY ? '' : '（预览模式）'}`);
if (failed > 0 && APPLY) process.exit(3);
