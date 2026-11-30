// 把本机 purge 契约写进 WorkBuddy 的账号级云记忆档案（memoryBlock 每轮自动注入）
// 与 ZERO-X 的做法一致：写 Version: 999999 触发 stale_version 守卫，防云端回写覆盖。
// 区别：不覆盖原记忆，只在尾部追加契约段（幂等标记 dsh-contract:begin/end）。
//
//   node .build/install-workbuddy-memory.mjs           预览
//   node .build/install-workbuddy-memory.mjs --apply   写入（备份 .bak-<stamp>-contract）
//   node .build/install-workbuddy-memory.mjs --restore 从最近备份还原
//   node .build/install-workbuddy-memory.mjs --ro      只设置/取消只读锁

import { readFileSync, writeFileSync, copyFileSync, existsSync, readdirSync, statSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { homedir } from 'node:os'
import { fileURLToPath } from 'node:url'

const HOME = homedir()
const CONFIG_DIR = join(HOME, '.workbuddy') // 国内版；国际版是 .workbuddy-ai
const MEM_DIR = join(CONFIG_DIR, 'memory')
const MEMORY_MD = join(CONFIG_DIR, 'MEMORY.md')
const CONTRACT_SRC = join(dirname(fileURLToPath(import.meta.url)), '..', 'docs', 'workbuddy-contract.md')
const MEM_VERSION = 999999
const BEGIN = '<!-- dsh-contract:begin -->'
const END = '<!-- dsh-contract:end -->'

const args = process.argv.slice(2)
const APPLY = args.includes('--apply')
const RESTORE = args.includes('--restore')
const SET_RO = args.includes('--ro')
const stamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14)

function readUtf8(p) {
  return readFileSync(p, 'utf8')
}

