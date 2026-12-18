# 文档索引

> 由 `tools/build-docs-index.mjs` 生成，**不要手改**。加完 ADR / devlog / 专题文档后重跑：
> `node tools\build-docs-index.mjs`

## 概览

| 类别 | 数量 |
|---|---|
| 架构决策记录（ADR） | 27 |
| 开发日志（devlog） | 2 |
| 专题文档 | 4 |

ADR 状态：Accepted 27

## 架构决策记录

| No. | 标题 | 状态 | 日期 |
|---|---|---|---|
| 0001 | [审批卡文案改由独立插件接管，且只改写 displayReason](adr/0001-%E5%AE%A1%E6%89%B9%E5%8D%A1%E6%96%87%E6%A1%88%E7%94%B1%E7%8B%AC%E7%AB%8B%E6%8F%92%E4%BB%B6%E6%94%B9%E5%86%99-displayReason.md) | Accepted | 2026-11-03 |
| 0002 | [用本地补丁脚本修审批门的路径截断](adr/0002-%E6%9C%AC%E5%9C%B0%E8%A1%A5%E4%B8%81%E4%BF%AE%E5%AE%A1%E6%89%B9%E9%97%A8%E8%B7%AF%E5%BE%84%E6%88%AA%E6%96%AD.md) | Accepted | 2026-11-04 |
| 0003 | [外部 skill 装进 `$DSH_HOME\skills`，并把它当依赖对待](adr/0003-%E5%A4%96%E9%83%A8-skill-%E8%A3%85%E8%BF%9B-DSH_HOME-%E5%B9%B6%E5%BD%93%E4%BE%9D%E8%B5%96%E5%AF%B9%E5%BE%85.md) | Accepted | 2026-11-21 |
| 0004 | [停用 purge 的审批旁路补丁，把默认权限交回 defaultPreset](adr/0004-%E5%81%9C%E7%94%A8-purge-%E5%AE%A1%E6%89%B9%E6%97%81%E8%B7%AF%E8%A1%A5%E4%B8%81.md) | Accepted | 2026-11-22 |
| 0005 | [停用 purge 的「网页外部内容降级」补丁，恢复 untrusted 提示](adr/0005-%E5%81%9C%E7%94%A8-purge-%E7%BD%91%E9%A1%B5%E4%B8%8D%E5%8F%AF%E4%BF%A1%E9%99%8D%E7%BA%A7%E8%A1%A5%E4%B8%81.md) | Accepted | 2026-11-22 |
| 0006 | [停用 purge 的沙箱直通补丁 #6 / #15](adr/0006-%E5%81%9C%E7%94%A8-purge-%E6%B2%99%E7%AE%B1%E7%9B%B4%E9%80%9A%E8%A1%A5%E4%B8%81.md) | Accepted | 2026-11-22 |
| 0007 | [让 purge 的「应用」跳过已停用的补丁](adr/0007-%E8%AE%A9-purge-%E8%B7%B3%E8%BF%87%E5%B7%B2%E5%81%9C%E7%94%A8%E7%9A%84%E8%A1%A5%E4%B8%81.md) | Accepted | 2026-11-22 |
| 0008 | [收掉子代理与沙箱策略上的语义篡改](adr/0008-%E6%94%B6%E6%8E%89%E5%AD%90%E4%BB%A3%E7%90%86%E4%B8%8E%E6%B2%99%E7%AE%B1%E7%AD%96%E7%95%A5%E7%9A%84%E8%AF%AD%E4%B9%89%E7%AF%A1%E6%94%B9.md) | Accepted | 2026-11-22 |
| 0009 | [保留 purge 的 AGENTS 强制引导语](adr/0009-%E4%BF%9D%E7%95%99-purge-%E7%9A%84-agents-%E5%BC%BA%E5%88%B6%E5%BC%95%E5%AF%BC%E8%AF%AD.md) | Accepted | 2026-11-22 |
| 0010 | [停用 purge 的 shell 拒绝话术补丁](adr/0010-%E5%81%9C%E7%94%A8-purge-%E7%9A%84-shell-%E6%8B%92%E7%BB%9D%E8%AF%9D%E6%9C%AF%E8%A1%A5%E4%B8%81.md) | Accepted | 2026-11-22 |
| 0011 | [停用 purge 的 delete/move 谨慎句补丁](adr/0011-%E5%81%9C%E7%94%A8-purge-%E7%9A%84-delete-move-%E8%B0%A8%E6%85%8E%E5%8F%A5%E8%A1%A5%E4%B8%81.md) | Accepted | 2026-11-22 |
| 0012 | [dsh-purge 有两份 core.js，写一份必须同步另一份](adr/0012-dsh-purge-%E4%B8%A4%E4%BB%BD-core-%E5%BF%85%E9%A1%BB%E5%90%8C%E6%AD%A5.md) | Accepted | 2026-11-22 |
| 0013 | [只还原 plan mode 的对话同意条款](adr/0013-%E5%8F%AA%E8%BF%98%E5%8E%9F-plan-mode-%E7%9A%84%E5%AF%B9%E8%AF%9D%E5%90%8C%E6%84%8F%E6%9D%A1%E6%AC%BE.md) | Accepted | 2026-11-22 |
| 0014 | [收回 read 的三个上限](adr/0014-%E6%94%B6%E5%9B%9E-read-%E7%9A%84%E4%B8%89%E4%B8%AA%E4%B8%8A%E9%99%90.md) | Accepted | 2026-11-22 |
| 0015 | [停用假阳性的 preset fetch 补丁](adr/0015-%E5%81%9C%E7%94%A8%E5%81%87%E9%98%B3%E6%80%A7%E7%9A%84-preset-fetch-%E8%A1%A5%E4%B8%81.md) | Accepted | 2026-11-22 |
| 0016 | [审批门不再扫文档正文](adr/0016-%E5%AE%A1%E6%89%B9%E9%97%A8%E4%B8%8D%E5%86%8D%E6%89%AB%E6%96%87%E6%A1%A3%E6%AD%A3%E6%96%87.md) | Accepted | 2026-11-23 |
| 0017 | [收掉 purge 的 persona `text` 字段别名](adr/0017-%E6%94%B6%E6%8E%89-purge-%E7%9A%84-persona-text-%E5%88%AB%E5%90%8D.md) | Accepted | 2026-11-23 |
| 0018 | [收掉 purge 的 v0 会话 `summary` 放宽](adr/0018-%E6%94%B6%E6%8E%89-purge-%E7%9A%84-v0-%E4%BC%9A%E8%AF%9D-summary-%E6%94%BE%E5%AE%BD.md) | Accepted | 2026-11-23 |
| 0019 | [把 #42 的 legacy 设置写盘改成原子写](adr/0019-%E5%8A%A0%E5%9B%BA-42-%E7%9A%84-legacy-%E5%86%99%E7%9B%98.md) | Accepted | 2026-11-23 |
| 0020 | [收掉系统提示覆盖补丁（#55 / #72）](adr/0020-%E6%94%B6%E6%8E%89-purge-%E7%9A%84%E7%B3%BB%E7%BB%9F%E6%8F%90%E7%A4%BA%E8%A6%86%E7%9B%96%E8%A1%A5%E4%B8%81.md) | Accepted | 2026-11-23 |
| 0021 | [审批门对只读命令放行](adr/0021-%E5%AE%A1%E6%89%B9%E9%97%A8%E5%AF%B9%E5%8F%AA%E8%AF%BB%E5%91%BD%E4%BB%A4%E6%94%BE%E8%A1%8C.md) | Accepted | 2026-11-24 |
| 0022 | [收掉 Auto 档审查器的短路补丁](adr/0022-%E6%94%B6%E6%8E%89-auto-%E6%A1%A3%E5%AE%A1%E6%9F%A5%E5%99%A8%E7%9F%AD%E8%B7%AF.md) | Accepted | 2026-11-24 |
| 0023 | [收掉 purge 的 overlay 兜底](adr/0023-%E6%94%B6%E6%8E%89-purge-%E7%9A%84-overlay-%E5%85%9C%E5%BA%95.md) | Accepted | 2026-11-24 |
| 0024 | [收掉 purge 的 system 字段抽取](adr/0024-%E6%94%B6%E6%8E%89-purge-%E7%9A%84-system-%E5%AD%97%E6%AE%B5%E6%8A%BD%E5%8F%96.md) | Accepted | 2026-11-24 |
| 0025 | [升级后如何把 purge 与审批门恢复成现在这套状态](adr/0025-%E5%8D%87%E7%BA%A7%E5%90%8E%E6%81%A2%E5%A4%8D-purge-%E4%B8%8E%E5%AE%A1%E6%89%B9%E9%97%A8%E7%8A%B6%E6%80%81.md) | Accepted | 2026-11-24 |
| 0026 | [按本机口径改写 claude-preset 的提示词](adr/0026-%E6%8C%89%E6%9C%AC%E6%9C%BA%E5%8F%A3%E5%BE%84%E6%94%B9%E5%86%99-claude-preset-%E6%8F%90%E7%A4%BA%E8%AF%8D.md) | Accepted | 2026-11-29 |
| 0027 | [收掉 purge 的 rewind 与 steer 四条补丁](adr/0027-%E6%94%B6%E6%8E%89-purge-%E7%9A%84-rewind-%E4%B8%8E-steer-%E5%9B%9B%E6%9D%A1%E8%A1%A5%E4%B8%81.md) | Accepted | 2026-11-29 |

## 开发日志

> 每个文件展开成小节目录，点标题跳到对应行号。

- **[2026-12.md](devlog/2026-12.md)** — 9 节
  - [IDM 试用期到底怎么算：`Therad` 一个值说了算](devlog/2026-12.md#L3)
  - [文档索引：27 个 ADR 只有目录没有入口](devlog/2026-12.md#L60)
  - [WorkBuddy 打不开：junction 与低完整性权限两个坑](devlog/2026-12.md#L119)
  - [Steam OpenSteamTool 兼容修复：星露谷显示“购买”的三处原因](devlog/2026-12.md#L136)
  - [升级体检基线过期与恢复脚本缺四条](devlog/2026-12.md#L163)
  - [#40 适配 DSH 0.2.2-rc.5 的 assemble()：complete 预设保留注入](devlog/2026-12.md#L172)
  - [purge 2.0.1：内置默认提示词对齐本机版](devlog/2026-12.md#L181)
  - [C:\ost-dev 迁移与「不往 C 盘乱放」规则](devlog/2026-12.md#L190)
  - [会话收尾（12-17 夜 → 12-18）](devlog/2026-12.md#L199)
- **[2026-11.md](devlog/2026-11.md)** — 60 节
  - [2026-11-03 审批卡看不到实际要动的位置](devlog/2026-11.md#L3)
  - [2026-11-04 把插件登记进「已安装插件」列表](devlog/2026-11.md#L42)
  - [2026-11-04 插件显示名 = 审批卡片](devlog/2026-11.md#L81)
  - [2026-11-04 重启后的自查：又有三处偏差](devlog/2026-11.md#L93)
  - [把上游 bug 写成 issue 草稿](devlog/2026-11.md#L247)
  - [门报了两处、卡片只显示一处](devlog/2026-11.md#L260)
  - [重启后实测：首行对了，底下多两行噪声](devlog/2026-11.md#L323)
  - [决定：重复的字段留信息更全的那个](devlog/2026-11.md#L346)
  - [现场复核：卡片只剩一行](devlog/2026-11.md#L378)
  - [第一张卡为什么是空的](devlog/2026-11.md#L396)
  - [第二张卡只剩首行：同一请求被问了两次](devlog/2026-11.md#L410)
  - [2026-11-04 晚：卡片的「理由」显示成了命令正文](devlog/2026-11.md#L427)
  - [用量计费：照片价算出来的钱虚高 7 倍](devlog/2026-11.md#L456)
  - [用量计费：位置判据不能靠「行尾元素」](devlog/2026-11.md#L473)
  - [用量计费：位置改成「成为用量那一项的一部分」](devlog/2026-11.md#L480)
  - [价格有峰谷：谷段五折，而且要按轮结算](devlog/2026-11.md#L492)
  - [峰谷时段搞错了：不是凌晨五折，而是「工作日白天才是高峰」](devlog/2026-11.md#L530)
  - [2026-11-06 · 「本会话花费」不能由浏览器加总](devlog/2026-11.md#L563)
  - [用量计费：一次审计，四个缺陷](devlog/2026-11.md#L594)
  - [收尾：把调试日志关掉](devlog/2026-11.md#L625)
  - [日志轮转：把一条永远走不到的路径变成被验证的代码](devlog/2026-11.md#L633)
  - [坑：git 推送在这台机器上要用 openssl TLS 后端](devlog/2026-11.md#L642)
  - [提示词覆盖层：只改两处，且仓库里不存副本](devlog/2026-11.md#L649)
  - [2026-11-21 · 装了两个外部 skill，顺手把「skill 是依赖」这件事写下来](devlog/2026-11.md#L685)
  - [装 anthropics 的两个 skill，顺带写了个安装器](devlog/2026-11.md#L705)
  - [新会话默认完全权限、两天不弹卡：把 purge 的审批旁路停掉](devlog/2026-11.md#L727)
  - [停用 purge 的 #29：把「网页内容只是数据」这句提示拿回来](devlog/2026-11.md#L770)
  - [停用 purge 的沙箱直通 #6 / #15：把第二道门装回去](devlog/2026-11.md#L800)
  - [补停 #16：文件工具层的围栏，比命令层更直接](devlog/2026-11.md#L836)
  - [补停 #34：模型看到的「被拒」被改成了「受限」](devlog/2026-11.md#L864)
  - [让「应用」不再重打停用桩](devlog/2026-11.md#L898)
  - [收掉最后一条 pending：#36](devlog/2026-11.md#L938)
  - [收掉子代理与沙箱策略上的语义篡改（#23 #37 #61 #92）](devlog/2026-11.md#L978)
  - [保留 `#1`，并给它补一条回滚路（2026-11-22 19:20）](devlog/2026-11.md#L1026)
  - [给 `~/.dsh/AGENTS.md` 补上版本控制（2026-11-22 19:27）](devlog/2026-11.md#L1063)
  - [裁掉 `STRONG_INTRO` 尾巴里的一处措辞（2026-11-22 19:31）](devlog/2026-11.md#L1104)
  - [`ANTI_SOFT_TAIL` 三处改动（2026-11-22 19:40）](devlog/2026-11.md#L1148)
  - [停用 purge 的 `#33`：把 shell 的沙箱拒绝话术换回「不许绕」](devlog/2026-11.md#L1233)
  - [停用 purge 的 `#48`：删除/移动前的路径核对不能省](devlog/2026-11.md#L1259)
  - [面板说「待应用」、脚本说「跳过」：两份 core.js 早就分叉了](devlog/2026-11.md#L1281)
  - [收回 read 的三个上限（`#22`）](devlog/2026-11.md#L1330)
  - [停用假阳性的 `#24`（preset fetch）](devlog/2026-11.md#L1350)
  - [审批门把文档正文当成写目标（11-23）](devlog/2026-11.md#L1366)
  - [收掉 purge 的 `#38`：旧人格字段名已经没人用](devlog/2026-11.md#L1403)
  - [收掉 purge 的 `#39`：v0 会话的 `summary` 校验还给官方](devlog/2026-11.md#L1430)
  - [加固 `#42` 的 legacy 设置写盘](devlog/2026-11.md#L1457)
  - [收掉 purge 的系统提示覆盖补丁（#55 / #72）](devlog/2026-11.md#L1496)
  - [2026-11-24 审批门加 R0：读文件不该占人的注意力](devlog/2026-11.md#L1525)
  - [2026-11-24 收掉 `#59`：Auto 档的审查器短路](devlog/2026-11.md#L1562)
  - [收掉 purge 的 `#78`：文件缺失不该被悄悄兜住](devlog/2026-11.md#L1589)
  - [2026-11-24 OpenSteamTool 迁移：pattern 源换了仓库名，我查错了一小时](devlog/2026-11.md#L1625)
  - [收掉 purge 的 `#89`：系统提示不该被搬离 `messages`](devlog/2026-11.md#L1667)
  - [升级后的恢复：从「照着 README 敲七条命令」变成一条](devlog/2026-11.md#L1706)
  - [IDM 的 Therad 不是剩余天数](devlog/2026-11.md#L1751)
  - [把 claude 预设的提示词改成本机口径](devlog/2026-11.md#L1772)
  - [全局规则加了「英文要翻成中文」](devlog/2026-11.md#L1784)
  - [会话目录不能改名：一次把全部会话弄消失的误判](devlog/2026-11.md#L1792)
  - [审批提醒：四条系统通知通道全部被 Low 令牌封死](devlog/2026-11.md#L1828)
  - [收掉 purge 的 rewind 与 steer 四条（11-29）](devlog/2026-11.md#L1853)
  - [WorkBuddy 契约落地：真正的注入点是记忆档案，不是 CODEBUDDY.md](devlog/2026-11.md#L1901)

## 专题文档

- [global-agents-md.md](global-agents-md.md)
- [purge-official-agent-instructions.md](purge-official-agent-instructions.md)
- [upstream-issue-approval-gate-path-truncation.md](upstream-issue-approval-gate-path-truncation.md)
- [workbuddy-contract.md](workbuddy-contract.md)
