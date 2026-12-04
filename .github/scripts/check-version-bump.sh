#!/usr/bin/env bash
# Fails when a package changed in this PR without getting a higher version than on the base branch,
# so merging into main always has something new to publish (see release.yml).
# Usage: check-version-bump.sh <base ref>, e.g. origin/main
set -euo pipefail
base=${1:?usage: check-version-bump.sh <base ref>}
status=0

version() { node -p 'JSON.parse(require("fs").readFileSync(0, "utf8")).version'; }

for manifest in packages/*/package.json; do
	dir=$(dirname "$manifest")
	# untouched by this PR: no bump needed
	if git diff --quiet "$base"...HEAD -- "$dir"; then continue; fi

	new=$(version < "$manifest")
	if ! old=$(git show "$base:$manifest" 2>/dev/null | version 2>/dev/null); then
		echo "$dir: new package ($new)"
		continue
	fi

	if [ "$new" != "$old" ] && [ "$(printf '%s\n' "$old" "$new" | sort -V | tail -n1)" = "$new" ]; then
		echo "$dir: $old -> $new"
	else
		echo "::error file=$manifest::$dir changed, but its version ($new) is not higher than on $base ($old). Run 'pnpm bump' (or 'pnpm changeset version' for existing changesets) and commit the result."
		status=1
	fi
done

exit $status
