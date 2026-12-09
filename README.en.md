# Inkmoss AI Reducer

[简体中文](README.md) | **English**

[![Version](https://img.shields.io/badge/version-0.3.27-165c46)](https://github.com/JunZhaoNathan/inkmoss-ai-reducer/releases/latest)
[![Validate skill](https://github.com/JunZhaoNathan/inkmoss-ai-reducer/actions/workflows/validate.yml/badge.svg)](https://github.com/JunZhaoNathan/inkmoss-ai-reducer/actions/workflows/validate.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Agent Skills](https://img.shields.io/badge/Agent%20Skills-compatible-222222)](https://agentskills.io/)
[![Inkmoss Official](https://img.shields.io/badge/Inkmoss-official%20skill-165c46)](https://www.vellumloop.com/skills/inkmoss-ai-reducer/)

Inkmoss AI Reducer is a bilingual Chinese-English Agent Skill for editing AI-like prose without flattening the author's meaning. It checks manual-style exposition first, then defensive padding, false contrasts, over-explanation, rigid list structures, translationese, and related patterns.

It is a language editor, not an AI detector. It does not recalculate data, reassess methods, fact-check claims, or rewrite evidence boundaries. Quotations, formulas, code, commands, citations, numbers, attribution, conditions, uncertainty, and the author's position remain protected.

> This is the official AI Reducer for Inkmoss, the academic research workbench from [Vellumloop](https://www.vellumloop.com). It is available now as a standalone Agent Skill and will be built into Inkmoss 3.1.2. Inkmoss 3.1.1 does not include this version. See the [Skills Hub page](https://www.vellumloop.com/skills/inkmoss-ai-reducer/) for packaged downloads and host-specific instructions.

## Why this skill

Many humanizers focus on banned words or sentence variation. Inkmoss AI Reducer works at paragraph and document level:

- distinguishes argumentative prose from real procedures before removing checklist-like language;
- removes defensive padding without deleting necessary qualifications;
- separates false `not X but Y` framing from real correction and trade-offs;
- catches repeated explanations, self-announcing transitions, uniform small paragraphs, and mechanical conclusions;
- reviews Chinese, English, and mixed-language documents in their original language;
- can audit only, rewrite directly, audit then rewrite, or present numbered proposals for selection;
- supports ordered chapter-by-chapter and paragraph-by-paragraph audits without turning the reader-facing report into a giant matrix.

The package includes 11 review topics, a maintained casebook, a portable single-file build, and deterministic checks for coverage and meaning-sensitive edits.

## Install

For agents supported by the Skills CLI:

```bash
npx skills add JunZhaoNathan/inkmoss-ai-reducer --global --agent '*'
```

Or copy the complete repository into the skill directory used by your agent:

| Host | Project-level directory |
|---|---|
| Codex | `.agents/skills/inkmoss-ai-reducer/` |
| Claude Code | `.claude/skills/inkmoss-ai-reducer/` |
| GitHub Copilot / VS Code | `.github/skills/inkmoss-ai-reducer/` |
| Cursor | `.cursor/skills/inkmoss-ai-reducer/` |
| Gemini CLI | `.gemini/skills/inkmoss-ai-reducer/` |
| OpenCode | `.opencode/skills/inkmoss-ai-reducer/` |
| Windsurf | `.windsurf/skills/inkmoss-ai-reducer/` |
| Cline | `.cline/skills/inkmoss-ai-reducer/` |

For a chat interface without native Agent Skills support, upload or paste [`SKILL.standalone.md`](SKILL.standalone.md), then provide the text and ask the model to audit or revise it under those instructions. This fallback does not prove native installation or grant file-writing permission.

## Use

Audit only:

```text
Use Inkmoss AI Reducer to audit this paper for manual-style prose,
defensive padding, false contrasts, and over-explanation. Do not rewrite it.
```

Rewrite:

```text
Use Inkmoss AI Reducer to make this passage read naturally. Preserve all
numbers, attribution, conditions, uncertainty, citations, and its language.
```

Full-document audit:

```text
Review the complete manuscript chapter by chapter and paragraph by paragraph.
Report findings by topic, but keep the main report concise.
```

## Package layout

- [`SKILL.md`](SKILL.md): installed entry point
- [`SKILL.standalone.md`](SKILL.standalone.md): portable single-file edition
- [`references/topics.md`](references/topics.md): 11-topic index
- [`references/casebook.md`](references/casebook.md): complete rule and example index
- [`evals/`](evals/): synthetic regression cases and recorded results
- [`scripts/`](scripts/): portable build, coverage, and output validation tools

## Validation

```bash
node --test scripts/validate-output.test.mjs
node scripts/build-standalone.mjs --check
```

The current release passes 55 local validation tests. These checks protect package integrity, review coverage, selected proposals, and defined content boundaries; they do not prove that every model or host will behave identically.

## Ethics and scope

This project improves writing for human readers. It does not claim to identify who wrote a document or to bypass AI detectors. Use it in line with the disclosure, authorship, and academic-integrity rules that apply to your work.

## License

[MIT](LICENSE)
