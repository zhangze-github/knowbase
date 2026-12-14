# Changelog

## 1.5.0 (2026-12-14)

- **支持 Antigravity**（App / IDE / `agy` CLI）：检测到安装时，在全局定制根放置托管插件 `~/.gemini/config/plugins/knowbase-context/`，其 `rules/AGENTS.md` 作为常驻规则加载，守护进程刷新、`uninstall` 删除；不改与 Gemini CLI 共用的 `~/.gemini/GEMINI.md`。团队 skills 与内置 skill 分发到 `~/.gemini/config/skills/`。在 Antigravity 设置中关闭插件后保留该选择。`status` 显示 Antigravity 接入状态。

## 1.4.0 (2026-11-20)

- **支持 OpenCode**：已有全局 `~/.config/opencode/AGENTS.md`时写入知识库托管区块，守护进程刷新、`uninstall` 移除；没有时不新建，以保留 OpenCode 对 `~/.claude/CLAUDE.md` 的回退读取。skills 由 OpenCode 原生扫描 `~/.claude/skills/` 获得，不重复分发。`status` 显示 OpenCode 接入方式。

## 1.3.0 (2026-11-13)

- **常驻提示词瘦身**：注入 Claude Code / Codex / Cursor / Hermes 的托管区块只保留知识库位置、何时查、怎么查、只读约束和目录地图（只列目录与篇数，预算 1.5KB，在预算内自动选展开层数），大小不再随文档数增长。110 篇的知识库从约 9.9KB 降到约 2.2KB。区块写明「说知识库里没有之前，必须中英文、同义词各搜一轮」。
- **新增内置 skill `knowbase`**：完整文件目录（`references/catalog.md`，不折叠，超 48KB 按顶层目录拆分）、检索方法、写入流程（含飞书应用身份规则）、沉淀标准与团队 skill 维护方式移入 skill，按需加载。分发到与团队 skills 相同的客户端目录，目录名不带 `org-` 前缀；守护进程每个周期补建与刷新，`uninstall` 一并移除，同名的非托管目录不覆盖。
- `status` 改为报告目录地图的规模与展开层数，以及各客户端内置 skill 的安装情况。
- **升级即生效**：`npm i -g knowbase` 后自动重启后台守护进程（npm postinstall 调用隐藏命令 `daemon-restart`，只在全局安装且已注册自启时执行，失败只提示、不影响安装）；守护进程每个周期比对磁盘上的版本，发现升级后自行退出由服务管理器重新拉起（Windows 由旧进程拉起新实例）。从 1.2.x 及更早版本升级无需重跑 `init`，老区块会被替换为新区块，内置 skill 自动补建。
- 新增回归测试：客户端目录下没有 `skills/`、甚至没有 `~/.claude` 时，首次同步自动创建目录；`skills/` 被整个删除后下个周期重建。

## 1.2.0 (2026-11-04)

- `init` 支持 `--app-id` / `--app-secret`（或 `KNOWBASE_LARK_APP_ID` / `KNOWBASE_LARK_APP_SECRET`）传入飞书应用：凭证写入 lark-cli 专用 profile `knowbase-writer`，agent 提示词引导用应用身份写知识库，供没有个人飞书身份的平台接入；`uninstall` 一并清除凭证。

## 1.1.1 (2026-10-23)

- 接入 npm 自动发布：推送 `main` 后检查版本，构建、测试和打包检查通过后使用 Trusted Publishing 发布新版本；已发布版本自动跳过。

## 1.1.0 (2026-10-23)

- 修复知识库目录树误注入仓库根 `skills/`：排除整棵子树及统计，避免团队 skill、脚本和测试文件进入各客户端的常驻知识库提示词；skills 分发保持不变。

- 支持 Cursor 桌面版及 CLI：通过全局 `workspaceOpen` hook 加载知识库规则插件，团队 skills 分发到 `~/.cursor/skills/`。
- 支持 Hermes：通过实例级插件注入知识库上下文，分发团队 skills，支持自定义 `HERMES_HOME`；保留个人设定和显式禁用。
- 新客户端沿用自动刷新、托管同名保护及安全卸载；未安装客户端不创建配置目录。
- 增加 Docker 沙盒测试及真实 Hermes 插件、skills、豆包模型验收脚本。

## 1.0.1 (2026-09-23)

- 修正 1.0.0 漏改的帮助文案：顶层描述仍写着「本地文件夹 ⇋ Git 远端后台自动双向同步，冲突全自动处理」，`init` 仍写着「种入规则」，而这些行为在 1.0.0 已被删除。`package.json` 的 `description` 同步更新。
- 新增回归测试锁住帮助文案：纯 `.description()` 字符串不会被任何行为测试覆盖，删功能时极易漏改。

## 1.0.0 (2026-09-23)

**破坏性变更：废弃经典模式，只支持飞书镜像。**

- 移除 `pause` / `resume` 命令，以及 `.knowbase-pause` 标记与全部检查点。
- 移除经典模式的上行同步路径：不再 commit / push，同步严格单向下行（fetch → reset --hard）。
- 移除 push 权限熔断（`push-gate.ts`）、union 合并冲突副本机制、`init` 的写权限预检与 `.gitattributes` 种入。
- `init` 对非镜像仓库**硬失败**，`syncOnce` 对非镜像仓库**原地不动并每轮报错**——同步手段是 `reset --hard`，把可写仓库误当镜像处理等于抹掉成员未推送的内容。仍需双向同步的请留在 0.9.x。
- agent 提示词只剩镜像一种文案（经典文案的「保存即同步」在只读镜像下是错误引导）。
- `status` 移除暂停 / 未推送 / 冲突副本 / push 熔断展示。

## 0.9.0 (2026-09-23)

- agent 提示词的目录树按**宽度**折叠：单目录超过 10 篇时只列头尾各 5 篇，中间折叠成「另有 N 篇未列出（本目录共 M 篇），grep 本目录定位」。注入行数上界为「目录数 × 11」，与文件总数无关。
- 隐藏数少于 3 篇时不折叠（折叠行约 50 字节、文件名行约 45 字节，藏一两篇是净亏）。
- 深度不受限制；`TREE_MAX_BYTES` 提高到 32KB 作为目录数爆炸时的兜底。
- 导航段改口径：明确「树不是完整清单，树里找不到不等于库里没有」，避免 agent 把折叠后的列表当全集。
- `status` 显示被折叠的篇数。

## 0.8.1 (2026-09-12)

- 镜像提示词改版：取消 Agent 沉淀专属目录（AI 与人编辑平权，归属自行判断），补充组织/个人内容边界。

## 0.8.0 (2026-09-04)

- 飞书镜像模式 + `knowbase exporter`：以飞书知识库为唯一真相源，导出为 Git 镜像，成员本地只读。

## 0.7.0 (2026-08-23)

- 团队 skills 分发新增 Codex 目标：真实装了 Codex（`~/.codex/` 下存在 `config.toml` / `auth.json` / `sessions` / `history.jsonl` / `logs` 之一，knowbase 自己写全局提示词顺手建出的空目录、原子写崩溃残留的临时文件、本功能自建的 `skills/` 目录都不算）的机器，每个同步周期都会额外把一份分发到 `~/.codex/skills/org-<name>/`；装/卸 Codex 后无需任何操作，下个周期自动生效/停止。
- `status` / `init` / `uninstall` 与守护进程日志按分发目标（Claude Code / Codex）分组展示。
- `SkillRemoval` 新增 `tool` / `path` 字段，记录被移除副本对应的工具与路径。
