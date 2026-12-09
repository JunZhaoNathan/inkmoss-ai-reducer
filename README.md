# Inkmoss AI Reducer

**简体中文** | [English](README.en.md)

[![Version](https://img.shields.io/badge/version-0.3.27-165c46)](https://github.com/JunZhaoNathan/inkmoss-ai-reducer/releases/latest)
[![Validate skill](https://github.com/JunZhaoNathan/inkmoss-ai-reducer/actions/workflows/validate.yml/badge.svg)](https://github.com/JunZhaoNathan/inkmoss-ai-reducer/actions/workflows/validate.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Agent Skills](https://img.shields.io/badge/Agent%20Skills-compatible-222222)](https://agentskills.io/)
[![Inkmoss Official](https://img.shields.io/badge/Inkmoss-official%20skill-165c46)](https://www.vellumloop.com/skills/inkmoss-ai-reducer/)

**中英双语去 AI 腔 Agent Skill：优先审查技术清单和说明书腔，再处理防御性写作、假对比、过度解释、结构化堆砌和翻译腔。** 它保留作者的判断、证据、条件、不确定性和声音，不用禁词表或检测分数决定怎么改。

Inkmoss AI Reducer is a bilingual Chinese-English AI humanizer and de-AI writing skill for Codex, Claude Code, Cursor, GitHub Copilot, Gemini CLI, Windsurf, Cline, OpenCode, and other Agent Skills-compatible tools. It edits language for human readers; it does not try to bypass AI detectors.

```bash
npx skills add JunZhaoNathan/inkmoss-ai-reducer --global --agent '*'
```

> 这是 **Inkmoss 软件官方 AI Reducer**。当前可作为独立 Agent Skill 安装，并将随 **Inkmoss 3.1.2** 内置；Inkmoss 3.1.1 不包含这个版本。在 [Vellumloop 官网](https://www.vellumloop.com) 了解 Inkmoss 学术研究工作台，或查看 [Skills Hub 技能详情](https://www.vellumloop.com/skills/inkmoss-ai-reducer/)。

审查中文、英文或混排稿件时，先查技术清单和说明书腔，再查防御性写作、假对比与其他专题。保留作者的判断和语气。统计口径、数据、证据和方法疑点另做，不纳入去 AI 腔意见。技能 ID：`inkmoss-ai-reducer`，本版 `0.3.27`。

默认自动判断语种。审查意见跟随提问或用户指定的语言，替换句与成稿跟随各段原语言。例如“用英文审这份中文稿”会给英文说明和中文替换；中英混排可以一次处理。

本包提供 11 个审查专题、完整例库、单文件便携版和可选的适配器组件。它不能强制所有 Agent 调用，也不能自动证明模型遵守或语义保真。普通用户可直接使用技能，下面的校验脚本供开发和宿主集成。

## 使用与安装

支持 Skills CLI 的 Agent 可直接安装：

```bash
npx skills add JunZhaoNathan/inkmoss-ai-reducer --global --agent '*'
```

**只审：**「用 Inkmoss Ai reducer 看看哪几段的写法太模板化。先说结论，再按问题类型逐段给建议。」

**全稿只审：**「看看整份稿哪里像 AI，只给意见。」[全稿流程](references/full-review.md)按原序逐章逐段查，默认交范围、每章一行的概览和专题意见。要记录可说「逐章逐段审，另附逐段记录」。核查缺项都说明；记录另交，用单栏清单。

**直接改：**「把这段润得自然点，保留数字、证据范围和原文语言。」也可以说先审后改，或要求按 `M01`、`M02` 选择提案。

**按专题：**「只审排列式、指向性和过度解释，给可选意见。」[11 个专题](references/topics.md)可单独指定或组合，原有只审、改写模式照常使用。

安装时使用完整的 `inkmoss-ai-reducer/` 目录，至少保留 `SKILL.md` 和 `references/`。下面是各宿主的项目目录；打开对应项目后按宿主方式点名技能。兼容性来自公开的技能加载机制，具体版本、权限、自动触发和文件能力以该宿主为准。

| 宿主 | 项目内目录 | 调用入口与文档 |
|---|---|---|
| Codex | `.agents/skills/inkmoss-ai-reducer/` | `$inkmoss-ai-reducer` 或 `/skills`，[文档](https://developers.openai.com/codex/skills/) |
| Claude Code | `.claude/skills/inkmoss-ai-reducer/` | `/inkmoss-ai-reducer`，[文档](https://code.claude.com/docs/en/skills) |
| GitHub Copilot / VS Code | `.github/skills/inkmoss-ai-reducer/` | 向支持 Agent Skills 的 Agent 点名，[Copilot](https://docs.github.com/en/copilot/concepts/customizations/agent-skills) · [VS Code](https://code.visualstudio.com/docs/agent-customization/agent-skills) |
| Cursor | `.cursor/skills/inkmoss-ai-reducer/` | 在支持 Agent Skills 的版本里点名或从 `/` 菜单选择，[Cursor 说明](https://cursor.com/blog/agent-best-practices) |
| Gemini CLI | `.gemini/skills/inkmoss-ai-reducer/` | 点名或用 `/skills list` 确认可见，[文档](https://geminicli.com/docs/cli/skills/) |
| OpenCode | `.opencode/skills/inkmoss-ai-reducer/` | 对 Agent 点名，让它加载该 skill，[文档](https://opencode.ai/docs/skills/) |
| Windsurf / Devin Local | `.windsurf/skills/inkmoss-ai-reducer/`（Windsurf 目录；Devin Local 也读 `.agents/skills/`） | 从支持 Skills 的会话启用或点名，[文档](https://docs.windsurf.com/windsurf/cascade/skills) |
| Cline | `.cline/skills/inkmoss-ai-reducer/` | 在支持 Skills 的版本里点名，[文档](https://docs.cline.bot/customization/skills) |
| Google Antigravity | `.agents/skills/inkmoss-ai-reducer/` | 在会话中点名，[文档](https://antigravity.google/docs/skills/) |

ChatGPT、Claude、Gemini、Kimi、豆包、通义、元宝等聊天界面可用同一兜底方式：上传或粘贴便携版 `SKILL.standalone.md`，再另给原稿，说“按这个技能审查或改写这篇稿子”。聊天界面是否接受附件取决于版本和文件功能；打不开附件就粘贴正文。此方式依赖模型执行文本指令，不能确认宿主已原生安装，也不会赋予编辑器写权限。同名旧技能还在时先核对加载版本。

| 宿主 | 文件布局证据 | 本版自动发现／激活 | 本版写回 |
|---|---|---|---|
| Codex（本轮 CLI） | 安装目录的显式点名已跑 | 0.3.27 显式调用读取入口和相关参考有日志；两次未点名短请求未见读取记录，自动选择不稳定 | 未运行 |
| 其余表列 Agent Skills 宿主 | 公开文档支持列出的安装路线，本包逐宿主安装未运行 | 未运行 | 未运行 |
| 普通聊天 | 便携文件已生成；各平台附件读取未运行 | 不支持宿主级强制激活与回执 | 不支持由本技能直接写回 |

小红书用于发布介绍、演示和获取方式，不原生运行 `SKILL.md`。

## 维护与回归

- 从[运行入口](SKILL.md)开始，按[专题索引](references/topics.md)选读分册相应条目。[完整例库](references/casebook.md)用于维护和检索。适配器单独看[工程契约](references/execution.md)；聊天版只带编辑流程和精简例选。
- [回归用例](evals/README.md)包含合成稿、请求和判据，复核内容、格式、模式及误伤。只记录实际跑过的模型和宿主。
- 路由行为与文字执行分别统计，完整套件尚未跑完。本地测试覆盖交付、例句和便携文件完整性；文字表现见[回归记录](evals/README.md)与[三技能对照](evals/comparative-review-0.3.15.md)。
- 使用 Node.js 18+ 运行 `node scripts/build-standalone.mjs` 生成便携文件和分册；用 `--check` 验证生成结果，或用 `--verify-portable <文件>` 验证收到的单文件。后者要求收到的正文与当前安装源生成的版本一致。全稿审查可用 `node scripts/check-coverage.mjs P01,P02 coverage.txt` 校对核查记录的段序、状态和说明。
- 自动执行这一步：`node scripts/run-checked-review.mjs numbered.txt request.txt new-output-dir -- codex exec --skip-git-repo-check -s read-only -`。编号稿每个目标段以唯一 `P01` 等段号起行；请求中点名入口和交付语言。脚本向所选命令标准输入发送请求，接收其标准输出中的 Markdown，最多复核一次。校验后分别保存 `report.md`（专题意见）与 `coverage.md`（逐段单栏清单）。明示缺项的结果标为部分完成。不需要这条执行链的普通聊天仍按报告文字核对。
- 适配器可调用 [`validate-output.mjs`](scripts/validate-output.mjs) 检查宿主回执、输出和保护内容，或用 `node --test scripts/validate-output.test.mjs` 跑本地测试。边界见[执行契约](references/execution.md)；这个脚本不会激活任何第三方 Agent 或改文件。
- `0.3.27` 清理旧例库与语言审查范围的冲突，修复示范中的时态、因果和风险信息丢失。调用示范采用统一专题名称，合段意见附试稿。机械校验和模型实测分别记录。
- `0.3.26` 从默认审查移除统计口径核查。小段拆散同一判断时可提并段建议，写明起止段并给试稿。补中文政策段和英文讨论段示范。
- `0.3.25` 将技术清单和说明书腔排在审读和报告首位，其次是防御性写作。原稿和替换句都检查：论述有自己的判断和理由，改稿后须能读出来；真正用于操作的规程保留步骤。
- `0.3.24` 在提案前试读删改后的上下文，保留解释分组原因和把结果接到实际问题的句子；发现局部用语误导时先试局部改法。不把可换的措辞当成审查发现。
- `0.3.23` 删铺垫时保留其中独有的名称与限定；整稿报告增加每章一行的概览。便携版补同层缓冲去重、同构小段合并及两个占比的指代例。未见问题的段落原样留，确认可删的表达直接给动作。
- `0.3.22` 整稿审查继续逐章逐段，默认报告范围和专题意见；核查记录按要求交付。便携例选由 11 个专题的链接生成，校验阻止无专题入口的示例。补全限定词、说教、套比喻、分号和混合长段的边界。
- `0.3.21` 便携版按固定顺序生成，从专题按现象跳到文内例选。发布前解开最终 ZIP，从其中源文件重新核对便携版、章节、锚点和末尾标记，并记录便携文件摘要。
- `0.3.20` 分开判断审查范围和改稿范围，集中回读条件、量词、时态与归因，明确保护源结构。便携版的 11 个专题可跳到现有例选，补充小说、学术、规程的原样保留例。
- `0.3.19` 修正两条删改后改变原意的示例、便携版悬空引用及全稿记录口径。补回结论强度与体裁复核；英文例库加强归因、比较、统计限定与观察后解释的区别。
- `0.3.18` 缩短入口和便携版，七个分册按现象选读，每条规则都有主专题。补入删后节奏回读和中英文长段示例，校验器改用精简逐段记录。
- `0.3.17` 在口播和连贯讲解中跨段回读，去掉重复开场，保留真正的追问、正式议题名和现场动作；不把讲解改成通用处方或把线索写成已确认的结论。
- `0.3.16` 在原有规则下新增 56 条正反例，覆盖学术、工作沟通、主持、技术说明、简繁中文、英文和小说。见 [GitHub 调研与改法索引](references/github-research.md)，包括固定来源及案例映射。
- `0.3.15` 结论先试用已有发现起笔；几处空话阻碍同一件事就一起诊断。删重复时保留独立推断边界、真正的因果和精确的现场安排。长稿把结果措辞和已定义的对象、范围连读，叙事保留人物声音。设计参考 [Humanizer](https://github.com/blader/humanizer) 4.0.0 的段落推进、作者声音和回读，以及 [remove-ai-flavor](https://skillhub.cn/skills/user_d9089697/remove-ai-flavor) 5.2.0 的中文场景、问题联查和保留反例；本包自行编写规则与案例。
- `0.3.14` 点名专题都有独立结论，建议不设默认条数上限；主报告和逐段记录分文件，宽矩阵仅供程序校验。
- `0.3.13` 中英文按原段审，区分同层缓冲和不同范围的情态；外部脚本校验覆盖表后才交报告。
- `0.3.12` 先判体裁和段落任务，再逐段审查；每条建议在原段试用，防止复述邻句或擅改承诺。主持稿区分口播、现场提示和备稿备注。分类建议与逐段逐专题覆盖表分开。
- `0.3.11` 删减或局部调整已够用时不补模板句；替换示范放回原段回读，撤回降低语气自然度或改变段落任务的改法。
- `0.3.10` 审查回读时只压缩实际重合的文字，保留同句的独立信息；限量清单优先交明确的表达错误和高影响问题。未确认的 PDF 提取异常不占文字意见名额。
- `0.3.9` 把文字边界贯穿入口、逐段流程、例库和报告：每条建议必须能定位字句、说明阅读障碍，并给出文字动作。单纯的数据、出处和方法疑点不进入报告或待核。保留逐章逐段、按专题交付、中英文切换，优先查假对比和防御性写作。包内不附私人稿件或竞品提示词。
- `0.3.8` 增加逐章逐段审查与可选过程校验；补充中英文连接式、标题与正文错位、版面假对应的正反例。共 54 条规则、123 个案例，其中 D 类 43 例，17 组调用示例。

连接式专项参考[联合新闻网对《经济学人》英文写作比较的报道](https://udn.com/news/story/6812/9670515)。句型用来提示复核，例库用原创正反例说明语义边界，不拿单个句型或出现次数判断作者来源。
- 英文学术用语参考曼彻斯特大学 [Academic Phrasebank](https://www.phrasebank.manchester.ac.uk/about-academic-phrasebank/) 对[谨慎措辞](https://www.phrasebank.manchester.ac.uk/using-cautious-language/)、[引用文献](https://www.phrasebank.manchester.ac.uk/referring-to-sources/)、[比较](https://www.phrasebank.manchester.ac.uk/compare-and-contrast/)、[讨论结果](https://www.phrasebank.manchester.ac.uk/discussing-findings/)和[解释因果](https://www.phrasebank.manchester.ac.uk/explaining-cause-and-effect/)的功能划分。借鉴功能分类，例句独立编写，人物与数据为合成示例。常用表达按它在当段的作用判断，不作为禁词、替换模板或 AI 作者判据。
- 新规则优先补进已有分类，至少提供一条正常用法作为反例。保留中英例句原义；上游方法与原文素材不要混用，未获复用许可的第三方提示词和语料不随包分发。

## 发布者检查

公开仓库为 [JunZhaoNathan/inkmoss-ai-reducer](https://github.com/JunZhaoNathan/inkmoss-ai-reducer)。首次发布将 `SKILL.standalone.md` 作为 Release 附件；仓库保留原生安装版的完整目录。小红书可用[发布稿](distribution/xiaohongshu.md)。本项目按 [MIT License](LICENSE) 发布。
