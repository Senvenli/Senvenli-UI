#!/bin/sh
# The visual lab: every docs example, light and dark, compared with site/lab/baselines.
#   sh scripts/visual-lab.sh            check against the baselines
#   sh scripts/visual-lab.sh --update   write new baselines (review the PNG diff before committing)
#   LAB_ONLY=button,table sh scripts/visual-lab.sh   only examples whose id starts with one of these
# Builds the lab page on this machine, then runs Playwright in its pinned Linux image (amd64, like CI), so
# baselines made here match the CI check. Needs Docker.
set -eu
cd "$(dirname "$0")/.."
VERSION=$(node -p 'require("./node_modules/@playwright/test/package.json").version')
pnpm --filter site exec vite build -c lab/vite.config.ts --logLevel warn
UPDATE=""
[ "${1:-}" = "--update" ] && UPDATE="--update-snapshots=all"
exec docker run --rm --platform linux/amd64 --ipc=host \
  -v "$PWD":/work -w /work/site/lab -e CI=1 -e LAB_ONLY="${LAB_ONLY:-}" \
  "mcr.microsoft.com/playwright:v$VERSION-noble" \
  node /work/node_modules/@playwright/test/cli.js test -c playwright.config.ts $UPDATE
