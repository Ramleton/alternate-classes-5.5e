# Terminal Command Rules

## Approved Read-Only & Verification Commands (ACT Mode)

You are permitted to execute the following non-destructive commands automatically when in ACT mode (note: terminal execution is disabled in PLAN mode):

- `git status`
- `git diff` / `git diff --staged` (with or without file paths)
- `git log --oneline -n 20` (always pass `-n` and `--oneline` to avoid interactive pagers)
- `git branch -a`
- `dir` / `ls` / `Get-ChildItem`
- `node -v` / `pnpm -v` / `git --version`
- `npx tsc --noEmit` (type-checking only)
- `pnpm eslint .` (lint check only; do not pass `--fix` without asking)
- `pnpm vitest run` (single-run test suite; never run `vitest` in watch mode)

## Commands Requiring Explicit User Approval

Always pause and ask before running any command that installs dependencies, alters Git history, or deletes files, including:

- `pnpm install`, `pnpm add`, `pnpm update`
- `git commit`, `git push`, `git reset`, `git checkout`
- `rm`, `del`, `Remove-Item`
