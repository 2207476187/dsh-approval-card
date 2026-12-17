# DSH 本地补丁与审批运维仓库（dsh-approval-card）

DeepSeek Harness（DSH）在这台机器上的本地补丁、审批门、自建插件与运维脚本。最初只有「让审批卡显示精确目标」这一件事，现在已经覆盖：

- 审批卡片插件 + 审批门路径截断补丁；
- 自建 `dsh-hooks-shim` 插件（补回 DSH 0.2.1-rc.2 起移除的 hooks 桥，含 R0 只读放行与审批提醒）；
- `dsh-purge` 的本地状态管理（停用清单、两份 `core.js` 同步、升级恢复、体检基线、#40 适配）；
- `dsh-claude-preset` 提示词对齐、菜单重启、IDM 试用、WorkBuddy 契约等运维脚本；
- 决策与过程记录：27 篇 ADR、62 节 devlog、4 篇专题。

入口：

- 文档总索引：[docs/INDEX.md](docs/INDEX.md)
- 全部脚本清单与用法：[tools/README.md](tools/README.md)
- hooks-shim 设计与回归：[plugins/dsh-hooks-shim/README.md](plugins/dsh-hooks-shim/README.md)

## 目录

| 路径 | 内容 |
|---|---|
| `tools/` | 运维/补丁脚本（35 个文件），清单与用法见 tools/README.md |
| `plugins/dsh-hooks-shim/` | 自建审批门桥接插件源码（含 `rules/`、`test/`、`README.md`） |
| `docs/` | `INDEX.md`、`adr/`（27 篇）、`devlog/`（`2026-11.md`、`2026-12.md`）、专题 4 篇 |
| `probes/` | 取证/验证脚本 |
| `logs/` | 原始报错存档 |
| `OpenSteamTool-plus/` | 另一会话的未跟踪目录，不属于本仓库，也不要提交 |

## 相关仓库

