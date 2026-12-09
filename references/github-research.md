# GitHub 去 AI 腔案例调研与改法索引

调研范围：GitHub 公开仓库。对仓库名称、描述和 README 分八组检索，每组按 Stars 取前 30 条，合并得到 192 个不同候选；从中选出与既有稿语言编辑、叙事或保真有关的项目。共读取 28 个仓库、48 份可访问的文本。在公开检索的覆盖范围内采集；GitHub 搜索匹配、排序和私有仓库均有限，不能解释为全站枚举。

去掉榜单聚合、UI／代码专用、只宣传检测规避的来源；翻译和派生版仍可供语种对照，但不算独立实验证据。任何外部规则、示例或公布的模型指标都不直接当成我们的规则或测试结果。本库的新增原文、建议和保留例均独立撰写；来源链接用于复查，没有随包分发第三方文本、脚本或词表。

## 改法怎么选

| 例库 | 本轮新增 | 优化方向 |
|---|---:|---|
| A · 结构与篇章 | 9 | 先看阶段任务、读者已有信息和段落功能，再决定删、移还是留。 |
| B · 句式与语法 | 10 | 先辨真假对比、因果关系和条件挂接，再决定改不改。 |
| C · 用词与语域 | 10 | 词面只是线索。先判断是否有技术义、地区习惯、量级或人物声音。 |
| D · 防御与过度解释 | 13 | 删空引子或等义重复；分开保留观察、推断、归因、例外、承诺和正式披露。 |
| E · 说明书腔 | 5 | 同样的先后顺序在规程里用来执行，在正文里用来说明经过；按任务选择结构。 |
| F · 比喻与叙事 | 4 | 保留能传达视角、感官信息和前后回扣的比喻，不补动机。 |
| G · 标点与版面 | 5 | 标点决定范围和层级时照留；装饰性符号可删。 |

详例见 [规则例库](casebook.md)。防御性写作和「不是……而是……」仍优先；获准的全稿按原序逐章逐段审，意见按专题交付。审查不核数、重算、查研究结论或改原稿。词频、检测分、机械段长和强行改句不作为目标。

## 来源与例库映射

链接使用此次读取的提交版本。GitHub 许可标记只作库存线索（未逐条核准再分发许可）；没有采用需要随包转发的上游表达或材料。

