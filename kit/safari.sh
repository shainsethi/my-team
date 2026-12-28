#!/bin/sh
# Runs an app's tests in Safari's engine on this PC, before GitHub does. Build the app first ("npm run e2e" does).
#   sh ~/.my-team/kit/safari.sh ~/path/to/app [test names]
# Safari's engine needs Ubuntu, so it runs in Playwright's own box, without internet and without changing the app.
set -e
app=$(cd "$1" && pwd)
shift
version=$(node -p "require('$app/node_modules/@playwright/test/package.json').version")
exec podman run --rm --network none --userns keep-id --security-opt label=disable --ipc=host \
  -e CI=1 -e HOME=/tmp -v "$app:/app:ro" -w /app "mcr.microsoft.com/playwright:v$version-noble" \
  npx playwright test --project="iPhone Safari" --workers=3 --reporter=list --output=/tmp/results "$@"
