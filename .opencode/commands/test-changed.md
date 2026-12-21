---
description: Inspect changed files and run only the relevant repository checks
agent: verifier
subtask: true
---

Using the `verify-full-stack` skill: classify the diff (`git status --short`, `git diff --stat`), then run the smallest sufficient checks for the changed surface. Report each command and result, plus anything that could not run.

Focus hint, if any: $ARGUMENTS
