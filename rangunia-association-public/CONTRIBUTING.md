# Contributing

Start with [the local demo](README.md#try-it-locally). Use Node.js 24 and install dependencies with `npm ci --include=dev`.

1. Create a focused branch and describe the problem your change solves.
2. Keep client and server form rules in sync through `lib/`. For new institutions include the source and update the list checks.
3. For layout changes check narrow and wide screens, keyboard navigation and the empty state. For directory changes verify both public and hidden contact fields.
4. Add or update tests and run `npm test`. Include the relevant results in the pull request.
5. Review staged files with `git diff --cached --stat` and `git diff --cached`. Use only fictional test data.

If the change involves a security or privacy concern, follow [SECURITY.md](SECURITY.md) before opening an issue.