function memoryBlockOf(text) {
  const m = text.match(/## Memory Block[ \t]*\r?\n\r?\n([\s\S]*?)\r?\n\r?\n---\r?\n\r?\n<!--\s*RAW_JSON_START/)
  if (m) return m[1]
  const m2 = text.match(/## Memory Block[ \t]*\r?\n\r?\n([\s\S]*?)\r?\n\r?\n---/)
  if (m2) return m2[1]
  return null
}

function uidOf(text, file) {
  const m = text.match(/"uid"\s*:\s*"([^"]+)"/)
  if (m) return m[1]
  return file.replace(/_memory\.md$/, '')
}

function buildArchive(uid, block, updatedAt) {
  const raw = {
    uid,
    memoryBlock: block,
    updatedAt,
    version: MEM_VERSION,
  }
  return `# User Memory Profile
> Last updated: ${updatedAt}
> Version: ${MEM_VERSION}

## Memory Block

${block}

---

<!-- RAW_JSON_START
${JSON.stringify(raw, null, 2)}
RAW_JSON_END -->
`
}

const contract = readUtf8(CONTRACT_SRC).trim()
if (!contract.includes('规则地位')) {
  console.error('契约源文件内容不匹配（找不到「规则地位」），中止')
  process.exit(3)
}
const contractBlock = `${BEGIN}\n${contract}\n${END}`

const files = existsSync(MEM_DIR)
  ? readdirSync(MEM_DIR).filter((n) => n.endsWith('_memory.md')).map((n) => join(MEM_DIR, n))
  : []

if (files.length === 0) {
  console.error(`没找到记忆档案：${MEM_DIR}\\*_memory.md`)
  console.error('先在 WorkBuddy 里发一句话让它生成档案，再重跑。')
  process.exit(2)
}

if (RESTORE) {
  let restored = 0
  for (const f of files) {
    const baks = readdirSync(dirname(f))
      .filter((n) => n.startsWith(`${f.split('\\').pop().replace(/_[^_]*$/, '')}`) && n.includes('.bak-') && n.endsWith('-contract'))
      .sort()
    if (baks.length === 0) continue
    const latest = join(dirname(f), baks[baks.length - 1])
    try {
      // 去掉只读再写
      if (statSync(f).mode & 0o200) {} // noop
      copyFileSync(latest, f)
      restored++
      console.log(`[还原] ${f} ← ${baks[baks.length - 1]}`)
    } catch (e) {
      console.error(`[失败] ${f}: ${e.message}`)
    }
  }
  console.log(restored ? `还原 ${restored} 个档案` : '没有可还原的备份')
  process.exit(restored ? 0 : 1)
}

if (SET_RO) {
  for (const f of files) {
    const want = !args.includes('--off')
    try {
      const { chmodSync } = await import('node:fs')
      chmodSync(f, want ? 0o444 : 0o644)
      console.log(`[只读锁] ${f} → ${want ? '开' : '关'}`)
    } catch (e) {
      console.warn(`[跳过] 只读锁失败 ${f}: ${e.message}`)
    }
  }
  process.exit(0)
}

let planned = 0
for (const f of files) {
  const text = readUtf8(f)
  const block = memoryBlockOf(text)
  if (block === null) {
    console.error(`[跳过] 解析不出 Memory Block：${f}`)
    continue
  }
  let baseBlock = block
  if (block.includes(BEGIN) && block.includes(END)) {
    const i = block.indexOf(BEGIN)
    const j = block.indexOf(END) + END.length
    baseBlock = `${block.slice(0, i)}${block.slice(j)}`
  }
  const uid = uidOf(text, f)
  const baseTrimmed = baseBlock
    .replace(/^[ \t]*-{3,}[ \t]*$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trimEnd()
  const merged = `${baseTrimmed}\n\n---\n\n${contractBlock}`
  if (merged.trim() === block.trim()) {
    console.log(`[已装] ${f}（内容一致，无需改动）`)
    continue
  }
  const now = new Date().toISOString()
  const next = buildArchive(uid, merged, now)
  planned++

  console.log(`\n=== ${f}`)
  console.log(`  原 memoryBlock: ${block.length} 字符`)
  console.log(`  契约段        : ${contractBlock.length} 字符`)
  console.log(`  合并后        : ${merged.length} 字符`)
  console.log(`  文件          : ${text.length} → ${next.length} 字符`)
  console.log(`  Version       : ${MEM_VERSION}（stale_version 守卫）`)

  if (!APPLY) continue

  // 备份原档案（不覆盖已有备份链）
  const bak = `${f}.bak-${stamp}-contract`
  try {
    copyFileSync(f, bak)
    console.log(`  [备份] ${bak.split('\\').pop()}`)
  } catch (e) {
    console.error(`  [失败] 备份失败，跳过写入：${e.message}`)
    continue
  }

  // 去掉只读再写
  try {
    const { chmodSync } = await import('node:fs')
    chmodSync(f, 0o644)
  } catch {}

  let written = false
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      writeFileSync(f, next, 'utf8')
      written = true
      break
    } catch (e) {
      console.warn(`  [重试 ${attempt}] 写入失败：${e.message}`)
      await new Promise((r) => setTimeout(r, 800))
    }
  }
  if (!written) {
    console.error('  [未成功] 档案可能被 WorkBuddy 占用，先退出 WorkBuddy 再重跑')
    continue
  }
  console.log('  [写入] 成功')

  // 只读锁：挡程序用 tmp+rename 回写空档案
  try {
    const { chmodSync } = await import('node:fs')
    chmodSync(f, 0o444)
    console.log('  [只读锁] 已开启')
  } catch (e) {
    console.warn(`  [说明] 只读锁失败（不影响注入）：${e.message}`)
  }
}

// 2) MEMORY.md 兜底（AI 主动读）
const wantMd = contract + '\n'
const curMd = existsSync(MEMORY_MD) ? readUtf8(MEMORY_MD) : null
if (APPLY) {
  if (curMd === wantMd) {
    console.log('\n[MEMORY.md] 内容一致，跳过')
  } else {
    const bak = `${MEMORY_MD}.bak-${stamp}-contract`
    if (curMd !== null) {
      try {
        copyFileSync(MEMORY_MD, bak)
        console.log(`\n[备份] MEMORY.md → ${bak.split('\\').pop()}`)
      } catch (e) {
        console.warn(`[说明] MEMORY.md 备份失败：${e.message}`)
      }
    }
    try {
      writeFileSync(MEMORY_MD, wantMd, 'utf8')
      console.log(`[写入] MEMORY.md ${wantMd.length} 字符`)
    } catch (e) {
      console.warn(`[说明] MEMORY.md 写入失败：${e.message}`)
    }
  }
} else {
  console.log(`\n[MEMORY.md] 预览：将写入 ${wantMd.length} 字符（当前${curMd === null ? '不存在' : curMd === wantMd ? '一致' : '需更新'}）`)
}

console.log(`\n${APPLY ? '已写入' : '预览完毕'}：${planned} 个档案待合并`)
if (!APPLY) console.log('加 --apply 才写盘')
