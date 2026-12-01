# Task Decomposition Rules

- When a request spans multiple files, folders, or features, break it into small batches (1-3 files or one narrow subfolder per step) before reading large sets of code.
- When a request targets a single large file (roughly over 150-200 lines or unknown size), inspect its outline/structure or read a narrow initial line range first, then process the file in small line chunks or specific sections/functions rather than reading the whole file at once.
- In PLAN mode, propose the numbered batch or line-range plan and identify relevant `docs/` files to check first; do not dump large files or broad file sets at once.
- When executing a batch or chunk in ACT mode, process only that slice, write progress or documentation updates to disk before finishing, and pause rather than chaining into remaining slices unprompted.
