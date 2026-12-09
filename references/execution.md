## 执行契约：技能与可选适配组件

本技能可以独立审稿。以下 Node.js 校验器供未来宿主适配使用，只检查写入**之前**的候选数据，不加载模型、不选择技能、不编辑文件。`pass` 只表示受检查的机械条件通过；`review` 表示尚待复核；`blocked` 表示不允许据此应用候选。每次返回 `validationScope: candidate-preflight` 和 `activationAssurance: caller-asserted`，不能把本地测试说成第三方宿主调用证明。

### 信任边界与实际加载

`response` 是模型输出，其他字段须由可信宿主从实际请求、加载和授权记录提供。JSON 文件本身不可信；能修改整包输入的人能伪造所有字段。该函数不是认证服务或安全沙箱，CLI 只用于开发和回归。正式宿主必须隔离模型候选与私有状态，不能让模型填写 `expected`、`activation`、选项快照、授权或人工复核。

| 形态 | 实际要求 | 当前可证明范围 |
|---|---|---|
| 安装版，外部参考 | 实际读取入口和相关参考内容，由宿主保存加载日志 | 本地函数仅核对传入记录的一致性，未认证来源。 |
| 便携版，内嵌参考 | 实际取得相关附录内容，不能只看到标题 | 构建器证明文件由源文件生成；不证明模型读懂或执行了附录。 |
| 普通聊天上传 | 正文和规则可读才按可见范围使用 | 未验证的提示输入，不产生宿主级回执。 |

未来加载日志应绑定 invocation/request ID、入口和参考文件摘要、读取案例、原文版本和分发形态。哈希识别内容变化，不能认证读取者或证明模型理解。签名、隔离存储或受信 IPC 应由实际宿主实现，本包未实现它们。不能把新增 `source: host-adapter` 字段当成可信证明。

### 可信输入与候选

宿主提供 `expected`：mode（A–D）、strength（light/standard/deep）、稳定 scope、coverage（full/partial）。可选 perParagraph、semanticRisk、ruleIds、requiredRefs。未判定语义风险时按有风险处理。D 选择还需 selectedIds、documentId、sourceRevision、proposalRecordId，由真实选择事件获取。

模式代码沿用适配器接口：A＝只审，B＝直接改，C＝审后改，D＝逐项选。入口中的中文名称决定任务意图；字母只用于传入接口，不是例库分类。`ruleIds` 只接受完整例库中的活动规则号、案例号和末节列出的旧别名；旧别名先映射到活动规则，再判断参考门槛。`requiredRefs` 与 `activation.refs` 使用 `contract.json` 中的参考 ID。未知编号或参考 ID 均阻断。语义风险为真或未判定时，加载与复核阶段都按有风险处理，要求相关例库。

`activation` 含 skill、version、mode、strength、scope、coverage、refs，只有实际拿到入口与正文才置 entryLoaded、bodyRead。模型自报不算。当前代码检查记录一致性，没有认证文件摘要或请求来源。跨轮须由宿主恢复原约定、重新核对当前稿，不能把旧记录套进新请求。

`response` 含 mode、coverage、展示顺序 sections（conclusion/findings/draft/application/note）及相应内容。draft 是纯改稿，提案 proposals 每条含 id、location、excerpt、diagnosis、suggestion、preserve。局部降级要 limited=true 与 note；不得宣称全量完成。字段校验不能保证 UI 真展示了这些内容。

### 全稿审查的逐段校验

运行流程见[全稿审查：逐段检查，逐条试用](full-review.md)。宿主若要求校验，设置 `expected.fullAudit: true`（A、C 或尚未选择提案的 D），并在读取前提供 `expected.fullAuditPlan: { requestId, revision, units }`。从真实文档生成有序单元，一段一条，不可只给一章一个编号。单元为 `{ id, surfaces, topics }`，例如段号 `C02.P03`、材料 `body` 或 `layout`。默认每个单元都包含 contract.json 的全部专题 ID；限题时由宿主设置 `expected.auditTopicIds`。记录中的 `casebook` 是已读相关规则的逻辑编号；读对应分册即可，不要求整库注入。还需 full-review、topics；涉及上下文复核时可指定 evidence-review。结构校验不判断提案是否越过文字编辑范围。

宿主从实际过程形成 `reviewTrace: { requestId, revision, events }`；不能从候选报告倒填成可信记录。事件须按下列顺序提交：

1. `{ stage: 'plan' }`。
2. 逐段交 `{ stage: 'read', unit, surfaces }`，其中每种材料记 `{ state: 'read', evidence }` 或 `{ state: 'unread', reason }`。紧接着交同段 `{ stage: 'inspect', unit, topics }`，每专题记 `found`（含 `anchor`）、`clear`、`na` 或 `unchecked`（后两者含 `reason`），均使用 `{ state, ... }`。
3. 最后交 `{ stage: 'verify', items }`。每条拟公开的提案恰好对应一项 `{ id, state, evidence }`：`confirmed`、`optional` 或 `pending`（带 `reason`）。证据数组的每项为 `{ unit, surface, anchor }`，指向已读取的原文材料；至少一个证据段须有 `found` 专题，其他已读段可作上下文。多处支撑的意见要记录各处。零意见时 items 是空数组，复核事件依然必需。该核对只排除“全部标清却给提案”的记录矛盾，不证明提案与专题的语义归类正确。

漏段、乱序、漏专题、读取记录缺失、版本不符或无证据的意见均不能通过。若材料或专题确有缺项，候选须报告 `coverage: 'partial'`、`limited: true` 与文字说明，并在 `response.auditGaps` 列出每项 `[段号, 'surface' 或 'topic', 项目 ID]`；只审已读部分，不能随附全稿改稿或写回。完整流程产生的是前置条件通过，并不认证记录来源、证明模型理解或证明语义正确。普通聊天可采用同样的逐段工作法，不声称获得宿主记录。

