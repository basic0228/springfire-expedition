# Springfire deployment

The `deploy/springfire-expedition` branch is dedicated to the new Springfire service. The game baseline is `0c4248393f106e3e9259dc29e8f15d5c2b69b5fc`; this deployment adds hosting configuration only.

Railway builds this branch with the root Dockerfile. Node 22.17.1 installs the locked dependencies and runs the existing type-check/production build. The final Caddy image contains only `dist/` under `/srv` and listens on port 8080. Missing/private paths return 404. Git history, source, tests, saves, credentials and local review files are excluded from the public image.

Pushes to this branch trigger the connected Springfire service. The existing main branch and the previous game service remain separate. Keep the repository private. No Actions workflow or API token is required.

Progress is local to each browser origin. Use the game's explicit progress export/import controls to transfer local progress to the public address. Deployment does not copy browser storage or certify human playability or IP/legal approval.
