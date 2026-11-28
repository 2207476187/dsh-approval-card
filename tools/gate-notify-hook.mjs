// gate-notify-hook.mjs —— 给 gate-bridge.mjs 装「需要人介入时提醒我」
//
// 做什么：当 gate 判定为 ask / deny（也就是马上要弹审批卡）时，
//   后台拉起 rules\notify-approval.ps1 —— 响一声 + 右下角卡片。
//   none 分支在调用点之前就已 exit，不会响。
//
// 为什么要绕 cmd /c start：
//   detached + stdio ignore 直接 spawn powershell.exe 时，进程没有控制台，
//   WinForms 起不来，脚本秒退（exit 0、什么都不显示）。经 `cmd /c start "" /min`
//   给它一个新控制台就正常了；代价是任务栏会有一个最小化窗口陪着卡片那几秒。
//
// 用法：
//   node tools/gate-notify-hook.mjs            # 预览，不写盘
//   node tools/gate-notify-hook.mjs --apply    # 写盘（写 ~/.dsh 需 danger-full-access）
//
// 幂等：文件里已有 notifyApproval( 就跳过。
// 三个锚点各须恰好命中 1 次，否则 exit 3（不猜）。

import { readFileSync, writeFileSync, copyFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { homedir } from 'node:os'

const GATE = join(
  homedir(),
  '.dsh',
  'profiles',
  'desktop',
  'plugins',
  'dsh-hooks-shim',
  'rules',
  'gate-bridge.mjs',
)

const apply = process.argv.includes('--apply')
const stamp = new Date()
  .toISOString()
  .replace(/[-:T]/g, '')
  .slice(0, 14)

if (!existsSync(GATE)) {
  console.error(`找不到 gate 脚本：${GATE}`)
  process.exit(3)
}

const src = readFileSync(GATE, 'utf8')
const eol = src.includes('\r\n') ? '\r\n' : '\n'

if (src.includes('notifyApproval(')) {
  console.log('已经装过了（文件里存在 notifyApproval 调用），不需要改动。')
  process.exit(0)
}

// ---- 锚点 1：import 区 ----
const A1_OLD = "import { isAbsolute, join, resolve, sep, dirname } from 'node:path'"
const A1_NEW = [
  A1_OLD,
  "import { spawn } from 'node:child_process'",
  "import { tmpdir } from 'node:os'",
  "import { fileURLToPath } from 'node:url'",
  "import { readFileSync as readStamp, writeFileSync as writeStamp } from 'node:fs'",
].join(eol)

// ---- 锚点 2：notify 函数 ----
const A2_OLD = '/* ============================ 主流程 ============================ */'
const A2_NEW = [
  '/* ============================ 桌面提醒 ============================ */',
  '',
  '/**',
  ' * 需要人介入时提醒：响一声 + 右下角卡片。',
  ' *',
  ' * 经 `cmd /c start "" /min` 起 powershell：直接 detached spawn 的话子进程没有',
  ' * 控制台，WinForms 起不来、脚本秒退且不报错（实测 exit 0、窗口不出现）。',
  ' * 整段包在 try 里，stdio 走 ignore（受限令牌下 pipe 会 EPERM），不阻塞 hook 返回。',
  ' */',
  'const NOTIFY_SCRIPT = join(dirname(fileURLToPath(import.meta.url)), "notify-approval.ps1")',
  'const NOTIFY_STAMP = join(tmpdir(), "dsh-gate-notify.stamp")',
  'const NOTIFY_MIN_GAP_MS = 3000',
  '',
  '/** cmd 的元字符会把命令行拆坏，先洗一遍（reason 里常有引号和空格路径）。 */',
  'function notifySafeText(value, limit) {',
  '  return String(value || "")',
  '    .replace(/["%&|<>^]/g, " ")',
  '    .replace(/\\s+/g, " ")',
  '    .trim()',
  '    .slice(0, limit)',
  '}',
  '',
  'function notifyApproval(decision, reason) {',
  '  try {',
  '    const now = Date.now()',
  '    let last = 0',
  '    try { last = Number(readStamp(NOTIFY_STAMP, "utf8").trim()) || 0 } catch {}',
  '    if (now - last < NOTIFY_MIN_GAP_MS) return',
  '    try { writeStamp(NOTIFY_STAMP, String(now)) } catch {}',
  '',
  '    const title = decision === "deny" ? "DSH 已拒绝一个操作" : "DSH 在等你审批"',
  '    const body = notifySafeText(reason, 200)',
  '    const line =',
  '      \'start "" /min powershell.exe -NoProfile -NonInteractive -ExecutionPolicy Bypass -File "\' +',
  '      NOTIFY_SCRIPT +',
  '      \'" -Title "\' +',
  '      title +',
  '      \'" -Body "\' +',
  '      body +',
  '      \'"\'',
  '    const child = spawn(line, {',
  '      shell: true,',
  '      stdio: "ignore",',
  '      detached: true,',
  '      windowsHide: true,',
  '    })',
  '    child.on("error", () => {})',
  '    child.unref()',
  '  } catch {',
  '    // 提醒是增值服务，坏了也不该阻断会话',
  '  }',
  '}',
  '',
  A2_OLD,
].join(eol)

// ---- 锚点 3：调用点 ----
const A3_OLD = [
  '  process.stdout.write(',
  '    JSON.stringify({',
  '      hookSpecificOutput: {',
].join(eol)
const A3_NEW = [
  '  // 走到这里说明要弹卡了（none 已提前退出）：响一声 + 右下角卡片',
  '  notifyApproval(result.decision, result.reason)',
  '',
  A3_OLD,
].join(eol)

for (const [name, needle] of [
  ['import 区', A1_OLD],
  ['主流程标记', A2_OLD],
  ['stdout 输出点', A3_OLD],
]) {
  const hits = src.split(needle).length - 1
  if (hits !== 1) {
    console.error(`锚点「${name}」命中 ${hits} 次（要求恰好 1 次），拒绝猜——请手工确认。`)
    process.exit(3)
  }
}

let out = src
out = out.replace(A1_OLD, A1_NEW)
out = out.replace(A2_OLD, A2_NEW)
out = out.replace(A3_OLD, A3_NEW)

for (const [name, needle] of [
  ['spawn import', "import { spawn } from 'node:child_process'"],
  ['notify 函数', 'function notifyApproval('],
  ['调用点', 'notifyApproval(result.decision, result.reason)'],
]) {
  if (!out.includes(needle)) {
    console.error(`自检失败：缺少「${name}」`)
    process.exit(3)
  }
}

if (!apply) {
  console.log('预览（未写盘）：')
  console.log(`  目标 ${GATE}`)
  console.log(`  原始 ${src.length} 字符，改后 ${out.length} 字符（+${out.length - src.length}）`)
  console.log(`  备份将写作 ${GATE}.bak-${stamp}-notify`)
  console.log('  再跑一次加 --apply 才写盘。')
  process.exit(0)
}

copyFileSync(GATE, `${GATE}.bak-${stamp}-notify`)
writeFileSync(GATE, out, 'utf8')
console.log(`已写盘：${GATE}`)
console.log(`  备份：${GATE}.bak-${stamp}-notify`)
console.log(`  字节：${src.length} → ${out.length}（+${out.length - src.length}）`)
