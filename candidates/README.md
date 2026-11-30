# Test candidates (2026-11-28 & 2026-11-30)

Side-by-side test candidates for `token-saver`, grouped into static output-style candidates (2026-11-28) and native Claude Code **Mod** prototypes (2026-11-30). The marketplace still installs 0.2.0 (`plugin/`), and nothing here changes it.

中文说明见下方。

## New: Native Mod prototypes (2026-11-30)

These prototypes combine a zero-privilege Claude Code hooks module (`hooks/hooks.json` → `{"modules": ["./register.js"]}`, verified on Claude Code `2.1.323` and `2.1.332`, `calls: nothing on $`) with a paired output style, leaving `model` and `effort` (`xhigh`) completely untouched:
- **Prefix slimming (`hooks/register.js`)**: drops unused prompt sections (`memory`, `env_info_simple`, `pronouns`, `session_guidance`, `context_management`), removes the contradictory `# Harness` tool-preference block while preserving safety guidance and `act_dont_rederive`, drops bulky startup attachments (`skill_listing`, `agent_listing_delta`, `deferred_tools_delta`, `remote_session_change`, `date`, `model`, `session_context`/`gitStatus`) while **preserving `CLAUDE.md` (`instructions`) intact**, compacts `environment` to one line, and defers rarely used tools (`Workflow`, `ScheduleWakeup`, `ReportFindings`, `ListAgents`, `Skill`, `Agent`, `Write`, `Read`, `Edit`) while **keeping `ToolSearch` active** so any deferred tool can still be loaded on demand. Turn-1 request body drops from `~47.2 KB` to `~5.2 KB` (−89%, `~17.5k → ~2.9k` tokens) with 100% Turn-2 cache hit.

| Prototype | Directory | Style & positioning | Best evidence on `claude-sonnet-5-5` (`xhigh`) |
|---|---|---|---|
| **`mod-safe-style`** *(recommended, strict zero-loss SOTA)* | [`candidates/mod-safe-style/`](mod-safe-style/) | Mod prefix floor + thoroughness-first `Efficient` style (`take as many turns and as much reasoning as needed`) | **Held-out `confirm98 × 3`** (294/arm): fixed-table cost **0.481× (0.440–0.524)** / Anthropic Sonnet USD **0.471× (0.431–0.511)** (−51.9% / −52.9%), cheaper on **97/98 tasks**, resolved **268/294 → 266/294 (−0.68pp [−1.70, +0.00], `LB95 = −1.70pp`, passes −2pp/−3pp/−5pp gates)** (`tune58 × 2`: 0.492×, 108/116 → 109/116). |
| **`mod-safe-tight`** *(balanced −5pp SOTA)* | [`candidates/mod-safe-tight/`](mod-safe-tight/) | Same Mod prefix floor + tighter thoroughness-first `Efficient` style (targeted line reads, batched edits/tests, `<=10`-word 1-line final reply) | **Held-out `confirm98 × 3`** (294/arm): fixed-table cost **0.440× (0.379–0.512)** / Anthropic Sonnet USD **0.432× (0.373–0.501)** (−56.0% / −56.8%), cheaper on **97/98 tasks**, resolved **268/294 → 264/294 (−1.36pp [−3.74, +0.68], `LB95 = −3.40pp`, passes −5pp gate)** (`tune58 × 2`: 0.389×, 109/116 → 109/116). |
| **`mod-max`** *(max savings, quality trade-off)* | [`candidates/mod-max/`](mod-max/) | Same Mod prefix floor + aggressive `Minimal` style (per-token cost sentence + concise reasoning + `<=10`-word reply) | **Held-out `confirm98 × 3`** (294/arm): fixed-table cost **0.254× (0.229–0.280)** / Anthropic Sonnet USD **0.252× (0.229–0.277)** (−74.6% / −74.8%), cheaper on **98/98 tasks**, resolved **268/294 → 257/294 (−3.74pp [−7.14, −0.68])** (on blind `audit24 × 3`: 0.260×, 63/72 → 63/72). |

