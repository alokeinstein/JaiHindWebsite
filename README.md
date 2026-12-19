# Jai Hind Autotech local preview

Use Node 24. The editable application is in frontend and backend. Keep the private JAIHIND_DB.sql export in the root and the public media mirror in local-media. Neither belongs in Git. Never push the original Hostinger history.

For a fresh checkout, run in PowerShell from the repository root.

```powershell
npm.cmd ci --prefix backend --ignore-scripts --no-audit --no-fund
New-Item -ItemType Directory -Force local-ui
Copy-Item frontend/package*.json local-ui
npm.cmd ci --prefix local-ui --ignore-scripts --no-audit --no-fund
node build-local.mjs
node local.mjs
```

Visit http://127.0.0.1:5173/ and rebuild after frontend edits. Restart after server edits. By default a fresh clone uses a read-only SQLite snapshot of public content. The preview blocks external connections, admin access, uploads, email, analytics writes and webhooks. Run only the local launcher for this preview. The original application entry points expect external services.

With permission to contact ImageKit, node download-local.mjs --download retrieves missing public media. The site works offline with an existing mirror.

## Local services on development

On the configured Windows workstation, run node local.mjs to use the local MySQL database and Redis-compatible Microsoft Garnet cache. Run node local.mjs --snapshot to force SQLite and the cache stub. Stop an existing preview before switching modes.

The local launcher detects .local/preview.json (db and redis password fields) and starts missing portable services on 127.0.0.1 only. The configured ports are 13306 for MySQL and 16379 for Garnet. The preview user has SELECT access to jaihind_preview. The data directory, service binaries, cache configuration, passwords and private export are machine-specific and excluded from Git. The service processes remain available after the web server exits.

The public snapshot contains sanitized media paths. Do not point the launcher at the original hosting environment or load its .env files.
