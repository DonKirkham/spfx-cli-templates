#!/bin/bash
# Runs build-test.js in a "lane": with a home folder of its own, so that the npm cache and the pnpm
# store belong to this lane only, start empty, and no user-level .npmrc is read.
#
# Usage: FIX_WORK=<scratch folder> .claude/tools/lane.sh <lane-name> <npm|pnpm> <workDir> <templatesDir> [build-test options] [template...]
#   FIX_WORK   a folder outside the repo; the lane's home goes to $FIX_WORK/homes/<lane-name>
#   SPFX_BIN   the CLI's bin/spfx (default: that of the globally installed @microsoft/spfx-cli)
# Use a new lane name for every full run of a version: its caches must not hold the packages yet.
# Output goes to stdout: redirect it to a file, and look for the line "exit=".
set -u
: "${FIX_WORK:?set FIX_WORK to a scratch folder outside the repo}"
if [ $# -lt 4 ]; then sed -n '2,9p' "$0"; exit 2; fi
TOOLS=$(cd "$(dirname "$0")" && pwd)
SPFX=${SPFX_BIN:-$(npm root -g 2>/dev/null)/@microsoft/spfx-cli/bin/spfx}
[ -f "$SPFX" ] || { echo "No spfx CLI at $SPFX: install @microsoft/spfx-cli globally, or set SPFX_BIN" >&2; exit 2; }
REAL_HOME=$HOME
LANE=$1; PM=$2; WORK=$3; TPL=$4; shift 4
export HOME=$FIX_WORK/homes/$LANE
mkdir -p "$HOME"
# Settings that reach a package manager through the environment would be tested instead of its defaults.
for v in $(env | grep -i -E '^(npm|pnpm)_config_' | cut -d= -f1); do unset "$v"; done
unset PNPM_HOME XDG_CACHE_HOME XDG_DATA_HOME XDG_CONFIG_HOME
export FNM_DIR=${FNM_DIR:-$REAL_HOME/.local/share/fnm}
# The local server needs the trusted development certificate, which is kept in the home folder:
# .rushstack for SPFx 1.13 and later, .gcb-serve-data before that. Without it "serve" fails.
for d in .rushstack .gcb-serve-data; do
  mkdir -p "$HOME/$d"
  cp --update=none "$REAL_HOME/$d"/* "$HOME/$d/" 2>/dev/null
done
OPTS=(); NAMES=()
for a in "$@"; do if [[ $a == --* ]]; then OPTS+=("$a"); else NAMES+=("$a"); fi; done
echo "start $(date '+%F %T') lane=$LANE"
node "$TOOLS/build-test.js" "${OPTS[@]}" "$PM" "$WORK" "$TPL" "$SPFX" "${NAMES[@]}"
echo "exit=$? end $(date '+%F %T')"