对于 Markdown 报告，`scripts/run-checked-review.mjs` 从原文固定段号。编号稿每段以唯一的 `P01` 等起行，正文须与段号同一行，后续正文可续行。调用者须先确认编号包含全部目标段。获准专题来自命令行第四参数，省略时为全部 11 项；脚本不解析自然语言请求，限题调用须由调用者按请求显式传入专题简称，例如 `标`。记录仍沿用旧表列序，审读和主报告采用入口的专题顺序。它要求每段一行，例如 `P01 | 句:有 M01 | 标:缺 无原页 | 其余:清`；只有其余获准专题都实际查过且无问题才填「其余:清」。有、免、缺各具名并附短引或理由。程序展开后校验段序、完整性和状态；旧宽表仍可作为兼容输入。也可独立运行 `node scripts/check-coverage.mjs 段号清单 记录路径`。退出码 0 表示结构完整，1 表示明示缺项，2 表示结构不合格。调用器只复核一次；仍不合格留候选，不产生已校验报告。通过时意见与单栏核查记录分开交付。

### D 模式：绑定用户看到的具体提案

宿主展示时保存不可变 `proposalRecord`：recordId、documentId、sourceRevision、sourceDigest（全文 SHA-256）、reportShown、userSelectedIds、proposals。每条提案记录 id、start、end、before、replacement、preserve 和 proposalDigest，用 scripts/snapshots.mjs 的固定序列生成摘要。偏移为从零开始、左闭右开的 JavaScript UTF-16 索引。精确定位同时依赖 `(documentId, revision, start, end, before)`；重复字面不按首次匹配或全局替换处理。选中项有任何一条过期时，整批阻断；报告失效项及仍匹配项，不能静默跳过后提交其他项。

后续 selection 携带 id、位置、before、replacement、proposalDigest。校验器核对记录与原稿、真实选择、展示状态、摘要和替换全文，再重建候选。改编号不够，改替换文本或保留项也会被发现。提案摘要与全文／原片段摘要是不同对象，不能要求它们彼此相等。若调用者连私有记录一起改掉重算哈希，库无法侦破；这属于宿主信任边界。

### 字面、结构与语义分级

| 等级 | 当前实现 |
|---|---|
| 字面 | checks.mustPreserve 保留原有字面出现次数；checks.exact 要求逐字相同。原稿没有锚点报夹具错误；mustChange 风格串还存在只给待复核。 |
| 结构 | 仅授权范围外前后缀完全不变和 D 的精确选项重建。没有通用段落、公式或命题绑定解析器。 |
| 语义 | 不自动证明否定、条件、情态、归因和因果保真，需人工复读相同版本。 |

semanticRisk 为真或未判定，且改稿发生变化，没有有效人工记录时，会话候选返回 review，写回候选返回 blocked。`semanticReview` 含 kind=human、reviewer、evidence、sourceDigest、draftDigest。记录由宿主在确实评审后生成；候选改动后旧记录失效。模型自评不算；库也无法在不可信输入里证明真人身份。

“可能”移到另一命题，即使字面检查通过也不能据此写回。独立 skill 仍可交可审阅的改稿；这是可选组件的写回门槛，不要求每次普通聊天润色都征求批准。

### 写回前后分开

`write` 由宿主提供：approved 包含 explicit=true、documentId、revision、start、end，current 提供实际文稿、版本和未保存／过期状态。C、D 均要求 reportShown=true；D 的提案记录还须匹配写入文稿和版本。

预检查写回时，候选 `application` 必须是 `{status: "not-applied", documentId: "同一目标", reason: "preflight"}`，且 sections 包含 application。缺项、目标不符、声称 applied 或 unknown 都阻断；此时还没有尝试写入。未请求写回不能带该对象。

检查后由宿主原子比较版本再写入，不能先检查再无条件覆盖。操作后宿主另报 applied、not-applied 或 unknown；请求已发出却没结果时是 unknown。本前置函数不验证事后结果，没有实现实际 CAS／写入事务。候选生成失败最多在原授权内重新生成一次，总计两份候选；计数、版本重新绑定和停止逻辑由宿主控制器负责，本函数不编排重试。第二次失败则交说明、保留原句或确定的局部建议。写入后 unknown／可能部分写入必须先核对实际状态，不能走候选重生成循环或盲目重发。

### 自动检查的剩余边界

当前字段不包含能完整执行“只改标点”的专门语法检查器，也不自动验证轻量句段结构、体裁声音和部分读取报告的语义范围。这些约束写在入口、例库和回归判据中，由模型执行、人工检查或宿主另行实现；`pass` 不覆盖这些尚未实现的检查。不得把新用例的存在写成自动保证。

### 用法和编号

```sh
node scripts/validate-output.mjs evals/example-candidate.json
node scripts/build-standalone.mjs --check
node --test scripts/validate-output.test.mjs
```

示例缺少人工复核，按设计返回 review（退出码 1）；pass 为 0，blocked 为 2。接口由适配器使用，不要求普通用户填写。

规则 `B01`、案例 `B01-a`、提案 `M01`、位置 `P01` 各自独立。旧别名保留：`A06` → `A05-b`，`B02` → `B01-e`，`D02` → `D01-d`，`D04` → `D01-e`，`G02` → `G01-b`，`G04` → `G03-b`。构建检查唯一、连续及引用，不为补齐数字重命名旧规则。
