# Deployed snapshot: 2026-10-27

The game source and art are preserved at parent commit `8a9a315da9c008cd72f8b76933de80bb1bb828cf`. The preservation commit only adds this directory; it does not change the game or the live deployment.

- Public demo: https://iron-oath-demo-production.up.railway.app
- Reviewed build snapshot: `2026-10-23T06-37-16.220Z-203736`
- Reviewed static artifact-set SHA-256: `f7373a5ae469d8748000df36208752cdef9e3644664fb3a0a410be2b4578a4c7` (19 files, including dependency license notices)
- Railway deployment: `3491ca67-2626-4d87-831f-80530869698b`
- Project/environment/service: `761fd59d-9197-4cec-9216-205ed287c455` / `4c1830da-f39a-473e-a617-46a81c67294c` / `1f311b8d-dd0c-4fde-ba98-819417190f6b`

## Reproduce the static release

Use Node 22 (the reviewed build used 22.17.1) and the committed lockfile. From the repository root:

```sh
npm run test:release
node scripts/release.mjs validate --config-loader-runner
node scripts/audit-resources.mjs dist
```

The validator installs the locked dependencies, runs type/unit/build checks, and creates a local verified snapshot and manifest under `.release/runs/`. Review the actual results. A new build must receive its own manifest and hash checks.

Create a fresh staging directory outside the repository containing only:
- `public/`: the selected verified build contents (including `licenses/`).
- `Dockerfile` and `Caddyfile`: exact copies of the two files in this directory.

Build that staging directory as the Docker context. The official Caddy image serves `/srv` on port 8080; configure the service domain target port as 8080 and the healthcheck as `/`. The deployed service uses one replica, a 120-second healthcheck timeout, and ON_FAILURE restart with at most 3 retries. The image tag is retained exactly as deployed; it is not a pinned image digest.

The existing live deployment was uploaded from this isolated staging layout using the authenticated Railway CLI with explicit project/environment/service IDs. This branch does not register a workflow or connect GitHub autodeploys.

Keep `.git`, source code, `node_modules`, `.env*`, authentication state, local caches, review reports, and historical archives out of that staging directory. Historical commits remain in this private repository. File hashes verify integrity; human playtesting and IP/legal approval are separate.
