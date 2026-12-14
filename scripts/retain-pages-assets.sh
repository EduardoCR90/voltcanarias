#!/usr/bin/env bash
set -euo pipefail

scratch="$(mktemp -d)"
trap 'git worktree remove --force "$scratch/source" 2>/dev/null || true; rm -rf "$scratch"' EXIT

rebuild_assets() {
  local revision="$1"
  if [ "$revision" = "$(git rev-parse HEAD)" ]; then return; fi
  git worktree add --quiet --detach "$scratch/source" "$revision"
  (
    cd "$scratch/source"
    npm ci --no-audit --no-fund
    npm run build:pages
  )
  node scripts/carry-pages-assets.mjs "$scratch/source/dist-pages/_astro" dist-pages/_astro
  git worktree remove --force "$scratch/source"
}

# Keep the actual deployed bytes when the previous artifact is still available.
latest="$(gh run list --workflow pages.yml --branch main --status success --limit 1 --json databaseId,headSha --jq '.[0] // empty | [.databaseId, .headSha] | @tsv')"
if [ -n "$latest" ]; then
  read -r run revision <<< "$latest"
  if gh run download "$run" -n github-pages -D "$scratch/previous" 2>/dev/null; then
    tar -xf "$scratch/previous/artifact.tar" -C "$scratch/previous" --wildcards './_astro/*'
    node scripts/carry-pages-assets.mjs "$scratch/previous/_astro" dist-pages/_astro
  else
    echo "Artefacto anterior inaccesible. Se reconstruyen los recursos de $revision."
    rebuild_assets "$revision"
  fi
fi

# Bootstrap compatibility with the actual asset set referenced in the incident.
if [ ! -f dist-pages/_astro/Base.DLEfKe94.css ] ||
   [ ! -f dist-pages/_astro/ClientRouter.astro_astro_type_script_index_0_lang.Da4Wi1_8.js ] ||
   [ ! -f dist-pages/_astro/page.DiFW0mkT.js ] || [ ! -f dist-pages/_astro/index.BWS9REbW.js ]; then
  rebuild_assets "$(git rev-parse 'e8eeee3^{commit}')"
fi
for asset in Base.DLEfKe94.css ClientRouter.astro_astro_type_script_index_0_lang.Da4Wi1_8.js page.DiFW0mkT.js index.BWS9REbW.js; do
  test -s "dist-pages/_astro/$asset"
done
