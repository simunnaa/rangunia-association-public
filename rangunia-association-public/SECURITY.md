# Security and privacy

## Reporting a concern

Please keep sensitive issues out of public discussions, commits and pull requests. Use GitHub's private vulnerability reporting option if enabled. Otherwise, use the [association contact form](https://rangunia-association.onrender.com/contact) to request a private follow-up. Share only a brief description and a way to reach you. Leave out passwords, connection strings, personal records and session cookies.

## Working with data

- Use `npm run demo` for a temporary local environment. Use fictional records for tests, examples and screenshots.
- Keep server secrets in a local `.env` or the hosting environment. Never place them in a browser bundle, a `VITE_` variable, a Blueprint value or a workflow log.
- Give each deployment its own database credentials. Limit access to its database and expected hosts.
- Keep member photos, applicant information, inbox messages and database exports out of Git. Review `git diff --cached` before committing.
- If a credential is exposed, revoke or rotate it promptly. Removing the current file alone leaves earlier commits intact.
- Configure HTTPS for production and review the proxy setting for the deployment. Check `/health/ready` after a release.