Why all three Mod prototypes are included:
- `mod-max` established the −74.6% cost floor on held-out `confirm98 × 3`, but per-task autopsy showed that its aggressive `Minimal` / per-token / concise-reasoning prompt over-suppressed thinking and exploration on the ~4% deepest multi-file bugs (`−3.74pp` vs. native). Note that static `lite` also dropped `−1.36pp` (`264/294`) on the same 4 tasks in that batch.
- `mod-safe-style` and `mod-safe-tight` replace that rushing framing with `# Thorough and concise execution` + `Correctness and thoroughness always come first`, recovering held-out `confirm98 × 3` pass rate to `266/294` (`−0.68pp`, `LB95 = −1.70pp`, strictly dominating `lite` on both cost and pass rate at **−52.9% USD**) and `264/294` (`−1.36pp`, `LB95 = −3.40pp`, **−56.8% USD**).
- **Cross-model note (`claude-haiku-5-5 max`, exploratory `tune58 × 1`)**: Mod prefix slimming works identically on Haiku (Turn-1 −79%, cache read −42% to −58%, calls −26% to −40%), yielding `0.833×` (`mod-safe-style`, 48/58 vs. 51/58) and `0.745×` (`mod-safe-tight`, 49/58 vs. 51/58). Savings are smaller than on Sonnet because Haiku `max` is **output/reasoning-dominated** (`78.7k` output tok/task, `64.7k` reasoning = 47.5% of total bill, vs. Sonnet's 69.8% input/cache share), and the Sonnet thoroughness guard intentionally leaves Haiku's `65k` reasoning untouched; on Haiku `max`, `0.2.0` (`0.590×`) remains the stronger output-controlling baseline.
- Lowering API `effort` via `turn.step` (`high` / `medium` / `low`) was also tested and **ruled out**: even `high` without terse style instructions lost `−8.6pp` on `tune58`.

## Static output-style candidates (2026-11-28)

Three static output-style versions with no hooks, MCP servers, skills or agents:

| Candidate | Directory | What the style contains | Best evidence so far |
|---|---|---|---|
| **0.2.0** (released) | [`plugin/`](../plugin/) | Heading, one cost sentence, four habits (batch reads, batch edits, no re-reads, finish once verified) | claude-haiku-5-5 `max`: cost 0.590 (0.537–0.652) vs. native, resolved 64/81 → 66/81; development tasks, 1 run. **Not yet run on Sonnet.** |
| **lite** | [`candidates/lite/`](lite/) | Only the heading line `# Efficient tool use` | claude-sonnet-5-5 `xhigh`, **held-out** 98 tasks × 3: cost 0.724 (0.648–0.816), resolved 264/294 → 264/294 (re-run 2026-11-29: 0.722×, 268/294 → 264/294) |
| **kv2** | [`candidates/kv2/`](kv2/) | 0.2.0's batching habits plus focus rules: targeted search and bounded reads, no git-history digging, targeted tests only, then finish | claude-sonnet-5-5 `xhigh`, **held-out** 98 tasks × 3: cost 0.713 (0.626–0.827), resolved 264/294 → 261/294 |

## What the Sonnet static-style results showed (2026-11-28)

- The held-out tasks were not used to pick `lite`/`kv2`. Both passed the pre-registered −5-point non-inferiority gate; at −3 points, `lite` passed and `kv2` did not.
- On Sonnet, most of the static-style saving came from the names delivered through the output-style channel (`token-saver:Efficient` and `# Efficient tool use`), so **do not rename the plugin or the style** when testing.

## Settings behind these numbers

- SWE-bench Verified, Claude Code 2.1.323, headless (`claude -p`), one fresh session per task per arm, scored with the official harness.
- Arms were run interleaved in the same batch, and every ratio is against native Claude Code in that batch.
- Cost is computed from the per-request usage (uncached input, cache read, cache write, output) with cache warm-up normalised, reported at both the fixed research price table (`13 / 1.3 / 13 / 68` per million tokens) and Anthropic's official Sonnet list price (`$3 / $0.30 / $3.75 / $15` per million tokens).

## How to test

1. **One candidate at a time.** If the marketplace copy is installed, disable it first: `claude plugin disable token-saver@token-saver`. All candidates are named `token-saver`.
2. **Load with an absolute path.** Use `claude --plugin-dir /absolute/path/to/candidates/mod-safe-tight` (or `mod-safe-style` / `mod-max` / `lite`). A wrong or relative path silently runs native Claude Code, with no error.
3. **Check that it loaded.**
   - For `mod-safe-tight` and `mod-safe-style`: the first model request should contain `# Output Style: token-saver:Efficient` exactly once, `tools` should only list `Bash`, `ToolSearch`, and `DeferredToolPlaceholder`, and `CLAUDE.md` (if present) should remain intact.
   - For `mod-max`: `# Output Style: token-saver:Minimal` with the same reduced tool list.
   - Note: Mod hooks require Claude Code builds with module hooks enabled (verified on `2.1.323` and `2.1.332` without managed/org lockouts). Run `claude plugin validate /path/to/candidate` first to confirm.
4. **Pair with native.** Use the same model, effort, Claude Code version and tasks, with no plugin for the native arm. Interleave the arms and start a fresh session per task.
5. **Send back** per-task numbers for each arm: uncached input, cache read and cache write tokens, output tokens, number of requests, and resolved or not.

Files: every `register.js` and style markdown file is byte-identical to the tested build. sha256:
- `candidates/mod-safe-tight/hooks/register.js` `0f545c9bb550…`
- `candidates/mod-safe-tight/output-styles/efficient.md` `d8ba4e9bf8aa…`
- `candidates/mod-safe-style/hooks/register.js` `0f545c9bb550…`
- `candidates/mod-safe-style/output-styles/efficient.md` `4ed2b42302de…`
- `candidates/mod-max/hooks/register.js` `0f545c9bb550…`
- `candidates/mod-max/output-styles/minimal.md` `a1078500dccf…`
- `plugin/output-styles/efficient.md` `2c96e146…`
- `candidates/lite/output-styles/efficient.md` `bf194106…`
- `candidates/kv2/output-styles/efficient.md` `0ff46711…`

Only `version`, `description`, and `author` in `plugin.json` differ from the tested builds, and none are sent to the model.

---

## 中文

给队友并排测试的候选原型。marketplace 仍然安装 0.2.0（`plugin/`），这里不改它。

### 新增：原生 Mod 降本原型（2026-11-30）

利用 Claude Code `2.1.323` / `2.1.332` 原生插件 Mod 钩子引擎（`hooks/hooks.json` → `{"modules": ["./register.js"]}`，零特权调用 `calls: nothing on $`），在**严格不改动 `model` 与 `effort`（`xhigh`）、完整保留 `CLAUDE.md` 与 `ToolSearch` 工具按需加载能力**的前提下，将首轮 HTTP 请求体由 `~47.2 KB` 压降至 `~5.2 KB`（−89%，`~17.5k → ~2.9k` tok），并配合不同强度的输出样式：

| 原型 | 目录 | 策略与定位 | `claude-sonnet-5-5` (`xhigh`) 实测证据 |
|---|---|---|---|
| **`mod-safe-style`**（**推荐默认，严格零折损 SOTA**） | [`candidates/mod-safe-style/`](mod-safe-style/) | Mod 前缀地板 + 彻底排查优先护栏 `Efficient` 样式（显式保障复杂题充分轮数与思考深度） | **留出 `confirm98 × 3`**（294/臂）：固定价 **0.481× (0.440–0.524)** / Anthropic 官方 Sonnet 美元价 **0.471× (0.431–0.511)**（**−51.9% / −52.9%**），**97/98 题更省**，通过率 **268/294 → 266/294（−0.68pp [−1.70, +0.00]，`LB95 = −1.70pp`，同时通过 −2pp/−3pp/−5pp 门槛）**（`tune58 × 2`：0.492×，+0.86pp）。 |
| **`mod-safe-tight`**（**均衡 −5pp 门槛 SOTA**） | [`candidates/mod-safe-tight/`](mod-safe-tight/) | 同款 Mod 前缀地板 + 收紧护栏 `Efficient` 样式（限行读、合并修改、`<=10` 词单行末轮） | **留出 `confirm98 × 3`**（294/臂）：固定价 **0.440× (0.379–0.512)** / 官方美元价 **0.432× (0.373–0.501)**（**−56.0% / −56.8%**），**97/98 题更省**，通过率 **268/294 → 264/294（−1.36pp [−3.74, +0.68]，`LB95 = −3.40pp`，过 −5pp 门槛，与旧 SOTA `lite` 通过率完全一致）**（`tune58 × 2`：0.389×，+0.00pp）。 |
| **`mod-max`**（极限降本对照，有质量折损） | [`candidates/mod-max/`](mod-max/) | 同款 Mod 前缀地板 + 激进 `Minimal` 样式（含每 token 成本句与精炼思考引导） | **留出 `confirm98 × 3`**（294/臂）：固定价 **0.254× (0.229–0.280)** / 官方美元价 **0.252× (0.229–0.277)**（**−74.6% / −74.8%**），**98/98 题更省**，通过率 **268/294 → 257/294（−3.74pp [−7.14, −0.68]）**（盲测 `audit24 × 3`：0.260×，63/72 → 63/72）。 |

说明：
- `mod-max` 在留出 `confirm98 × 3` 上打出了 −74.6% 极限降幅，但逐题复盘表明 `Minimal` + 每 token + 压缩思考的激进文案在最难的 ~4% 跨文件深排查题上过度压抑了思考深度，导致 −3.74pp 折损（同一批次中静态 `lite` 也在同样 4 题上掉了 −1.36pp）。
- `mod-safe-style` 与 `mod-safe-tight` 去掉压迫式文案并前置“彻底排查优先”，在留出 `confirm98 × 3` 上分别把通过率拉回 `266/294`（`−0.68pp`，`LB95 = −1.70pp`，以 **−52.9% USD** 在成本和通过率上同时严格支配旧 SOTA `lite`）和 `264/294`（`−1.36pp`，`LB95 = −3.40pp`，**−56.8% USD**）。
- **跨模型提示（`claude-haiku-5-5 max`，`tune58 × 1` 探索性验证）**：Mod 前缀瘦身在 Haiku 上同样生效（首轮 −79%、缓存读 −42%~−58%、调用数 −26%~−40%），费用比为 `0.833×`（`mod-safe-style`，48/58 vs 51/58）和 `0.745×`（`mod-safe-tight`，49/58 vs 51/58）。降幅小于 Sonnet 是因为 Haiku `max` 属于**思考输出主导型**（单题输出 `78.7k`、思考 `64.7k` 占总账单 47.5%，而 Sonnet 是 69.8% 输入/缓存主导），Sonnet 护栏文案刻意保留了全部 `65k` 思考预算；Haiku `max` 上 `0.2.0`（`0.590×`）仍是更强的输出控制基线。
- 通过 `turn.step` 降低 `effort`（`high`/`medium`/`low`）在 `claude-sonnet-5-5` 上均出现 −8.6pp 以上明显掉点，已排除。

### 静态 Output Style 候选（2026-11-28）

| 候选 | 目录 | 内容 | 目前最好的证据 |
|---|---|---|---|
| **0.2.0**（已发布） | `plugin/` | 标题、一句成本提示、四条习惯 | claude-haiku-5-5 max：费用 0.590 倍，解决 64→66/81（开发题，1 次）。**还没在 Sonnet 上跑过** |
| **lite** | `candidates/lite/` | 只有标题行 `# Efficient tool use` | claude-sonnet-5-5 xhigh，**留出题** 98 × 3：费用 0.724 倍，解决 264→264/294（11-29 复测 0.722×，268→264/294） |
| **kv2** | `candidates/kv2/` | 0.2.0 的合并习惯加聚焦规则（定向搜索、不翻 git 历史、只跑相关测试） | claude-sonnet-5-5 xhigh，**留出题** 98 × 3：费用 0.713 倍，解决 264→261/294 |

### 测法
- 一次只开一个，先 `claude plugin disable token-saver@token-saver`；
- `--plugin-dir` 务必用**绝对路径**（如 `claude --plugin-dir /绝对路径/to/candidates/mod-safe-tight`），路径错了会静默跑成原生；**不要改插件名或样式名**；
- 校验送达：先运行 `claude plugin validate <候选目录>`；首个主线程请求里 `tools` 应仅剩 `Bash`/`ToolSearch`/`DeferredToolPlaceholder`，并恰好出现一次 `# Output Style: token-saver:Efficient`（`mod-max` 为 `token-saver:Minimal`），且仓库 `CLAUDE.md` 保持完整；
- 和原生同模型、同档位、同版本、同题交错跑，每题新会话；回传每题每臂的四类 token、请求数和是否解出。
