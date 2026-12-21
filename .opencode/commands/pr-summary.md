---
description: Summarize the current branch or working diff for a commit or pull request
agent: reviewer
subtask: true
---

Inspect `git status --short`, `git diff --stat`, the relevant full diff, and recent commits. Produce a concise summary: what changed (grouped), user-visible/API behavior changes, evidence or editorial risks, verification performed with exact commands/outcomes, and checks not run with reasons.

Branch context, if provided: $ARGUMENTS

Do not edit files, commit, or push.
