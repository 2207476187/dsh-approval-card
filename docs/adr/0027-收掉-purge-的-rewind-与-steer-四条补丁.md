# 0027 收掉 purge 的 rewind 与 steer 四条补丁

- 状态：已采纳
- 日期：2026-11-29
- 相关：`tools/restore-rewind-steer.mjs`、`tools/disable-purge-patch.mjs`

## 背景

purge 里还有四条处于 applied，逐一核对后发现它们都没在做实事：

- `#58` `REWIND_SKIP_DERIVE`（`dsh-session`）：把 `case "user/message": return event.data;` 拆成三行，中间插一句「id 以 `rewind-` 开头就返回 null」。可 `rewind-` 这个前缀在当前版本**全库只有读、没有写**，也就是说这个分支永远进不去。
- `#75` `REWIND_RESET_TODOS`（`dsh-tool-todo`）：同一前缀，插六行把待办重置成 pending。同样永不触发。
- `#85` `SESSION_PROMPT_STEER_INTERRUPT`、`#86` `SESSION_QUEUE_STEER_INTERRUPT`（`dsh-api-session-controller`、`dsh-agent-loop`）：这两条是「反补丁」——曾有一条把 steer 一律改成 followup，它们把路由改回来。现在代码与官方逐字一致，只在两行尾部各留一句注释。

判断依据：`rewind-` 在整棵树里搜索，构造点为零；steer 两处代码与 `.dshpurge.bak` 逐字相同，差异只有注释。

## 候选

- **A 保持现状**：四条都无害，留着也行；代价是每次审计都要重新判断一遍「这些是不是空的」。
- **B 四条一起收**（采纳）：代码状态与官方完全一致，审计时不必再区分「这条在做什么」。
- **C 只收空转的 `#58`/`#75`**：把注释型的两条留着当「已知无害」的例外，规则会变成两套。
- **D 只收 `#85`/`#86`**：反过来留两条永不触发的代码改动，收益更小。

## 决定

四条一起收，但**分两种手法**：

| 补丁 | 文件 | 手法 | 原因 |
|---|---|---|---|
| `#58` | `dsh-session/lib/index.js` | 定点还原 | 备份缺 rewind 那段，整文件覆盖会回滚别的改动 |
| `#75` | `dsh-tool-todo/lib/index.js` | 定点还原 | 备份虽干净，但与 `#58` 用同一脚本更省事 |
| `#86` | `dsh-agent-loop/lib/index.js` | 定点还原 | 备份混着 `#68`/`#89`，差 251 字节，不能整文件覆盖 |
| `#85`/`#86` | `dsh-api-session-controller/lib/index.js` | 走 `RESTORE` 整文件还原 | 备份干净、行数一致，只是两处注释 |

定点部分由新脚本 `tools/restore-rewind-steer.mjs` 完成：三处替换，每处要求原文恰好出现一次，已还原则报「已是官方形态」，写盘前各备份一份 `.bak-<时间戳>-rewind`。

## 代价

- 多了一个脚本要跟着升级重放；`tools/README.md` 的重放命令已把它排在 `disable-purge-patch` 之前。
- 如果那一天 DSH 真的开始生成 `rewind-` 前缀（比如还原撤销功能上线），`#58`/`#75` 不会再生效，需要重新判断要不要恢复——这两条本来就只在「rewind 事件会进入投影」时才有意义。
- `dsh-session` 与 `dsh-agent-loop` 的 `.dshpurge.bak` 依旧是脏的，不能当作官方原文比对；判断这两份文件是否回到官方，只能用「marker 归零 + 语法通过 + 与历史版本的行为等价」这套间接证据。
