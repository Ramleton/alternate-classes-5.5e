# Terminal Command Rules

## Shell & Path Conventions (Git Bash on Windows)

- **Use forward slashes (`/`) only:** Always write file and folder paths using forward slashes (`/`) in commands and tool arguments. Never use unescaped backslashes (`\`) as path separators, as Bash treats `\` as an escape character.
- **Prefer built-in file tools over shell directory listings:** Use Cline's built-in file listing/search tools to inspect folders and files rather than running `ls` or `dir` in the shell.

## Commands Requiring Explicit User Approval

Always pause and ask before running any command that modifies dependencies, changes Git history, writes/deletes files outside normal build/test checks, or alters workspace state, including:

- `pnpm install`, `pnpm add`, `pnpm update`
- `git commit`, `git pull`, `git push`, `git reset`, `git checkout`, `git clean`
- `rm`, `del`, `Remove-Item`