| 用途 | 来源和已读文件 | 本轮吸收的方向 | 例库入口 |
|---|---|---|---|
| 段落推进 | **blader/humanizer**：[SKILL.md](https://github.com/blader/humanizer/blob/a32f24407364c74c812b43c15926d638bee1e072/SKILL.md) | 用实质发现起笔；识别假收尾和标题重述 | `A01-c`、`A02-e`、`A08-c` |
| 段落推进 | **hardikpandya/stop-slop**：[references/examples.md](https://github.com/hardikpandya/stop-slop/blob/8da1f030185bdfe8471220585162991eaeb970e9/references/examples.md) · [references/structures.md](https://github.com/hardikpandya/stop-slop/blob/8da1f030185bdfe8471220585162991eaeb970e9/references/structures.md) | 保留真实对照，清理连环否定、拟人主体和戏剧式碎片 | `B01-i`、`B05-b`、`A01-c` |
| 段落推进 | **petergyang/no-ai-slop**：[no-ai-slop/SKILL.md](https://github.com/petergyang/no-ai-slop/blob/000650b156983f5159695b441477f4e63b25dc85/skills/no-ai-slop/SKILL.md) | 直接回答；区分有用设问和空转设问 | `A02-e`、`D07-b` |
| 段落推进 | **conorbronsdon/avoid-ai-writing**：[SKILL.md](https://github.com/conorbronsdon/avoid-ai-writing/blob/76f901c5eb8be037b7c2701c81bd210c5bd33945/SKILL.md) · [corpus/README.md](https://github.com/conorbronsdon/avoid-ai-writing/blob/76f901c5eb8be037b7c2701c81bd210c5bd33945/corpus/README.md) | 按体裁判断误伤；将词面候选与可核查编辑建议区分 | `A09-d`、`G08-c` |
| 段落推进 | **theclaymethod/unslop**：[references/core-contract.md](https://github.com/theclaymethod/unslop/blob/0f4a07f5ca8bb400b4d4450b00d67c6e4a30b85a/references/core-contract.md) | 独立检查标题、图注和范围；没有具体毛病就原样留 | `A10-d`、`D10-d`、`G07-b` |
| 段落推进 | **jalaalrd/anti-ai-slop-writing**：[anti-ai-slop-writing/SKILL.md](https://github.com/jalaalrd/anti-ai-slop-writing/blob/63255f9bbb75a265dc5786a04535cd033f487756/skills/anti-ai-slop-writing/SKILL.md) | 按受众和平台调语域；保持身份、少用装饰性排布 | `A04-b`、`C08-b`、`G08-c` |
| 工作沟通 | **phuryn/work-humanizer**：[evidence/README.md](https://github.com/phuryn/work-humanizer/blob/0a9065791d021f3dda695f3887cb2ae4c0eacbcf/evidence/README.md) · [inputs/04-case-study-paragraph.md](https://github.com/phuryn/work-humanizer/blob/0a9065791d021f3dda695f3887cb2ae4c0eacbcf/evidence/holdout2/inputs/04-case-study-paragraph.md) · [B5/04-case-study-paragraph.md](https://github.com/phuryn/work-humanizer/blob/0a9065791d021f3dda695f3887cb2ae4c0eacbcf/evidence/holdout2/outputs/B5/04-case-study-paragraph.md) · [work-humanizer/SKILL.md](https://github.com/phuryn/work-humanizer/blob/0a9065791d021f3dda695f3887cb2ae4c0eacbcf/skills/work-humanizer/SKILL.md) | 锁定谁承诺在何时做什么；对照关键原意和邮件推进 | `A07-b`、`D10-e`、`D14-d` |
| 工作沟通 | **JensHeitmann/humanizer-stack**：[references/genre-calibration.md](https://github.com/JensHeitmann/humanizer-stack/blob/13f5c023189d428ffba726c75886ca1fd0dcba65/skills/structural-humanizer/references/genre-calibration.md) · [references/copy-tells.md](https://github.com/JensHeitmann/humanizer-stack/blob/13f5c023189d428ffba726c75886ca1fd0dcba65/skills/humanizer/references/copy-tells.md) | 区分课程复习、邮件行动和故事结尾；结构先于扫词 | `A04-b`、`A08-c`、`A09-d` |
| 工作沟通 | **lynote-ai/best-humanizer-handbook**：[part-iii/README.md](https://github.com/lynote-ai/best-humanizer-handbook/blob/897ad9ac556652f5c53ef86f287ffced7e5a523e/docs/part-iii/README.md) · [part-iv/README.md](https://github.com/lynote-ai/best-humanizer-handbook/blob/897ad9ac556652f5c53ef86f287ffced7e5a523e/docs/part-iv/README.md) | 索引包含案例和实践指南；已读分卷为索引，未拿正文导入 | 仅作来源索引 |
| 工作沟通 | **Aboudjem/humanizer-skill**：[references/patterns.md](https://github.com/Aboudjem/humanizer-skill/blob/ae6ce56474cd68d1eb130f1a4c9984a7befcafc2/skills/humanizer/references/patterns.md) · [references/patterns.zh.md](https://github.com/Aboudjem/humanizer-skill/blob/ae6ce56474cd68d1eb130f1a4c9984a7befcafc2/skills/humanizer/references/patterns.zh.md) · [blog-post/before.md](https://github.com/Aboudjem/humanizer-skill/blob/ae6ce56474cd68d1eb130f1a4c9984a7befcafc2/examples/blog-post/before.md) · [blog-post/after.md](https://github.com/Aboudjem/humanizer-skill/blob/ae6ce56474cd68d1eb130f1a4c9984a7befcafc2/examples/blog-post/after.md) | 从工作稿识别过期辩解、条目式堆叠和空泛说明 | `A05-c`、`D01-s`、`D08-f` |
| 工作沟通 | **Dodaios/ste80-humanizer**：[references/worked-example.md](https://github.com/Dodaios/ste80-humanizer/blob/dc94757522792c4af70371a81a01465a6079ec28/references/worked-example.md) · [strict-migration-runbook/case.yaml](https://github.com/Dodaios/ste80-humanizer/blob/dc94757522792c4af70371a81a01465a6079ec28/evals/strict-migration-runbook/case.yaml) | 以操作条件区分真手册与说明书腔 | `E01-e`、`E03-c`、`E04-c` |
| 学术 | **AIScientists-Dev/academic-humanizer**：[examples/before-after.md](https://github.com/AIScientists-Dev/academic-humanizer/blob/94b88b23703bed7df507acae7d6d5876209a0cdf/examples/before-after.md) | 区分研究发现、资助目标和措辞强弱 | `C04-c`、`D03-g`、`D14-d` |
| 学术 | **Leey21/awesome-ai-research-writing**：[README.md](https://github.com/Leey21/awesome-ai-research-writing/blob/df0af726a79109b8760c1b80d5dfc36ed44a6f1f/README.md) | 只润文字，保护 LaTeX、术语和原始参考结构 | `B04-b`、`E04-c` |
| 学术 | **LinYeeGiong/academic-deai**：[references/en_patterns.md](https://github.com/LinYeeGiong/academic-deai/blob/3e1777586e4dbb7abe65e44094e3be269c5da2bd/skills/academic-deai/references/en_patterns.md) · [references/zh_patterns.md](https://github.com/LinYeeGiong/academic-deai/blob/3e1777586e4dbb7abe65e44094e3be269c5da2bd/skills/academic-deai/references/zh_patterns.md) | 保留不利结果、精确情态与图表口径 | `B09-d`、`C04-c`、`D03-g` |
| 学术 | **crabin/paper-humanizer-skill**：[SKILL.md](https://github.com/crabin/paper-humanizer-skill/blob/63f83975d09a9778bb684345afc37cd946e9592d/SKILL.md) · [examples/zh_input_rich.txt](https://github.com/crabin/paper-humanizer-skill/blob/63f83975d09a9778bb684345afc37cd946e9592d/examples/zh_input_rich.txt) | 保持归因、语种和保护内容，分开看长定语的作用范围 | `B04-b`、`B06-c`、`B08-d` |
| 中文 | **op7418/Humanizer-zh**：[fixtures/cases.json](https://github.com/op7418/Humanizer-zh/blob/f4518a8eab97b8bfebc66a89d34320a89bef6930/tests/fixtures/cases.json) · [SKILL.md](https://github.com/op7418/Humanizer-zh/blob/f4518a8eab97b8bfebc66a89d34320a89bef6930/SKILL.md) | 校准简中表达，删公文包装，仍保实质比较 | `B01-j`、`C03-b`、`C06-c` |
| 中文 | **Hyacehila/humanizer-zh-next**：[tests/behavior-cases.json](https://github.com/Hyacehila/humanizer-zh-next/blob/0c3ee9cbba7a54b8ae180554c95a0ff906a7b8fd/tests/behavior-cases.json) · [SKILL.md](https://github.com/Hyacehila/humanizer-zh-next/blob/0c3ee9cbba7a54b8ae180554c95a0ff906a7b8fd/SKILL.md) | 编辑深度取决于授权，体裁决定哪些语气要留 | `C08-b`、`D13-d`、`G01-c` |
| 中文 | **LifelongLazyLearner/qu-ai-wei**：[references/examples.md](https://github.com/LifelongLazyLearner/qu-ai-wei/blob/4ed6953883aa928997d1772dbf05a7ef5f6ecec4/references/examples.md) · [references/pattern-catalog.md](https://github.com/LifelongLazyLearner/qu-ai-wei/blob/4ed6953883aa928997d1772dbf05a7ef5f6ecec4/references/pattern-catalog.md) | 查假平衡和正向升华、推论台阶、真实归因 | `A05-c`、`B07-b`、`D11-d` |
| 中文 | **larashero3-dotcom/lieflat-less-ai-tone**：[RESEARCH.en.md](https://github.com/larashero3-dotcom/lieflat-less-ai-tone/blob/fe77df00a27cf94428632ad449a4aecdcb83db41/RESEARCH.en.md) · [agent-memory-case/04-复测结论.md](https://github.com/larashero3-dotcom/lieflat-less-ai-tone/blob/fe77df00a27cf94428632ad449a4aecdcb83db41/examples/agent-memory-case/04-%E5%A4%8D%E6%B5%8B%E7%BB%93%E8%AE%BA.md) | 把频度线索与阅读问题分开；用改前改后复看语义 | `A03-b`、`G07-b`、`G08-c` |
| 中文 | **KKKKhazix/human-writing**：[human-writing/SKILL.md](https://github.com/KKKKhazix/human-writing/blob/288297b6c2d9b6df23e0ceb64888443f15cfbcc3/human-writing/SKILL.md) | 现实承诺与虚构描写分开；用稿中已有事实和人物位置 | `C08-b`、`D14-d`、`F04-b` |
| 中文 | **MrGeDiao/shuorenhua**：[references/examples.md](https://github.com/MrGeDiao/shuorenhua/blob/4eb81b4c0b74fbfe3017ab6b471d200022bf4c82/skills/shuorenhua/references/examples.md) · [references/boundary-cases.md.txt](https://github.com/MrGeDiao/shuorenhua/blob/4eb81b4c0b74fbfe3017ab6b471d200022bf4c82/evals/legacy-v2.4.1/references/boundary-cases.md.txt) | 留真判断及客套里独有信息；直接说角色、行为、状态 | `C01-c`、`D10-e`、`E05-c` |
| 中文 | **ai-zixun/humanizer-zh**：[references/patterns.md](https://github.com/ai-zixun/humanizer-zh/blob/f75f1ac9735c4f10da1bba0148e0ea7228c5c3b3/references/patterns.md) | 检查长段落重复收束、翻译腔和机构用语 | `A03-b`、`B07-b`、`D01-t` |
| 中文 | **tentenco/shuorenhua-zh-tw**：[references/boundary-cases.md](https://github.com/tentenco/shuorenhua-zh-tw/blob/837b193e8f5a170308d6e951e1a8a1d02eb6619e/references/boundary-cases.md) | 繁体与地区词语、技术术语和标点按真实场景判断 | `C05-b`、`C09-b`、`G01-c` |
| 中文 | **chengzhi-c/natural-talk**：[SKILL.md](https://github.com/chengzhi-c/natural-talk/blob/9c0ac24d3f583b84f1631c7aa80a78375966a965/SKILL.md) | 校准日常对话与正式告知；删空话，保指令作用 | `D05-d`、`D06-b`、`D13-d` |
| 叙事 | **zenstory-ai/oh-story-claudecode**：[去AI味对照/README.md](https://github.com/zenstory-ai/oh-story-claudecode/blob/305561ae8650007a51c39936c8a0fcd731111504/demo/%E5%8E%BBAI%E5%91%B3%E5%AF%B9%E7%85%A7/README.md) | 查章内走向、兼看词汇和叙事效果，保护画面与停顿 | `A08-c`、`F01-f`、`F03-b` |
| 叙事 | **tance-mang/chinese-webnovel-skills**：[deslop/SKILL.md](https://github.com/tance-mang/chinese-webnovel-skills/blob/7e797ec9d4fcdd240db1039da8bea77beb86b5df/skills/deslop/SKILL.md) · [references/anti-ai-checklist.md](https://github.com/tance-mang/chinese-webnovel-skills/blob/7e797ec9d4fcdd240db1039da8bea77beb86b5df/references/anti-ai-checklist.md) | 查套用的情绪解说、作用相同的动作或口头语 | `C08-b`、`F03-b`、`F04-b` |
| 叙事 | **OUBIGFA/De-AI-Prompt-Enhancer-Writer-Booster-SKILL**：[references/narrative-pass.md](https://github.com/OUBIGFA/De-AI-Prompt-Enhancer-Writer-Booster-SKILL/blob/59eafed6c9ebee0cce142e2ea54aab41014afbe9/de-AI-writing/references/narrative-pass.md) · [references/translation-guardrails.md](https://github.com/OUBIGFA/De-AI-Prompt-Enhancer-Writer-Booster-SKILL/blob/59eafed6c9ebee0cce142e2ea54aab41014afbe9/de-AI-writing/references/translation-guardrails.md) | 区别篇章与句内修补，保护已有伏笔与源格式 | `A08-c`、`F01-f`、`F04-b` |
| 跨语言 | **epoko77-ai/im-not-ai**：[en/quick-rules.en.md](https://github.com/epoko77-ai/im-not-ai/blob/382d899021b4fa0d46b84d184292519a2969eeec/docs/en/quick-rules.en.md) | 把母语自然表达、混入的英文及过量连接分开；不直接移植异语词表 | `B10-i`、`C06-c`、`C09-b` |

以上例库入口是代表项。其他独立编写的新案例按以下清单查找。

## 56 条新增案例

### A · 结构与篇章

- `A01-c` 戏剧性碎片没有画面
- `A02-e` 藏在预告后的答复
- `A03-b` 段落功能被硬凑对称
- `A04-b` 把日常邮件写成讲话稿
- `A05-c` 报告把不利结果磨成整齐的利好
- `A07-b` 续报首段重讲整个事件
- `A08-c` 情绪封口代替未解决的结尾
- `A09-d` 教学复习有新用途
- `A10-d` 表题和图片说明喊口号

### B · 句式与语法

- `B01-i` 列举一连串否定后才给事实
- `B01-j` 用 less/more 假翻案
- `B04-b` 假压缩造成条件挂错
- `B05-b` 把背景写成动作主体
- `B06-b` 绕开普通系词（同专题补充）
- `B06-c` 学术被动并非一律要主动
- `B07-b` 推论台阶排成连接词队列
- `B08-d` 把共现写成干预效果
- `B09-d` 图表指示语掩住两个不同读数
- `B10-i` 列表尾部的悬垂作用范围

### C · 用词与语域

- `C01-c` 拼贴复合词把已有动作改成新指标
- `C02-c` 包打天下的英语行话（同专题补充）
- `C03-b` 商务抽象名词隔着事实
- `C04-c` 不利或未显著结果被润色成一刀切
- `C04-d` 营销句用最高级代替规格（同专题补充）
- `C05-b` 地区用语被当成不自然
- `C06-c` 英文修饰密度与中文硬译
- `C07-e` 收敛形容词不改量级（同专题补充）
- `C08-b` 对话方言不是词汇缺陷
- `C09-b` 产品名、按钮和译文各有职责

### D · 防御与过度解释

- `D01-s` 留下已被解决的草稿反驳
- `D01-t` 每章结尾都向同一个假反方让步
- `D03-g` 观测测不准和情形没发生是两回事
- `D05-d` 把已执行要求再解释成道德教育
- `D06-b` 章节导航和指挥台词层次混乱
- `D07-b` 虚构提问把前文含义问一遍
- `D08-f` 看似重复的两个时间限定
- `D09-b` 分词尾巴可能真说明了现场动作（同专题补充）
- `D10-d` 标题把转述写成已证实
- `D10-e` 受众确实需要的职业致意
- `D11-d` 把真实取舍强行圆成好消息
- `D13-d` 报价限制与客服致歉叠在一起
- `D14-d` 团队目标被改成确定承诺

### E · 说明书腔

- `E01-e` 讲解材料和事后报道用不同结构
- `E02-c` 工单字段有真实对象（同专题补充）
- `E03-c` 强制、建议和许可不可互换
- `E04-c` 文档代码样例不是语感素材
- `E05-c` 开发版已修复，公开版仍受影响

### F · 比喻与叙事

- `F01-f` 文学比喻本身给出人物所见
- `F02-b` 两套比喻抢一个原因（同专题补充）
- `F03-b` 稿件给叙事强行安上主题
- `F04-b` 从动作猜出一个作者没写的动机

### G · 标点与版面

- `G01-c` 分号帮助读者保住同组条件
- `G03-c` 必要的范围线与可删的插话（同专题补充）
- `G05-b` 广而空的标题冒号（同专题补充）
- `G07-b` 限制性逗号改变人员范围
- `G08-c` 粗体不是天然套话

## 检索记录

| 检索式 | GitHub 返回的匹配总数 |
|---|---:|
| `"anti-ai-slop" in:name,description,readme stars:>15` | 124 |
| `"humanizer" "SKILL.md" in:readme stars:>25` | 424 |
| `"去AI味" in:name,description,readme stars:>15` | 285 |
| `"去AI腔" in:name,description,readme stars:>5` | 46 |
| `"AI writing" "writing patterns" in:readme stars:>15` | 156 |
| `"academic" "humanizer" in:name,description,readme stars:>15` | 357 |
| `humanizer in:name stars:>35` | 61 |
| `slop in:name "writing" in:readme stars:>8` | 1134 |

后续更新优先补现有规则缺的体裁、成组反例和中英混排；相同结构换几个词不另编号。先定位可编辑缺陷，写出最小够用的改法，另给一个不能照抄此改法的边界例，最后核对编号、文字保真和案例来源。

## 本轮验证

Codex CLI 0.167.0-alpha.3.2，配置 `gpt-6.1-sol`、`medium`、只读，分别显式指定 0.3.15 和 0.3.16。两版各完成一批六道自制题，输入相同，不给预期答案。用原稿复核两份答卷；前五道改稿题逐字相同，第六道仅在建议拆项和流程放置上不同。

| 用例 | 核对结果 |
|---|---|
| `LIB-01` 工作邮件 | 两版均保住“争取”“符合条件”“两个工作日”和另一项明天下午三点的确切承诺。 |
| `LIB-02` 学术表达 | 两版均保住预定阈值下未显著、同意才录制、区间含零及其推断关系。 |
| `LIB-03` 臺灣繁中 | 两版均保住本地区用语、期限、大小限制和逐字按钮。 |
| `LIB-04` 小说 | 两版均删旁白解释，保住方言、动作、顺序与所见。 |
| `LIB-05` 只改标点 | 两版均原样返回，没有改变允许走侧门的人员范围。 |
| `LIB-06` 逐段只审 | 两版都按专题提意见并分别列三段、三专题的核查。都保住活动顺序、观察事实和独立推断限制。 |

31 项本地组件测试通过；便携版、案号、来源索引和安装包均做一致性检查。这一轮只证明六道回归题没有出现退步；56 条新增示例未逐条运行模型，也没有测其他宿主或证明普遍优于上一版。