- **本仓库**：补丁脚本、取证脚本、自建插件源码、决策与过程记录。
- [dsh-approval-card-plugin](https://github.com/2207476187/dsh-approval-card-plugin)：审批卡片插件源码（独立仓库）。
- [dsh-usage-cost](https://github.com/2207476187/dsh-usage-cost)：用量计费插件源码。
- [dsh-purge（fork）](https://github.com/2207476187/dsh-purge)：本机 `dsh-purge` 2.0.1 的发布仓库；上游是 [YuJunZhiXue/dsh-purge](https://github.com/YuJunZhiXue/dsh-purge)，npm 上仍是上游 1.1.72。

## 当前状态（2026-12-18）

| 项 | 状态 |
|---|---|
| DSH | 官方桌面端 0.2.2-rc.5 |
| purge | fork 2.0.1；**19 应用 / 50 跳过 / 16 不适用 / 1 文件缺失**（总计 86 条，33 条为停用桩） |
| purge 内置默认提示词 | 已对齐本机版（23,157 字符，`e59218a36c44…`），与 `C:\Users\Administrator\.dsh\prompt-inject.md` 一致 |
| hooks-shim | 已装入 profile；`gate-bridge.mjs` 22,704 B（`BODY_KEYS`、R0 只读、通知钩子），自测 21/21 |
| 其它插件 | `dsh-float-panel` 1.1.0（右下角浮窗，可点审批）；`dsh-claude-preset` 提示词已按本机口径改写 |
| 会话日志上传 | `session-log-deepseek` 在 profile 里已设 `enabled: false`（2026-12-17 关） |

## 审批卡片与审批门

- 卡片插件是外部仓库 `dsh-approval-card-plugin`，装在 `C:\Users\Administrator\.dsh\profiles\desktop\plugins\dsh-approval-card\`，与内置 `dsh-approval-gate` 并存；同列还有 `dsh-approval-zh`、`dsh-delete-session`、自建 `dsh-hooks-shim` 与第三方 `dsh-float-panel`。
- 路径截断补丁：`tools/patch-approval-gate.mjs`，给审批门展示的 `displayReason` 加「目标含工作区外路径 N 处：…」的完整目标提示。
- 查看状态：`node tools\patch-approval-gate.mjs --status`；失败时的还原器是同目录的 `disable-purge-approval-patches.mjs` 与各脚本的 `.bak`。

## dsh-hooks-shim（自建插件）

DSH `0.2.1-rc.2` 移除了内置的 `dsh-hook-protocol`、`dsh-hooks-claude-code`、`dsh-hooks-codex`，于是自建了这层桥，保持 Claude Code 兼容的 hooks 事件（`PreToolUse`、`PostToolUse`、`UserPromptSubmit`、`SessionStart`、`Stop` 等）。源码在 [plugins/dsh-hooks-shim/](plugins/dsh-hooks-shim/)。

- 入口 `src/index.mjs`；传输文件 `rules/tap.mjs` 由宿主写入，经 `rules/gate-bridge.mjs` 解析为决定。
- 安装位置：`C:\Users\Administrator\.dsh\profiles\desktop\plugins\dsh-hooks-shim\`（只有这一份；仓库里的 `plugins/dsh-hooks-shim/` 是源码副本，与运行目录的判定脚本同哈希）。
- `rules/gate-bridge.mjs` 是真正被宿主调用的判定：R1 路径（`PATH_KEYS` 结构化目标所有工具算，命令行自由文本只对执行工具算）、`BODY_KEYS` 跳过正文、R0 只读放行（只读白名单且无写动词/重定向/子表达式）、R3 凭据、R4 网络外发、破坏性删除。
- 提醒：`ask`/`deny` 时调 `rules/notify-approval.ps1`（WinRT Toast 在 Low 令牌下被拒 → 回退右下角自绘卡片 + 提示音，3 秒节流）。
- 测试：`plugins\dsh-hooks-shim\test\selftest.mjs` 21/21；审批门 CLI 回归：`tools\verify-gate-path-scan.ps1`（4 例）、`tools\verify-gate-readonly.ps1`（15 例）。

## purge 补丁管理（重点）

`dsh-purge` 用补丁改写 `@deepseek-ai/*` 宿主文件。本仓库维护它在这台机器上的状态：

- 两份 `core.js` 必须同步：`~/.dsh/profiles/desktop/vendor/dsh-purge/lib/core.js`（脚本读）与 `.../node_modules/dsh-purge/lib/core.js`（面板读）。`tools\disable-purge-patch.mjs`、`tools\purge-skip-disabled.mjs`、`tools\add-patch40-modern-host.mjs` 写盘后会自动镜像；手工改要自己镜像并核对哈希。
- 停用清单：`disable-purge-patch.mjs` 的 `RESTORE` / `STRING_FIXES` 覆盖 25 个 id，当前 core 里 33 条为停用桩（`disabled: true` + 哨兵 pattern）。面板点「应用」会全部跳过，宿主文件不动。
- 恢复：`node tools\purge-restore-state.mjs`（默认演练）→ 加 `--apply` 真写盘。九步固定顺序：三条定点还原 → 造桩/整文件还原 → 原子写加固 → `#1` 重放 → 跳过 disabled → `#40` 新版宿主适配。
- 体检：`node tools\preflight-upgrade.mjs` 比对 `tools\purge-baseline.json`（19 条 applied 基线）；升级 DSH 后先用它确认哪些补丁还能打上，再点面板的「应用」。
- 停用桩与手动还原的宿主文本：六个宿主文件的逐字官方措辞在 `tools\disable-purge-patch.mjs` 的 `STRING_FIXES` 里有记录，可重放。
- `#40`：DSH 0.2.2-rc.5 改了 `assemble()` 的形状，旧 pattern 不再命中；`tools\add-patch40-modern-host.mjs` 在宿主 `dsh-system-prompt/lib/index.js` 上装新版注入（保留 `tools`/`requiredContexts`/`contexts`，把 dsh-purge 段前置进 complete 预设），并把 `#40` 定义补到 9 条替换。
- 内置默认提示词：`dsh-purge` 2.0.1 的 `lib/default-prompt-inject.md` 与 `lib/asset-table.js` 已对齐本机 `~/.dsh/prompt-inject.md`（23,157 字符）。更新包后如被覆盖，用 `vendor\dsh-purge\scripts\embed-default-prompt.mjs` 重嵌入。
- 旧脚本 `tools\disable-purge-patch.mjs <ids> --dry-run` 可单独停某条；`tools\purge-skip-disabled.mjs` 给 `core.js` 加 disabled 短路。

## 常用命令

```powershell
node tools\preflight-upgrade.mjs               # 升级 DSH 后、点「应用」前的 19 条基线体检
node tools\purge-restore-state.mjs             # 演练：更新 purge 后的九步恢复
node tools\purge-restore-state.mjs --apply     # 真写盘（先备份）
node tools\build-docs-index.mjs                # 重建 docs\INDEX.md（27 ADR / 62 节 devlog / 4 专题）
node tools\patch-claude-preset.mjs --apply     # claude 预设提示词按本机口径改写（重装后重跑）
pwsh -File tools\verify-gate-path-scan.ps1     # 审批门不在正文里误扫路径（4 例）
pwsh -File tools\verify-gate-readonly.ps1      # R0 只读放行回归（15 例）
node tools\patch-approval-gate.mjs --status    # 审批门路径截断补丁状态
pwsh -File tools\restart-dsh.ps1               # 重启 DSH（桌面）
```

说明：

- `purge-restore-state.mjs` 必须**先于**面板「应用」跑，顺序反了会把已还原的官方文本再弄脏。
- `build-docs-index.mjs` 重建索引；不要用 `chronicle` 的 `index-render.mjs`，它只会吐出一行（覆盖 docs/INDEX.md）。
- 停用清单与基线（`tools/purge-baseline.json`）在升级或改动后要同步；`preflight-upgrade.mjs` 只有退出码 0 时才可以点「应用」。

## 文档

- [docs/INDEX.md](docs/INDEX.md) —— 总入口：27 篇 ADR 表格 + 62 节 devlog 锚点 + 4 篇专题。
- [tools/README.md](tools/README.md) —— 每个脚本的用途、调用方、注意事项。
- [plugins/dsh-hooks-shim/README.md](plugins/dsh-hooks-shim/README.md) —— hooks-shim 的设计、21 例自测、gate-bridge 判定回归。
- 关键决策：ADR 0001–0003（审批卡/计费早期）、0004–0008（收掉 purge 的审批/沙箱/子代理篡改）、0009（保留 `#1` 的 AGENTS 强制引导语）、0012（两份 core.js 必须同步）、0016/0021（审批门不扫正文、只读放行）、0020（系统提示回追加）、0024（收掉 system 抽取 #89）、0025（升级恢复脚本）、0026（claude 预设）、0027（rewind/steer 四条）。
- 专题：`docs/global-agents-md.md`（全局 AGENTS 镜像）、`docs/purge-official-agent-instructions.md`（purge 官方原文留档/回退）、`docs/upstream-issue-approval-gate-path-truncation.md`、`docs/workbuddy-contract.md`（WorkBuddy 工作契约）。

## 注意

- `.ps1` 含中文必须 **UTF-8 with BOM**：Windows PowerShell 5.1 按 ANSI 解码，无 BOM 会乱码后语法错误、计划任务静默失败。`.cmd` 不写中文字面路径。
- `~/.dsh/sessions` 下的目录名不能改（改名会让会话枚举整体失败）；弃会话只能移出根目录或用界面删除。
- 改 `vendor\dsh-purge\lib\core.js` 或 `node_modules\dsh-purge\lib\core.js` 后要同步另一份；脚本会自动镜像，手工改要自己核对。
- 审批门只读放行只覆盖白名单命令；`node -e "…"` 这类「命令名无害、参数是代码」不在此列，由沙箱围栏兜底。
- 历史记录（devlog）按日期追加，不重写旧条目：被推翻的结论保留原文，新条目里注明更正。
- 本仓库所有脚本均以完整路径调用，不依赖 `PATH`；`tools\idm-trial-reset.ps1` 在 `.gitignore` 中，不进仓库。
