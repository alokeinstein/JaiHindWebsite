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

Visit http://127.0.0.1:5173/ and rebuild after frontend edits. Restart after server edits. The preview uses a read-only SQLite snapshot of public content. It blocks outbound connections, admin access, uploads, email, analytics writes and webhooks. Run only the local launcher for this preview. The original application entry points expect external services.

With permission to contact ImageKit, node download-local.mjs --download retrieves missing public media. The site works offline with an existing mirror.
