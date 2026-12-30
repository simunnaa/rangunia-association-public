# Development and deployment

## Persistent local setup

Use Node.js 24 and npm. Work in the directory containing `package.json`. Use a separate Atlas development database or a MongoDB 7+ replica set. An existing local `rs0` can host the app in its own database. A standalone MongoDB process cannot run the multi-document transactions used by the association.

Run these commands in the project root.

```sh
npm ci --include=dev
npm run setup
```

The first setup creates `.env` from `.env.example` if needed. Open it in your editor, configure MongoDB and enter the first owner details. For passwords containing a hash character, quote the whole value in the local file. Set `DB_NAME=rangunia_development` to keep local records separate. The sample URI uses a local replica set named `rs0`.

```sh
npm run setup
npm run dev
```

Open [the website](http://127.0.0.1:5050/) or [the admin dashboard](http://127.0.0.1:5050/admin). The local command builds the interface once and starts Express on loopback. Restart it after editing the source. If another project uses 5050, change `PORT` in `.env`.

### Managing the owner

- `npm run create-admin` creates the first owner from the environment if none exists. Startup also does this automatically.
- To change your own password or email, use **My account** and confirm with your current password. This ends existing sessions. Editing the startup variables alone leaves existing credentials unchanged.
- For recovery, a trusted database operator can set the owner variables in a private environment, confirm the target `DB_NAME` and run `npm run create-admin -- --reset-owner`. This replaces the owner login and ends its sessions. Keep this command out of the build and startup commands.
- **Administrators** is available to the owner. Added admins can access private applications and messages, edit content and manage site settings. They cannot manage other administrators or change the owner. Open an administrator record to disable access. Session cookies expire after 12 hours.

## Deploy with Render and MongoDB Atlas

1. Start a **new** service only if you intend to operate a separate installation. Publishing this repository requires no deployment or cloud credentials. Keep production and demo database users separate.
2. In Atlas, use a separate cluster or project for this demo and a separate database named `rangunia_demo`. Create a database user with read/write access to that database. Copy the **Drivers → Node.js** connection string. Substitute the database username and password, encoding special characters in those two components. Leave the Atlas query parameters intact. The app selects the database through `DB_NAME`.
3. In Render, choose **New → Blueprint** and connect the repository. The included [Blueprint](../render.yaml) defines a single Node web service on the free plan. Enter the four private values below when prompted. Review the plan before creating it. If the service name is already taken, change the name in `render.yaml` or use manual setup below.
4. Allow the web service’s outbound IP ranges in Atlas Network Access. Get these from the Render service’s **Connect → Outbound** panel. Allow your current IP separately if you also connect from your Mac. If the first start timed out while the rules were being added, redeploy after they are active.
5. Visit `/health/ready` at the Render address and check for `{"ok":true}`. Open `/admin` and sign in with the username or email and password you entered. The owner is created once on first startup. Visit **My account** to change the password. You can then remove the initial password from the service environment. Existing accounts persist through redeploys.
6. Under **Site settings**, add the association’s real contact details and check both registration switches. Add the current committee, officers and advisors. Test the member and alumni forms as a visitor before distributing the URL.

### Four private values for first launch

| Variable | What to enter |
| --- | --- |
| `MONGO_URI` | The complete connection string from Atlas. Keep this in the server environment. |
| `ADMIN_USERNAME` | A unique owner login, 3–40 characters. Begin with a letter or digit. Dots, underscores and hyphens are allowed. |
| `ADMIN_EMAIL` | The owner’s email address. Public contact email is configured separately. |
| `ADMIN_PASSWORD` | A unique password, at least 12 characters and at most 72 UTF-8 bytes. Use a password manager. |

### Manual web service settings

| Setting | Value |
| --- | --- |
| Runtime | Node.js 24 |
| Build command | `npm ci --include=dev && npm run build` |
| Start command | `npm start` |
| Health check | `/health/ready` |
| Environment | The four values above, `NODE_ENV=production` and `DB_NAME=rangunia_demo` |
| Port | Render supplies `PORT` automatically |

Use the HTTPS URL for production sign-in. This app uses secure cookies in production. The server holds media in MongoDB, so a persistent Render disk and a separate image host are unnecessary. Monitor database storage and keep backups that include the media collection. This configuration uses one web process with per-process rate limits.

## Verification

```sh
npm test
```

The test script builds the frontend, then uses a temporary MongoDB replica set, HTTP test agents and a React DOM test. It ignores your configured database. It downloads a MongoDB test binary on first run unless one is cached. Set `MONGOMS_SYSTEM_BINARY` to a compatible local mongod executable if needed. The tests cover form validation, authentication, role limits, photo visibility, approval, committee history, assignment privacy, messages, account changes, maintenance and the member submission flow. The included GitHub workflow runs the same checks.

### Hosting references

- [Render Blueprint reference](https://render.com/docs/blueprint-spec), [Render Node version settings](https://render.com/docs/node-version), [Render outbound addresses](https://render.com/docs/outbound-ip-addresses) and [Atlas IP access lists](https://www.mongodb.com/docs/atlas/security/ip-access-list/).

