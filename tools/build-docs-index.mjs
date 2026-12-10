/**
 * 生成 docs/INDEX.md —— 项目文档导航页
 *
 * 不复用 chronicle 的 renderIndexMarkdown（它只吐一行「- [ADR](docs/adr) — 27 records」），
 * 也不用它的 extractAdrStatus（只认英文状态）；本仓库 ADR 用中文「- 状态：已采纳（2026-11-22）」。
 * 这里直接解析文件头三行，状态做英文归一后输出表格。
 *
 * 触发时机：新增 ADR、新增 devlog、新增 docs 根下的专题文档后重跑。
 */
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const root = process.cwd()
const adrDir = join(root, 'docs', 'adr')

const STATUS_MAP = {
  已采纳: 'Accepted',
  已接受: 'Accepted',
  采纳: 'Accepted',
  已否决: 'Rejected',
  已拒绝: 'Rejected',
  否决: 'Rejected',
  已停用: 'Deprecated',
  已撤回: 'Withdrawn',
  已取代: 'Superseded',
  提议中: 'Proposed',
  草案: 'Draft',
}

function parseAdr(file) {
  const text = readFileSync(join(adrDir, file), 'utf8')
  const lines = text.split(/\r?\n/)
  const h1 = lines.find((l) => /^#\s+/.test(l)) || ''
  let title = h1.replace(/^#\s+/, '').replace(/^\d+[.)]?\s*/, '').trim()
  if (!title) title = file.replace(/\.md$/, '').replace(/^\d+[-_]?/, '').replace(/-/g, ' ')

  const statusLine = lines.find((l) => /^\s*(?:[-*]\s*)?\**\s*状态\s*\**\s*[:：]/.test(l)) || ''
  const raw = statusLine.replace(/^\s*(?:[-*]\s*)?\**\s*状态\s*\**\s*[:：]\s*/, '').replace(/\**/g, '').trim()
  const statusWord = raw.replace(/[（(].*?[）)]/g, '').trim()
  const status = STATUS_MAP[statusWord] || statusWord || 'Unknown'

  // 日期两处来源：独立的「日期：」行（0001–0003 就是这种），或状态行括号里
  const dateLine = lines.find((l) => /^\s*(?:[-*]\s*)?\**\s*日期\s*\**\s*[:：]/.test(l)) || ''
  const dateFromLine = /(\d{4}-\d{2}-\d{2})/.exec(dateLine)
  const dateFromStatus = /(\d{4}-\d{2}-\d{2})/.exec(raw)
  const date = dateFromLine ? dateFromLine[1] : dateFromStatus ? dateFromStatus[1] : ''

  const number = (file.match(/^(\d+)/) || [])[1] || ''
  return { number, file, title, status, date }
}

const adrs = existsSync(adrDir)
  ? readdirSync(adrDir).filter((f) => f.endsWith('.md')).sort().map(parseAdr)
  : []

const devlogDir = join(root, 'docs', 'devlog')
const devlogs = existsSync(devlogDir)
  ? readdirSync(devlogDir).filter((f) => f.endsWith('.md')).sort().reverse()
  : []

const topics = readdirSync(join(root, 'docs'))
  .filter((f) => f.endsWith('.md') && f !== 'INDEX.md')
  .sort()

// devlog 展开成小节目录：一个文件几十节，只挂文件名等于没索引
const devlogSection = devlogs.length
  ? devlogs
      .map((f) => {
        const text = readFileSync(join(devlogDir, f), 'utf8')
        const secs = []
        text.split(/\r?\n/).forEach((l, i) => {
          if (/^##\s+/.test(l)) secs.push({ title: l.replace(/^##\s+/, '').trim(), line: i + 1 })
        })
        const head = `- **[${f}](devlog/${encodeURI(f)})** — ${secs.length} 节`
        if (!secs.length) return head
        const body = secs.map((s) => `  - [${s.title}](devlog/${encodeURI(f)}#L${s.line})`).join('\n')
        return `${head}\n${body}`
      })
      .join('\n')
  : '（暂无）'

const counts = new Map()
for (const a of adrs) counts.set(a.status, (counts.get(a.status) || 0) + 1)
const statusLine = [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([s, n]) => `${s} ${n}`).join(' · ')

const adrRows = adrs
  .map((a) => `| ${a.number} | [${a.title}](adr/${encodeURI(a.file)}) | ${a.status} | ${a.date || '—'} |`)
  .join('\n')

const out = `# 文档索引

> 由 \`tools/build-docs-index.mjs\` 生成，**不要手改**。加完 ADR / devlog / 专题文档后重跑：
> \`node tools\\build-docs-index.mjs\`

## 概览

| 类别 | 数量 |
|---|---|
| 架构决策记录（ADR） | ${adrs.length} |
| 开发日志（devlog） | ${devlogs.length} |
| 专题文档 | ${topics.length} |

ADR 状态：${statusLine || '—'}

## 架构决策记录

| No. | 标题 | 状态 | 日期 |
|---|---|---|---|
${adrRows || '| — | （暂无） | — | — |'}

## 开发日志

> 每个文件展开成小节目录，点标题跳到对应行号。

${devlogSection}

## 专题文档

${topics.length ? topics.map((f) => `- [${f}](${encodeURI(f)})`).join('\n') : '（暂无）'}
`

writeFileSync(join(root, 'docs', 'INDEX.md'), out, 'utf8')
console.log(`wrote docs/INDEX.md  ADR=${adrs.length} devlog=${devlogs.length} topics=${topics.length}`)
console.log(`状态分布: ${statusLine}`)
