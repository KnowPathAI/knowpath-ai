---
name: encode-invariant
description: Use only when the person explicitly asks to turn a written rule into an automatic check (for example "encode this rule", "make CI fail when ..."). Converts an accepted rule into a native test or script with a passing case and a failing case.
---

# Encode invariant

Turn a rule the team has already accepted into a small automatic check. A check enforces policy; it never creates it.
Read `references/encoding-invariants.md` first. Talk to the person in Vietnamese.

## 1. Authority gate

Find the accepted source (for example `docs/rules/coding-rules.md`, a module doc or an accepted decision) and quote the exact rule.
Restate scope, what is allowed, what is forbidden and the exceptions the same source allows. Stop before editing if there is no
accepted source or two different boundaries fit the words; ask for the smallest missing decision.
A habit in the code, an existing test or a default value is not authority.

## 2. Design the smallest guard

Reuse the check tools the repo already has (test target, lint rule, script run by CI or lefthook). Pick the lowest layer that sees
the whole accepted scope. Do not add a framework. The failure message must name the violating item, the broken rule, the source
document and a concrete fix.

## 3. Prove it both ways

- A conforming case passes.
- A deliberate violation fails with the intended message. Use a temporary fixture or test mutation, and never leave a violation
  in product files.

## 4. Report the enforcement levels separately

State what you verified for each: the local command and its result; whether lefthook runs it; whether CI runs it, and its observed
status only if you saw it; whether branch protection requires it (usually unverified). Source in the repo is not execution, and CI
configuration is not a required check. Do not install hooks, change CI or change branch protection unless the person asked.

Hand back: the rule and its source, the scope encoded, where the check lives, the message, the passing and failing results, the
enforcement levels, and any open gap.
