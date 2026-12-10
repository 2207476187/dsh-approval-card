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

- [2026-12.md](devlog/2026-12.md)
- [2026-11.md](devlog/2026-11.md)

## 专题文档

- [global-agents-md.md](global-agents-md.md)
- [purge-official-agent-instructions.md](purge-official-agent-instructions.md)
- [upstream-issue-approval-gate-path-truncation.md](upstream-issue-approval-gate-path-truncation.md)
- [workbuddy-contract.md](workbuddy-contract.md)
