#!/usr/bin/env bash
# First publication only; uses GitHub CLI authentication on your own computer.
set -euo pipefail
cd "$(dirname "$0")"
repo='sagar-13/rebuild'
target="https://github.com/$repo.git"
command -v gh >/dev/null || { echo 'Install GitHub CLI first.'; exit 1; }
command -v git >/dev/null || { echo 'Install Git first.'; exit 1; }
login="$(gh api user --jq .login)"
[[ "$login" == 'sagar-13' ]] || { echo "Expected sagar-13; authenticated as $login. Aborting."; exit 1; }
if gh repo view "$repo" >/dev/null 2>&1; then
  echo "$repo already exists. Refusing to overwrite it. Contact your assistant for an update workflow."
  exit 1
fi
if [[ -e .git ]]; then echo 'Existing local Git repository detected; aborting to avoid modifying unrelated history.'; exit 1; fi
[[ -f dist/index.html && -d public/exercises ]] || { echo 'Missing prebuilt app or illustrations. Extract the complete deployment ZIP.'; exit 1; }
echo "This creates the PUBLIC repository $repo and publishes the Rebuild app."
echo 'Only the project source and built application are uploaded, not browser workout records.'
read -r -p 'Type PUBLISH to continue: ' confirm
[[ "$confirm" == PUBLISH ]] || { echo 'Cancelled.'; exit 0; }
# GitHub CLI configures a local git credential helper without exporting the token.
gh auth setup-git
git init -b main
git add .gitignore EXERCISE-IMAGE-LICENSE.md README.md TEST-RESULTS.md index.html launch.command launch.py publish.command package.json package-lock.json public src tests tsconfig.json vite.config.ts
git -c user.name='Sagar Suri' -c user.email='sagar-13@users.noreply.github.com' commit -m 'Initial Rebuild v0.3 app'
gh repo create "$repo" --public --description 'Local-first workout tracker and exercise library' --source=. --remote=origin --push
# Publish a clean, independently versioned branch; no npm or workflow scope needed.
stage="$(mktemp -d)"
trap 'rm -rf "$stage"' EXIT
cp -R dist/. "$stage/"
mkdir -p "$stage/exercises"
cp -R public/exercises/. "$stage/exercises/"
touch "$stage/.nojekyll"
git -C "$stage" init -b gh-pages
git -C "$stage" add .
git -C "$stage" -c user.name='Sagar Suri' -c user.email='sagar-13@users.noreply.github.com' commit -m 'Deploy Rebuild v0.3'
git -C "$stage" remote add origin "$target"
git -C "$stage" push -u origin gh-pages
gh api --method POST "repos/$repo/pages" -f build_type=legacy -f 'source[branch]=gh-pages' -f 'source[path]=/' --jq .html_url
echo 'Pages has been requested. GitHub normally takes a few minutes to deploy.'
echo 'Expected URL: https://sagar-13.github.io/rebuild/'
echo 'Check: https://github.com/sagar-13/rebuild/settings/pages'
