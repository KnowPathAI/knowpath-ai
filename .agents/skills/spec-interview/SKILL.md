---
name: spec-interview
description: Use at the start of a task, before writing code, or when the person says "hỏi tôi", or asks to settle a spec. Interviews the person and writes the task spec to docs/specs/<module>/<jira-key>-<slug>.md. Always asks first whether they want the interview and at which depth.
---

# Spec interview

Build the task spec with the person who owns the task. The person decides; you ask, propose and write down.
Talk to the person in Vietnamese, in plain words, with a concrete example for each question.

## 1. Ask before asking

Use what the person already said in this session (Jira key, module, goal). If the Jira key or module is missing, ask one line.
Do not read Jira or guess from the branch name. Then ask whether they want to be interviewed and how:

1. 🙅 Không cần hỏi: they already have a spec; read it back, get their confirmation, then stop interviewing.
2. 🧭 Ngữ cảnh chung: goal, who uses it, where it fits, dependencies.
3. 💼 Business: user scenarios, business rules, edge cases, roles and permissions.
4. 🛠️ Kỹ thuật: design choices, interfaces, data, errors, tests.
5. 🔬 Chuyên sâu: 2, 3 and 4 in turn.

## 2. Read before you ask

Read `docs/specs/<module>/` (the module `README.md` and the other specs), then the related docs (`docs/hld.md`,
`docs/rules/`, and `docs/db/`, `docs/lld/` once they exist) and the code the task touches. Never ask the person something you can look up.
Always ask one question: "Còn chỗ nào ngoài repo (Discord, comment PR, Jira, Drive) đã bàn về việc này chưa? Dán link hoặc nội dung giúp mình."

## 3. Write the spec as you go

Create `docs/specs/<module>/<jira-key>-<slug>.md` from `docs/specs/template-task-spec.md` right away, and the module folder
with a `README.md` from `docs/specs/template-module.md` if it does not exist. Fill the sections as answers arrive. When an
answer replaces an older one, rewrite the text; do not keep a history inside the spec.

## 4. Ask in rounds

Each round has 3 to 6 numbered questions. Every question has a concrete example and your recommended answer, so the person can
just agree or correct. Questions that depend on an unanswered one wait for the next round. Small tasks get at most 3 rounds;
what is still unclear goes under "Câu hỏi còn mở" in the spec.

Show each question like this, with `---` between questions:

```
❓ **Q1** - **<short title>**: <the question, with a concrete example>

➡️ <your recommended answer>
```

Use 📌 for a decision that is now settled when you recap it, and ⚠️ for a point that must stop the work until the person decides.

Stop and ask, and record under "Câu hỏi còn mở", when roles or permissions are unclear, a new library would be needed,
business behavior is unclear, or important docs would be deleted. Those four must be answered before coding. A minor question
may stay open if the spec names who must answer it. A configurable default is not a decision.

## 5. Finish

Every completion criterion must read "Khi [tình huống] thì [kết quả], kiểm bằng [test / lệnh / bước thử tay]". If a criterion
cannot be checked, write "không kiểm chứng được" and why. Read the whole spec back to the person and get their confirmation.
Do not start coding before they agree. Do not commit or push anything.
