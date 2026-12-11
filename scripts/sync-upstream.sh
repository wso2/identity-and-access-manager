#!/usr/bin/env bash
# Copyright (c) 2026, Choreo Labs LLC. (https://choreolabs.com).
#
# Choreo Labs licenses this file to you under the Apache License,
# Version 2.0 (the "License"); you may not use this file except
# in compliance with the License.
# You may obtain a copy of the License at
#
# http://www.apache.org/licenses/LICENSE-2.0
#
# Unless required by applicable law or agreed to in writing,
# software distributed under the License is distributed on an
# "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
# KIND, either express or implied. See the License for the
# specific language governing permissions and limitations
# under the License.

# ---------------------------------------------------------------------------
# sync-upstream.sh - Propose the latest upstream ThunderID main as a pull
# request into this repository's main.
#
# This repository is upstream ThunderID (SOURCE_REPO / SOURCE_BRANCH) plus our
# own commits, under the Choreo Labs license header that scripts/relicense.py
# writes (see RELICENSE below). Nothing here writes to TARGET_BRANCH. Each run
# regenerates one branch, SYNC_BRANCH, as one commit on top of TARGET_BRANCH
# that applies whatever moved upstream, and opens (or updates) a pull request
# for a human to review and merge. In one-commit mode, the default here, that
# commit has one parent; in history mode it is a merge commit (HISTORY MODE
# below):
#
#     source   B2 ── B3 ── B4            (last synced: B2)
#     target   ... C1 ── C2
#     sync                  └── S        S = C2 + (B2 → B4), one parent: C2
#
# One-commit mode is what lets the sync run on the built-in GITHUB_TOKEN:
# GitHub refuses a push from that token when any commit in it changes
# .github/workflows/, and in this mode the only commit pushed is S, whose tree
# keeps KEEP_PATH (.github/workflows by default) exactly as on the target.
# Upstream's workflow changes are listed in the pull request and left out, for
# a person to port by hand.
#
# RELICENSE. Every upstream file carries the ThunderID Apache header; every
# file here carries the Choreo Labs header, written by scripts/relicense.py, a
# deterministic rewrite. Merged as they are, the two would conflict on the
# header of every file upstream touched. So before the merge, the rewrite is
# applied to both sides of the upstream change, the base and the source, for
# each path that differs between them: the three-way merge then sees the same
# header on all three sides and only upstream's real change in the diff. A
# file upstream adds arrives with the Choreo Labs header. The upstream commits
# themselves are untouched. In one-commit mode only the proposal's tree is
# rewritten; in history mode the rewritten source side is a commit of its own
# on top of the source tip (R above), the merge's second parent. Paths under
# KEEP_PATH are not rewritten: the proposal takes the target's copy of them.
#
# REBRAND. The docs site here is the Choreo Identity and Access Manager, not
# ThunderID: scripts/rebrand.py renames the product, its repository links and
# the links to pages this site does not host, in the docs pages. It runs with
# the relicense step, on both sides of the upstream change, for the same
# reason: a page upstream edits merges without conflicting on the name, and a
# page upstream adds arrives renamed. After the merge, a file the proposal
# changes that rebrand.py would still rewrite (a rule it lacks) is called out
# in the pull request. A person's commit on SYNC_BRANCH, which the sync leaves
# alone, is checked the same way on each run while it is held: a conflict
# resolved with upstream's side brings the name back, and the run says so in
# a comment on the pull request, once per head commit.
#
# RULES. What the docs rebrand replaced or removed, rather than renamed, is
# never taken from upstream: RULES lists those paths, each kept exactly as on
# TARGET_BRANCH like KEEP_PATH, so upstream can neither override our copy nor
# bring back a file we removed. A "keep" path's upstream changes are listed in
# the pull request to port by hand; an "ignore" path's are only noted. Read
# the file's header for the format.
#
# HISTORY MODE (MERGE_HISTORY=true). The sync commit is a merge commit instead:
# the same tree, but with the source tip as its second parent, so every
# upstream commit, with its author, date and message, becomes part of the
# target's history and `git log`, `git blame` and `git bisect` see them. Not
# the default here: see the token note below.
#
#     source   B2 ── B3 ── B4 ── R       (last synced: B2; R relicenses B4)
#     target   ... C1 ── C2
#     sync                  └── M        M = C2 + (B2 → B4), parents: C2, R
#
# R is one commit on top of the source tip that rewrites the header of every
# file the batch changed (RELICENSE below), so the proposal reads: the source
# commits as they are, then the header change, then the merge. R carries the
# trailer and is the script's own; the merge's second parent is R.
#
# The tree is built exactly as in the one-commit mode (three-way merge from the
# last synced source, KEEP_PATH kept, lockfile repaired, conflict markers kept),
# so the first history-mode run on a target that was synced by one-commit runs
# merges only what moved since the recorded source, not the years between the
# target's old merge base and now. Once the pull request is merged WITH A MERGE
# COMMIT, the source tip is an ancestor of the target and the recorded source
# and the merge base agree. A squash or rebase merge flattens that link: the
# next run still syncs correctly, from the recorded source, but that batch's
# upstream commits are not kept. The pull request says so.
#
# In history mode the push carries the upstream commits themselves, and any of
# them that changes .github/workflows/ is refused by the built-in GITHUB_TOKEN,
# whatever the proposal's tree keeps. So history mode needs a token allowed to
# push workflow changes: a fine-grained PAT with contents: write and
# workflows: write, or a GitHub App token. The script counts such commits
# before pushing. This repository runs one-commit mode on GITHUB_TOKEN instead
# (MERGE_HISTORY=false, KEEP_PATH=.github/workflows).
#
# THE BASE IS RECORDED IN THE TREE. In one-commit mode upstream commits never
# enter our history, so the commit writes the source SHA it brings in to
# SOURCE_FILE, and history mode does the same for one base to read. Once the pull
# request is merged, by any method, TARGET_BRANCH says which source it sits on,
# and the next run starts there. Before the first sync there is no file; the
# base is then where TARGET_BRANCH branched from the source, which is correct
# because this repository was forked from it.
#
# ASSUMPTION: the source branch only moves forward; it is never force-pushed.
# If the recorded base is no longer on it, the run stops.
#
# CHANGE SET AND TRACKING ISSUE. Every pull request merged in the synced range
# is listed, in the pull request and in a tracking issue in REMOTE's repository,
# with its link, title, author, the person who merged it, and when: those merged
# into the open-source UPSTREAM_REPO, and those merged into the source branch's
# own repository. Commits that came in without a pull request are listed too.
# Names are written plainly and @ and # are neutralised, so nobody is tagged
# and nothing links to this repository's own issues. Those labelled
# BREAKING_LABEL are marked in the list and called out in their own section of
# the pull request, so their breaking changes are reviewed before deploying.
#
# One tracking issue (label ISSUE_LABEL) can follow many sync pull requests.
# Each pull request, and each regeneration of it, is added as a comment built
# from one template: the pull request, the source, the change set compare link,
# database changes, breaking changes, conflicts, then the merged pull requests. A new sync pull
# request joins the open issue that also carries IN_PROGRESS_LABEL; with no such
# issue, it opens a new one. When a tracked pull request is merged or closed,
# the next run notes it on the issue once. Closing the issue is left to people.
#
# CONFLICTS. The merged tree is committed WITH the conflict markers, and the pull
# request is opened as a draft listing the files. Resolve them on SYNC_BRANCH
# and push. While the pull request is open, a run never overwrites a commit on
# SYNC_BRANCH that it did not make itself.
#
# LOCKFILE. pnpm-lock.yaml cannot be merged as text. A dependency upstream
# bumps is rewritten in every importer upstream has, and its old entries are
# removed, but an importer only TARGET_BRANCH has (a package only we have) keeps
# pointing at the removed version. pnpm then calls the lockfile broken, and its
# own repair while installing drops the catalogs and the root importer, which
# fails the next --frozen-lockfile install. So after the merge the lockfile is
# repaired with `pnpm install --fix-lockfile --lockfile-only`, run on only the
# files pnpm reads, and the repaired lockfile goes into the commit. It is
# skipped when the lockfile itself conflicts. When it cannot run (no node, or
# the repair fails), the sync goes ahead and the pull request says so.
#
# Usage:
#   ./scripts/sync-upstream.sh              Propose / update the pull request
#   ./scripts/sync-upstream.sh --dry-run    Compute it, push nothing
#
# Environment (defaults in brackets):
#   REMOTE          Remote holding TARGET_BRANCH and SYNC_BRANCH [origin]
#   SOURCE_REPO     Source repository URL
#                   [https://github.com/thunder-id/thunderid.git]
#   SOURCE_BRANCH   Source branch [main]
#   TARGET_BRANCH   Branch the pull request targets [main]
#   SYNC_BRANCH     Branch the pull request comes from [upstream-sync]
#   SOURCE_FILE     File recording the synced source [.thunderid-source]
#   KEEP_PATH       Kept at TARGET_BRANCH's version, never synced; empty keeps
#                   nothing [.github/workflows]
#   RELICENSE       The header rewrite run on both sides of the upstream change
#                   (RELICENSE above); empty skips it [scripts/relicense.py
#                   next to this script]
#   REBRAND         The docs rename run on both sides of the upstream change
#                   (REBRAND above); empty skips it [scripts/rebrand.py next
#                   to this script]
#   RULES           Paths kept at TARGET_BRANCH's version (RULES above); empty
#                   reads none [scripts/sync-upstream.rules next to this script]
#   DB_PATH        Schema and migration scripts; a change here is called out
#                   in the pull request as needing a migration
#                   [backend/dbscripts]
#   BREAKING_LABEL  A merged pull request with a label starting with this is
#                   called out in the pull request as a breaking change
#                   [breaking change]
#   UPSTREAM_REPO  The open-source repository the source is built on
#                   [thunder-id/thunderid]
#   ISSUE_LABEL     Label that marks the tracking issues [upstream-sync]
#   IN_PROGRESS_LABEL
#                   Label on an open tracking issue that keeps it collecting new
#                   sync pull requests [Status/In Progress]
#   GH_REPO         owner/name for the pull request [derived from REMOTE's URL]
#
#   LOCKFILE        The pnpm lockfile repaired after the merge [pnpm-lock.yaml]
#   MERGE_HISTORY   true: propose a merge commit that keeps the upstream commits
#                   (HISTORY MODE above); false: one commit on the target [false]
#
# Needs git >= 2.40 (merge-tree --merge-base), python3 for the relicense step
# and, unless --dry-run, an authenticated gh CLI. The lockfile repair needs node and npx; pnpm itself is
# fetched at the version the merged package.json pins. Works in git's object
# store only: no checkout, no working tree, so it is safe to run from any clone.
#
# Exit codes: 0 pull request opened, updated or not needed, 1 error.
# ---------------------------------------------------------------------------
set -euo pipefail

REMOTE="${REMOTE:-origin}"
SOURCE_REPO="${SOURCE_REPO:-https://github.com/thunder-id/thunderid.git}"
SOURCE_BRANCH="${SOURCE_BRANCH:-main}"
TARGET_BRANCH="${TARGET_BRANCH:-main}"
SYNC_BRANCH="${SYNC_BRANCH:-upstream-sync}"
SOURCE_FILE="${SOURCE_FILE:-.thunderid-source}"
KEEP_PATH="${KEEP_PATH-.github/workflows}"
RELICENSE="${RELICENSE-$(dirname "$0")/relicense.py}"
REBRAND="${REBRAND-$(dirname "$0")/rebrand.py}"
RULES="${RULES-$(dirname "$0")/sync-upstream.rules}"
# Upstream commits that change this path need a token allowed to push
# workflow changes; the notice below counts them.
WORKFLOWS_DIR=".github/workflows"
DB_PATH="${DB_PATH:-backend/dbscripts}"
BREAKING_LABEL="${BREAKING_LABEL:-breaking change}"
UPSTREAM_REPO="${UPSTREAM_REPO:-thunder-id/thunderid}"
ISSUE_LABEL="${ISSUE_LABEL:-upstream-sync}"
IN_PROGRESS_LABEL="${IN_PROGRESS_LABEL:-Status/In Progress}"
LOCKFILE="${LOCKFILE:-pnpm-lock.yaml}"
MERGE_HISTORY="${MERGE_HISTORY:-false}"
case "$MERGE_HISTORY" in
  true|false) ;;
  *) echo "MERGE_HISTORY must be true or false, not '$MERGE_HISTORY'" >&2; exit 1 ;;
esac

# Marks this script's commits. A commit on SYNC_BRANCH without it is a
# person's, and is never overwritten.
TRAILER="ThunderID-Source"

DRY_RUN=false
case "${1:-}" in
  --dry-run) DRY_RUN=true ;;
  "") ;;
  *) echo "Usage: $0 [--dry-run]" >&2; exit 1 ;;
esac

log()  { echo "==> $*"; }
fail() { echo "::error::$*" >&2; exit 1; }
summary() { [ -n "${GITHUB_STEP_SUMMARY:-}" ] && echo "$*" >> "$GITHUB_STEP_SUMMARY" || true; }
output()  { [ -n "${GITHUB_OUTPUT:-}" ] && echo "$1=$2" >> "$GITHUB_OUTPUT" || true; }
short()   { git rev-parse --short "$1"; }

git rev-parse --git-dir >/dev/null 2>&1 || fail "Run this from inside a clone of the repository that holds $TARGET_BRANCH."

# The paths kept at TARGET_BRANCH's version: KEEP_PATH's, then RULES'. IGNORED
# is the part of them whose upstream changes are only noted, never offered.
KEPT=()
IGNORED=()
for p in $KEEP_PATH; do KEPT+=("${p%/}"); done
if [ -n "$RULES" ]; then
  [ -f "$RULES" ] || fail "RULES names $RULES, which does not exist. Set RULES= to sync without it."
  while read -r verb path extra; do
    case "$verb" in
      ""|"#"*) continue ;;
    esac
    [ -n "$path" ] && [ -z "$extra" ] || fail "$RULES: expected a verb and one path, got: $verb $path $extra"
    case "$verb" in
      keep) KEPT+=("${path%/}") ;;
      ignore) KEPT+=("${path%/}"); IGNORED+=("${path%/}") ;;
      *) fail "$RULES: unknown rule '$verb' (keep or ignore)" ;;
    esac
  done < "$RULES"
fi
# What the pull request calls the kept paths.
KEPT_DESC=""
[ -n "$KEEP_PATH" ] && KEPT_DESC="\`$(echo $KEEP_PATH | sed 's#/*$#/#; s# #/`, `#g')\`"
[ -n "$RULES" ] && KEPT_DESC="${KEPT_DESC:+$KEPT_DESC and }the paths \`${RULES#./}\` lists"

# Filters a list of paths, one per line: the ones under any of the paths given
# after --, or with -v the ones under none of them.
under() {
  local invert=false; [ "$1" = -v ] && { invert=true; shift; }
  shift   # --
  # The list goes through the environment: BSD awk refuses a newline in -v.
  UNDER_LIST="$(printf '%s\n' "$@")" awk -v inv="$invert" '
    BEGIN { n = split(ENVIRON["UNDER_LIST"], k, "\n") }
    { hit = 0; for (i = 1; i <= n; i++) if (k[i] != "" && ($0 == k[i] || index($0, k[i] "/") == 1)) { hit = 1; break } }
    (hit && inv == "false") || (!hit && inv == "true")'
}

# The docs files COMMIT changes against TARGET that rebrand.py would still
# rewrite, one per line: an upstream product name the rebrand did not reach.
# Nothing when REBRAND is empty.
brand_left() {
  [ -n "$REBRAND" ] || return 0
  local commit=$1 dir="$TMP/brand-$1" path
  mkdir -p "$dir"
  git diff --name-only --diff-filter=AM "$TARGET" "$commit" -- docs > "$dir.list"
  while IFS= read -r path; do
    mkdir -p "$dir/$(dirname "$path")"
    git cat-file blob "$commit:$path" > "$dir/$path"
  done < "$dir.list"
  (cd "$dir" && python3 -I "$OLDPWD/$REBRAND" --check --files-from "$dir.list" 2>/dev/null) || true
}

TRK="refs/sync-upstream"
TMP=$(mktemp -d "${TMPDIR:-/tmp}/sync-upstream.XXXXXX")
cleanup() {
  rm -rf "$TMP"
  git for-each-ref --format='%(refname)' "$TRK" | while read -r ref; do git update-ref -d "$ref"; done
}
trap cleanup EXIT

# ---------------------------------------------------------------------------
# Fetch into private refs. Local branch names are never used: a local copy of
# TARGET_BRANCH or SYNC_BRANCH is usually stale.
# ---------------------------------------------------------------------------
log "Fetching $REMOTE/$TARGET_BRANCH and $REMOTE/$SYNC_BRANCH"
git fetch -q "$REMOTE" "+refs/heads/$TARGET_BRANCH:$TRK/target" \
  || fail "$REMOTE has no $TARGET_BRANCH branch."
if git fetch -q "$REMOTE" "+refs/heads/$SYNC_BRANCH:$TRK/head" 2>/dev/null; then
  HEAD_SHA=$(git rev-parse "$TRK/head")
else
  HEAD_SHA=""
fi

log "Fetching $SOURCE_REPO $SOURCE_BRANCH"
git fetch -q "$SOURCE_REPO" "+refs/heads/$SOURCE_BRANCH:$TRK/source" \
  || fail "Could not fetch $SOURCE_BRANCH from $SOURCE_REPO. Was the branch renamed or deleted?"

TARGET=$(git rev-parse "$TRK/target")
SOURCE=$(git rev-parse "$TRK/source")
output source_sha "$SOURCE"

if [ -z "${GH_REPO:-}" ]; then
  GH_REPO=$(git remote get-url "$REMOTE" | sed -E 's#^(https://[^/]*github\.com/|git@github\.com:)##; s#\.git$##')
fi
export GH_REPO
# The open pull request from SYNC_BRANCH, or nothing. "unknown" when gh cannot
# be asked (not installed, not authenticated), which callers treat as open.
open_pr() {
  command -v gh >/dev/null 2>&1 || { echo unknown; return; }
  gh pr list --head "$SYNC_BRANCH" --base "$TARGET_BRANCH" --state open --json number --jq '.[0].number // empty' 2>/dev/null \
    || echo unknown
}

# The source commit a tree records, or nothing.
recorded_source() { { git show "$1:$SOURCE_FILE" 2>/dev/null || true; } | sed -n 's/^commit //p' | head -1; }

SOURCE_SLUG=$(echo "${SOURCE_REPO%.git}" | sed -E 's#^(https://[^/]*github\.com/|git@github\.com:)##')

# Text from commits and pull requests, made safe to embed: no @mentions (nobody
# gets tagged), no #123 references (they would link to this repository's own
# issues), no pipes (they would break a table row).
# The # rule runs first: the @ rule inserts an entity that itself contains "#8".
defang() { sed -e 's/#\([0-9]\)/#\&#8203;\1/g' -e 's/@/@\&#8203;/g' -e 's/|/\\|/g'; }

# One pull request, as "url<TAB>title<TAB>author<TAB>merged by<TAB>merged at
# <TAB>breaking", breaking being true when it carries BREAKING_LABEL, only if
# REPO's pull request NUM was merged as commit SHA; else nothing. The check
# against the merge commit is what tells an upstream #61 from the source
# repository's #61.
pr_row() {
  local repo=$1 num=$2 sha=$3 info
  info=$(gh api "repos/$repo/pulls/$num" \
           --jq '[.html_url, .title, .user.login, (.merged_by.login // ""), (.merged_at // ""), (.merge_commit_sha // ""), any(.labels[].name; startswith("'"$BREAKING_LABEL"'"))] | @tsv' \
           2>/dev/null) || return 0
  [ "$(printf '%s' "$info" | cut -f6)" = "$sha" ] && [ -n "$(printf '%s' "$info" | cut -f5)" ] \
    && printf '%s\n' "$info" | cut -f1-5,7
  return 0
}

# The change set BASE..SOURCE as markdown: merged pull requests by repository,
# then commits that came in without one.
change_set() {
  local up="$TMP/cs-upstream" src="$TMP/cs-source" direct="$TMP/cs-direct" fp="$TMP/cs-fp"
  : > "$up"; : > "$src"; : > "$direct"
  git rev-list --first-parent --no-merges "$BASE..$SOURCE" > "$fp"
  local sha subj num row n=0
  while IFS=$'\t' read -r sha subj; do
    num=$(printf '%s' "$subj" | sed -nE 's/^Merge pull request #([0-9]+) from .*/\1/p; s/.*\(#([0-9]+)\)$/\1/p' | head -1)
    if [ -n "$num" ] && [ "$n" -lt 150 ]; then
      n=$((n + 1))
      row=$(pr_row "$UPSTREAM_REPO" "$num" "$sha")
      if [ -n "$row" ]; then echo "$row" >> "$up"; continue; fi
      row=$(pr_row "$SOURCE_SLUG" "$num" "$sha")
      if [ -n "$row" ]; then echo "$row" >> "$src"; continue; fi
    fi
    # Not a pull request merge: list it only if it is on the branch itself,
    # since commits inside a merged pull request are covered by that row.
    grep -qx "$sha" "$fp" && git log -1 --format='%h%x09%s%x09%an' "$sha" >> "$direct"
  done < <(git log --format='%H%x09%s' "$BASE..$SOURCE")

  table() {
    echo "| Pull request | Title | Author | Merged by | Merged |"
    echo "|---|---|---|---|---|"
    while IFS=$'\t' read -r url title author merger at breaking; do
      printf '| [`#%s`](%s) | %s%s | %s | %s | %s |\n' "${url##*/}" "$url" \
        "$([ "$breaking" = true ] && echo '⚠️ ')" "$(printf '%s' "$title" | defang)" "$author" "${merger:-?}" "${at%%T*}"
    done < "$1"
  }
  echo "### Merged into [\`$UPSTREAM_REPO\`](https://github.com/$UPSTREAM_REPO) ($(wc -l < "$up" | tr -d ' '))"
  echo
  if [ -s "$up" ]; then table "$up"; else echo "None in this range."; fi
  echo
  if [ -s "$src" ]; then
    echo "### Merged into [\`$SOURCE_SLUG\`](https://github.com/$SOURCE_SLUG) ($(wc -l < "$src" | tr -d ' '))"
    echo
    table "$src"
    echo
  fi
  if [ -s "$direct" ]; then
    echo "<details><summary>$(wc -l < "$direct" | tr -d ' ') commit(s) without a pull request</summary>"
    echo
    while IFS=$'\t' read -r h subj author; do
      printf -- '- [`%s`](https://github.com/%s/commit/%s) %s (%s)\n' "$h" "$SOURCE_SLUG" "$h" "$(printf '%s' "$subj" | defang)" "$author"
    done < "$direct"
    echo
    echo "</details>"
    echo
  fi
  [ "$n" -ge 150 ] && echo "Only the first 150 pull requests are listed; see the [full change set](https://github.com/$SOURCE_SLUG/compare/$BASE...$SOURCE)." && echo
  return 0
}

# Open tracking issues, newest first, as "number<TAB>in progress (true/false)".
open_issues() {
  gh issue list --label "$ISSUE_LABEL" --state open --limit 50 --json number,labels \
    --jq ".[] | [.number, ([.labels[].name] | index(\"$IN_PROGRESS_LABEL\") != null)] | @tsv" 2>/dev/null
}

# An issue's body and all its comments: where the markers live.
issue_text() {
  gh issue view "$1" --json body --jq .body 2>/dev/null
  gh api "repos/$GH_REPO/issues/$1/comments" --paginate --jq '.[].body' 2>/dev/null
  return 0
}

# The open tracking issue that already follows pull request NUM, or nothing.
tracking_issue() {
  local issue flag
  while IFS=$'\t' read -r issue flag; do
    issue_text "$issue" | grep -q "<!-- upstream-sync-pr: $1 -->" && { echo "$issue"; return 0; }
  done < <(open_issues)
  return 0
}

# The open tracking issue marked in progress, newest first, or nothing.
in_progress_issue() {
  open_issues | awk -F'\t' '$2=="true"{print $1; exit}'
}

# Note, once, on each open tracking issue, the pull requests it follows that
# have since been merged or closed. The issue itself stays open for people to
# close when its batch is done.
note_finished_prs() {
  command -v gh >/dev/null 2>&1 || return 0
  local issue flag text pr state
  while IFS=$'\t' read -r issue flag; do
    text=$(issue_text "$issue")
    for pr in $(printf '%s' "$text" | sed -n 's/.*<!-- upstream-sync-pr: \([0-9]*\) -->.*/\1/p' | sort -un); do
      printf '%s' "$text" | grep -q "<!-- upstream-sync-done: $pr -->" && continue
      state=$(gh pr view "$pr" --json state --jq .state 2>/dev/null) || continue
      case "$state" in
        MERGED) gh issue comment "$issue" --body "✅ Sync pull request #$pr was merged.<!-- upstream-sync-done: $pr -->" >/dev/null \
                  && log "Noted on tracking issue #$issue: #$pr merged" ;;
        CLOSED) gh issue comment "$issue" --body "✖️ Sync pull request #$pr was closed without merging.<!-- upstream-sync-done: $pr -->" >/dev/null \
                  && log "Noted on tracking issue #$issue: #$pr closed" ;;
      esac
    done
  done < <(open_issues) || true   # housekeeping: a failed note must not stop the sync
  return 0
}

$DRY_RUN || note_finished_prs

# ---------------------------------------------------------------------------
# The base: the source TARGET_BRANCH already has.
# ---------------------------------------------------------------------------
BASE=$(recorded_source "$TARGET")
if [ -n "$BASE" ]; then
  log "$TARGET_BRANCH records source $(echo "$BASE" | cut -c1-9) in $SOURCE_FILE"
  git cat-file -e "$BASE^{commit}" 2>/dev/null \
    || git fetch -q "$SOURCE_REPO" "$BASE" 2>/dev/null \
    || fail "$SOURCE_FILE names $BASE, which $SOURCE_REPO no longer has. Was $SOURCE_BRANCH force-pushed?"
else
  BASE=$(git merge-base "$TARGET" "$SOURCE") \
    || fail "$TARGET_BRANCH has no $SOURCE_FILE and shares no history with $SOURCE_BRANCH, so there is no base to sync from."
  log "No $SOURCE_FILE yet: the base is where $TARGET_BRANCH branched from $SOURCE_BRANCH ($(short "$BASE"))"
fi

git merge-base --is-ancestor "$BASE" "$SOURCE" || {
  summary "⛔ \`$SOURCE_BRANCH\` was force-pushed: the last synced commit \`$(short "$BASE")\` is no longer on it. Nothing was proposed."
  fail "$SOURCE_BRANCH was force-pushed: $(short "$BASE"), the last source synced, is no longer on it. Sync this one by hand."
}

if [ "$SOURCE" = "$BASE" ]; then
  log "Source unchanged at $(short "$SOURCE"). Nothing to propose."
  output changed false
  summary "✅ \`$SOURCE_BRANCH\` unchanged at \`$(short "$SOURCE")\`; \`$TARGET_BRANCH\` is up to date."
  exit 0
fi

# Whether the sync branch has an open pull request with its tracking issue.
# True when gh cannot tell, so a local run without it never churns the branch.
# False with no open pull request: a branch whose pull request failed to open,
# or was closed, is regenerated so that it gets one again.
has_open_pr_with_issue() {
  local pr; pr=$(open_pr)
  [ "$pr" = unknown ] && return 0
  [ -n "$pr" ] && [ -n "$(tracking_issue "$pr")" ]
}

# Whether a commit is the shape this run would make: one parent in one-commit
# mode, the source as its second parent in history mode. A head of the other
# shape is regenerated, so switching modes replaces the open proposal.
right_shape() {
  local second; second=$(git rev-parse -q --verify "$1^2" 2>/dev/null || true)
  if $MERGE_HISTORY; then
    # The source tip, or this script's relicense commit on top of it.
    [ "$second" = "$SOURCE" ] || {
      [ -n "$second" ] && [ "$(git rev-parse -q --verify "$second^" 2>/dev/null)" = "$SOURCE" ] \
      && [ "$(git log -1 --format='%(trailers:key='"$TRAILER"',valueonly)' "$second" | tr -d ' ')" = "$SOURCE" ]
    }
  else [ -z "$second" ]; fi
}

# Already proposing exactly this: this source, on this target tip, in this
# shape, with an open pull request and its tracking issue. A pull request opened
# before tracking issues existed is regenerated once so that it gets one, and so
# is a branch with no open pull request.
if [ -n "$HEAD_SHA" ] && [ "$(git rev-parse -q --verify "$HEAD_SHA^" 2>/dev/null)" = "$TARGET" ] \
   && [ "$(recorded_source "$HEAD_SHA")" = "$SOURCE" ] && right_shape "$HEAD_SHA" && has_open_pr_with_issue; then
  log "$SYNC_BRANCH already proposes $(short "$SOURCE") on $(short "$TARGET"). Nothing to update."
  output changed false
  summary "✅ \`$SYNC_BRANCH\` already proposes \`$SOURCE_BRANCH@$(short "$SOURCE")\`."
  exit 0
fi

# A person's commit on SYNC_BRANCH (a conflict resolved by hand, most often)
# is not regenerated, so the rebrand never ran over it. Check it the same way
# as a proposal, and say on the pull request, once per head, which docs files
# carry the upstream product name, so it is fixed before the merge.
check_held_brand() {
  local left pr
  left=$(brand_left "$HEAD_SHA")
  [ -n "$left" ] || { log "No upstream product name in the docs $SYNC_BRANCH changes."; return 0; }
  echo "::warning::$(echo "$left" | wc -l | tr -d ' ') docs file(s) on $SYNC_BRANCH still carry the upstream product name: $(echo "$left" | paste -sd' ' -)"
  summary "🏷️ $(echo "$left" | wc -l | tr -d ' ') docs file(s) on \`$SYNC_BRANCH\` still carry the upstream product name; run \`scripts/rebrand.py\` on them before merging."
  $DRY_RUN && return 0
  pr=$(open_pr)
  case "$pr" in ""|unknown) return 0 ;; esac
  gh api "repos/$GH_REPO/issues/$pr/comments" --paginate --jq '.[].body' 2>/dev/null \
    | grep -q "<!-- upstream-sync-brand: $HEAD_SHA -->" && return 0
  {
    echo "### 🏷️ Product name left in the docs"
    echo
    echo "\`$(short "$HEAD_SHA")\`, the head of \`$SYNC_BRANCH\`, has docs files that still name ThunderID where \`scripts/rebrand.py\` would rename it, most likely from resolving a conflict with upstream's side. Run this on \`$SYNC_BRANCH\` and commit the result before merging, or teach \`scripts/rebrand.py\` the exception if the name is right as it is:"
    echo
    echo '```bash'
    echo "python3 scripts/rebrand.py $(echo "$left" | paste -sd' ' -)"
    echo '```'
    echo
    echo "<!-- upstream-sync-brand: $HEAD_SHA -->"
  } > "$TMP/brand-comment"
  gh pr comment "$pr" --body-file "$TMP/brand-comment" >/dev/null \
    && log "Noted the upstream product name left in $(echo "$left" | wc -l | tr -d ' ') docs file(s) on #$pr" || true
}

# ---------------------------------------------------------------------------
# Respect a person's work on SYNC_BRANCH. While its pull request is open, any
# commit on it that lacks the trailer was pushed by someone resolving or
# reviewing, and this run leaves the branch alone. Once the pull request is
# merged or closed, the branch is the script's again. Only the first-parent
# chain is read: in history mode the sync commit's second parent is the
# upstream tip, and the upstream commits behind it are nobody's work here.
# ---------------------------------------------------------------------------
if [ -n "$HEAD_SHA" ]; then
  HUMAN=$(git log --first-parent --format='%H %(trailers:key='"$TRAILER"',valueonly,separator=%x20)' "$TARGET..$HEAD_SHA" \
          | awk 'NF==1{print $1}' | head -1)
  if [ -n "$HUMAN" ] && [ -n "$(open_pr)" ]; then
    log "$SYNC_BRANCH has a commit this script did not make ($(short "$HUMAN")) and its pull request is open. Leaving it alone."
    output changed false
    output held true
    summary "✋ \`$SYNC_BRANCH\` carries a manual commit (\`$(short "$HUMAN")\`) and its pull request is open, so it was not regenerated. Merge or close the pull request to let the next sync through."
    check_held_brand
    exit 0
  fi
fi

NEW=$(git rev-list --count --no-merges "$BASE..$SOURCE")
log "$SOURCE_BRANCH has $NEW new commit(s) since $(short "$BASE"): applying up to $(short "$SOURCE")"

# History mode: whether the target already carries the source's history up to
# the base (true after a sync pull request merged with a merge commit), and
# which upstream commits in the range touch WORKFLOWS_DIR, since those make
# the push need a token allowed to push workflow changes.
HISTORY_LINKED=false
WORKFLOW_COMMITS=0
if $MERGE_HISTORY; then
  git merge-base --is-ancestor "$BASE" "$TARGET" 2>/dev/null && HISTORY_LINKED=true
  WORKFLOW_COMMITS=$(git rev-list --count "$BASE..$SOURCE" -- "$WORKFLOWS_DIR")
  if $HISTORY_LINKED; then
    log "History mode: $TARGET_BRANCH already carries $SOURCE_BRANCH up to $(short "$BASE"); the proposal merges $(short "$BASE")..$(short "$SOURCE")"
  else
    log "History mode: $TARGET_BRANCH does not carry $SOURCE_BRANCH's history up to $(short "$BASE") (one-commit syncs, or a squashed sync); the proposal links it from here"
  fi
  [ "$WORKFLOW_COMMITS" -gt 0 ] && log "$WORKFLOW_COMMITS upstream commit(s) in the range change $WORKFLOWS_DIR/: the push needs a token allowed to push workflow changes (not the built-in GITHUB_TOKEN)"
fi

# ---------------------------------------------------------------------------
# Relicense and rebrand both sides of the upstream change (RELICENSE and
# REBRAND in the header). For each path that differs between BASE and SOURCE,
# the file is taken out of the object store, rewritten, and put back into a
# copy of that side's tree; the merge below then runs on the two copies. Paths
# that did not change upstream are not touched: the merge takes TARGET's
# version of those as it is.
# ---------------------------------------------------------------------------
MERGE_BASE=$BASE
MERGE_SOURCE=$SOURCE
RELICENSED=0
REBRANDED=0
# The rewrites to run, as "name<TAB>script" lines.
REWRITES=""
[ -n "$RELICENSE" ] && REWRITES="${REWRITES}relicensed	$RELICENSE
"
[ -n "$REBRAND" ] && REWRITES="${REWRITES}rebranded	$REBRAND
"
rewrite_side() {   # rewrite_side <commit> <side> -> prints the rewritten tree's commit
  local commit=$1 dir="$TMP/rewrite-$2" list="$TMP/rewrite-$2.list" path mode new n=0 name script
  local relicensed=0 rebranded=0
  mkdir -p "$dir"
  : > "$list"
  while IFS= read -r path; do
    git cat-file -e "$commit:$path" 2>/dev/null || continue
    mkdir -p "$dir/$(dirname "$path")"
    git cat-file blob "$commit:$path" > "$dir/$path"
    echo "$path" >> "$list"
  done < "$TMP/changed"
  [ -s "$list" ] || { echo "$commit"; return 0; }
  : > "$list.changed"
  while IFS=$'\t' read -r name script; do
    [ -n "$name" ] || continue
    (cd "$dir" && python3 -I "$OLDPWD/$script" --files-from "$list" > "$list.$name" 2> "$list.log") \
      || { cat "$list.log" >&2; fail "$script failed on the $2 side."; }
    cat "$list.$name" >> "$list.changed"
    # Runs in a command substitution, so the counts go through a file.
    n=$(wc -l < "$list.$name" | tr -d ' ')
    echo "$n" >> "$TMP/$name"
    case "$name" in relicensed) relicensed=$n ;; rebranded) rebranded=$n ;; esac
  done <<<"$REWRITES"
  sort -u -o "$list.changed" "$list.changed"
  n=0
  export GIT_INDEX_FILE="$TMP/rewrite-$2.index"
  git read-tree "$commit"
  while IFS= read -r path; do
    mode=$(git ls-tree "$commit" -- "$path" | cut -d' ' -f1)
    new=$(git hash-object -w "$dir/$path")
    git update-index --cacheinfo "$mode,$new,$path"
    n=$((n + 1))
  done < "$list.changed"
  local tree; tree=$(git write-tree)
  unset GIT_INDEX_FILE
  [ "$n" -gt 0 ] || { echo "$commit"; return 0; }
  if [ "$2" = source ] && $MERGE_HISTORY; then
    # The commit the proposal keeps (R in the header): between the source
    # commits and the merge, so the rewrite is a commit of its own.
    {
      if [ "$rebranded" -gt 0 ]; then
        echo "Relicense and rebrand the upstream changes"
        echo
        echo "Of the files that $SOURCE_BRANCH changed in $(short "$BASE")..$(short "$SOURCE"),"
        echo "rewrites the header of $relicensed file(s) with scripts/relicense.py and"
        echo "the product name in $rebranded docs file(s) with scripts/rebrand.py, so the"
        echo "merge that follows carries no upstream header or name."
      else
        echo "Relicense the upstream changes to the Choreo Labs header"
        echo
        echo "Rewrites the header of $relicensed file(s) that $SOURCE_BRANCH changed in"
        echo "$(short "$BASE")..$(short "$SOURCE") with scripts/relicense.py, so the merge that"
        echo "follows carries no upstream header."
      fi
      echo
      echo "$TRAILER: $SOURCE"
    } | git commit-tree "$tree" -p "$commit" -F -
  else
    git commit-tree "$tree" -p "$commit" -m "Rewritten copy of $commit for the merge"
  fi
}
if [ -n "$REWRITES" ]; then
  for script in $RELICENSE $REBRAND; do
    [ -f "$script" ] || fail "$script does not exist. Set RELICENSE= or REBRAND= to sync without that rewrite."
  done
  command -v python3 >/dev/null 2>&1 || fail "python3 is needed for the relicense and rebrand steps."
  # Without rename detection, so a file upstream renamed is rewritten under
  # both names: the old one on the base side, the new one on the source side.
  # Kept paths take the target's copy below, so they need no rewrite; and in
  # history mode it keeps the rewrite commit free of workflow changes.
  git diff --no-renames --name-only "$BASE" "$SOURCE" | under -v -- ${KEPT[@]+"${KEPT[@]}"} > "$TMP/changed"
  log "Relicensing and rebranding both sides of the $(wc -l < "$TMP/changed" | tr -d ' ') path(s) upstream changed"
  : > "$TMP/relicensed"; : > "$TMP/rebranded"
  MERGE_BASE=$(rewrite_side "$BASE" base)
  MERGE_SOURCE=$(rewrite_side "$SOURCE" source)
  RELICENSED=$(awk '{s+=$1} END {print s+0}' "$TMP/relicensed")
  REBRANDED=$(awk '{s+=$1} END {print s+0}' "$TMP/rebranded")
  log "Rewrote the header of $RELICENSED file(s) and the product name in $REBRANDED file(s) across both sides"
fi
# In history mode the rewritten source side is a commit the proposal keeps.
RELICENSE_COMMIT=""
if $MERGE_HISTORY && [ "$MERGE_SOURCE" != "$SOURCE" ]; then RELICENSE_COMMIT=$MERGE_SOURCE; fi

# ---------------------------------------------------------------------------
# Apply the upstream change: a three-way merge (base, ours, theirs) in the
# object store only.
# ---------------------------------------------------------------------------
set +e
git merge-tree --write-tree --name-only --merge-base="$MERGE_BASE" "$TARGET" "$MERGE_SOURCE" > "$TMP/merge"
RC=$?
set -e
[ "$RC" -le 1 ] || fail "git merge-tree failed (exit $RC). Needs git >= 2.40."
TREE=$(head -1 "$TMP/merge")
# With --name-only, the conflicted paths follow the tree id, up to a blank line.
# A conflict under a kept path does not count: that path is replaced below.
CONFLICTS=$(awk 'NR>1 && /^$/{exit} NR>1' "$TMP/merge")
SKIPPED=""
PORTABLE=""; NOT_CARRIED=""
if [ ${#KEPT[@]} -gt 0 ]; then
  CONFLICTS=$(printf '%s\n' "$CONFLICTS" | under -v -- "${KEPT[@]}" | sed '/^$/d')
  # Upstream changes to the kept paths, reported in the pull request and left out.
  SKIPPED=$(git diff --name-status "$BASE" "$SOURCE" -- "${KEPT[@]}")
  # Split for the pull request: a change a person could port (a file the
  # target has, whose copy stays; or a file upstream added) and a change to a
  # file the target deliberately does not carry or take from upstream (an
  # "ignore" rule), which is only noted.
  while IFS=$'\t' read -r st p1 p2; do
    [ -n "$st" ] || continue
    path=${p2:-$p1}
    if [ -z "$(echo "$path" | under -- ${IGNORED[@]+"${IGNORED[@]}"})" ] \
       && { [ "${st#A}" != "$st" ] || git cat-file -e "$TARGET:$path" 2>/dev/null; }; then
      PORTABLE="$PORTABLE$st	$path
"
    else
      NOT_CARRIED="$NOT_CARRIED$path
"
    fi
  done <<<"$SKIPPED"
fi

# Build the final tree: the kept paths exactly as on TARGET_BRANCH (present,
# or absent), plus the recorded source.
printf 'repository %s\nbranch %s\ncommit %s\n' "$SOURCE_REPO" "$SOURCE_BRANCH" "$SOURCE" > "$TMP/source"
BLOB=$(git hash-object -w "$TMP/source")
export GIT_INDEX_FILE="$TMP/index"
git read-tree "$TREE"
if [ ${#KEPT[@]} -gt 0 ]; then
  git ls-files -z -- "${KEPT[@]}" | xargs -0 git update-index --force-remove --
  git ls-tree -r -z "$TARGET" -- "${KEPT[@]}" | git update-index -z --index-info
fi
git update-index --add --cacheinfo "100644,$BLOB,$SOURCE_FILE"

# Repair the lockfile the text merge can leave broken (see LOCKFILE in the
# header). It runs on a copy of only what pnpm reads, taken from the index, so
# the script still never touches a working tree. Sets LOCKFILE_STATUS to
# "repaired", "unchanged", "absent", or "skipped: <why>".
repair_lockfile() {
  local dir="$TMP/lockfile" version
  if ! git ls-files --error-unmatch -- "$LOCKFILE" >/dev/null 2>&1; then
    LOCKFILE_STATUS="absent"; return 0
  fi
  if printf '%s\n' "$CONFLICTS" | grep -qxF "$LOCKFILE"; then
    LOCKFILE_STATUS="skipped: it has conflict markers"; return 0
  fi
  if ! command -v npx >/dev/null 2>&1; then
    LOCKFILE_STATUS="skipped: node and npx are not installed where the sync ran"; return 0
  fi
  mkdir -p "$dir"
  if ! git ls-files -z -- "$LOCKFILE" pnpm-workspace.yaml .npmrc ':(glob)**/package.json' ':(glob)patches/**' \
       | xargs -0 git checkout-index --prefix="$dir/" --; then
    LOCKFILE_STATUS="skipped: the files pnpm reads could not be copied out"; return 0
  fi
  # The pnpm the tree pins, from devEngines or packageManager.
  version=$(node -e '
    const p = require(process.argv[1]);
    const d = p.devEngines && p.devEngines.packageManager;
    const pm = (d && d.name === "pnpm" && d.version) || ((p.packageManager || "").match(/^pnpm@([^+]+)/) || [])[1] || "";
    process.stdout.write(pm);' "$dir/package.json" 2>/dev/null) || version=""
  if [ -z "$version" ]; then
    LOCKFILE_STATUS="skipped: package.json pins no pnpm version"; return 0
  fi
  log "Repairing $LOCKFILE with pnpm $version"
  # npx runs outside the tree: npm would reject a tree whose devEngines names pnpm.
  if ! (cd "$TMP" && CI=true npx --yes "pnpm@$version" --dir "$dir" install \
          --fix-lockfile --lockfile-only --ignore-scripts) > "$TMP/lockfile.log" 2>&1; then
    LOCKFILE_STATUS="skipped: \`pnpm install --fix-lockfile\` failed ($(grep -m1 -E 'ERR_PNPM|Error' "$TMP/lockfile.log" | cut -c1-200 || echo 'see the run log'))"
    sed 's/^/      /' "$TMP/lockfile.log" | tail -20
    return 0
  fi
  local fixed; fixed=$(git hash-object -w "$dir/$LOCKFILE")
  if [ "$fixed" = "$(git rev-parse ":$LOCKFILE")" ]; then
    LOCKFILE_STATUS="unchanged"
  else
    git update-index --cacheinfo "100644,$fixed,$LOCKFILE"
    LOCKFILE_STATUS="repaired"
  fi
}
LOCKFILE_STATUS=""
repair_lockfile
case "$LOCKFILE_STATUS" in
  repaired)  log "Repaired $LOCKFILE" ;;
  skipped:*) echo "::warning::$LOCKFILE was not repaired, ${LOCKFILE_STATUS#skipped: }. Run \`pnpm install --fix-lockfile --lockfile-only\` on $SYNC_BRANCH." ;;
esac

TREE=$(git write-tree)
unset GIT_INDEX_FILE

if [ -n "$CONFLICTS" ]; then
  log "Conflicts in $(echo "$CONFLICTS" | wc -l | tr -d ' ') file(s):"
  echo "$CONFLICTS" | sed 's/^/      /'
fi
[ -n "$SKIPPED" ] && log "Left out $(echo "$SKIPPED" | wc -l | tr -d ' ') upstream change(s) to kept paths"

if $MERGE_HISTORY; then
  SUBJECT="Merge $SOURCE_BRANCH@$(short "$SOURCE") from $SOURCE_SLUG"
else
  SUBJECT="Sync $SOURCE_BRANCH@$(short "$SOURCE")"
fi
[ -n "$CONFLICTS" ] && SUBJECT="$SUBJECT (conflicts)"
{
  echo "$SUBJECT"
  echo
  if $MERGE_HISTORY; then
    echo "Merges $NEW new commit(s) from $SOURCE_REPO $SOURCE_BRANCH,"
    echo "$(short "$BASE")..$(short "$SOURCE"), keeping their history.${KEPT_DESC:+ $(echo "$KEPT_DESC" | tr -d '\`') are kept as they were.}"
  else
    echo "Applies $NEW new commit(s) from $SOURCE_REPO $SOURCE_BRANCH,"
    echo "$(short "$BASE")..$(short "$SOURCE").${KEPT_DESC:+ $(echo "$KEPT_DESC" | tr -d '\`') are kept as they were.}"
  fi
  if [ "$RELICENSED" -gt 0 ]; then
    echo
    if [ -n "$RELICENSE_COMMIT" ]; then
      echo "The Choreo Labs header is kept: $(short "$RELICENSE_COMMIT"), on top of the"
      echo "upstream commits, relicensed the files they changed with scripts/relicense.py."
    else
      echo "The Choreo Labs header is kept: $RELICENSED upstream file(s) were relicensed"
      echo "with scripts/relicense.py before the merge."
    fi
  fi
  if [ "$REBRANDED" -gt 0 ]; then
    echo
    echo "The docs keep our product name: $REBRANDED upstream file(s) were rebranded"
    echo "with scripts/rebrand.py before the merge."
  fi
  if [ -n "$CONFLICTS" ]; then
    echo
    echo "Committed with conflict markers in:"
    echo "$CONFLICTS" | sed 's/^/  /'
  fi
  if [ "$LOCKFILE_STATUS" = repaired ]; then
    echo
    echo "$LOCKFILE is repaired with pnpm install --fix-lockfile after the merge."
  fi
  echo
  echo "$TRAILER: $SOURCE"
} > "$TMP/message"
PARENTS=(-p "$TARGET")
$MERGE_HISTORY && PARENTS+=(-p "$MERGE_SOURCE")   # the relicense commit, or the tip
COMMIT=$(git commit-tree "$TREE" "${PARENTS[@]}" -F "$TMP/message")
log "Proposal: $(short "$COMMIT") on $TARGET_BRANCH@$(short "$TARGET")$($MERGE_HISTORY && echo ", a merge of $SOURCE_BRANCH@$(short "$SOURCE")")"
git diff --stat "$TARGET" "$COMMIT" | tail -1 | sed 's/^/      /'

# The tree never changes a kept path, whichever mode. For KEEP_PATH, in
# one-commit mode, that is what makes GITHUB_TOKEN enough; in history mode the
# pushed upstream commits may still touch it (see WORKFLOW_COMMITS). Checked,
# not assumed.
if [ ${#KEPT[@]} -gt 0 ] && ! git diff --quiet "$TARGET" "$COMMIT" -- "${KEPT[@]}"; then
  fail "Internal error: the proposal changes a kept path ($(git diff --name-only "$TARGET" "$COMMIT" -- "${KEPT[@]}" | head -3 | paste -sd, -)), which the sync must keep as it is on $TARGET_BRANCH."
fi
# The merge saw relicensed trees; the proposal must carry no upstream header.
# Both lines of it are checked, so a header the rewrite does not recognise
# (a new format upstream, a header past the lines the rewrite reads) fails
# the run instead of slipping in.
if [ -n "$RELICENSE" ]; then
  LEAKED=$(git diff "$TARGET" "$COMMIT" | grep -E '^\+.*(The ThunderID Authors|SPDX-License-Identifier: Apache-2\.0)' | head -5 || true)
  [ -z "$LEAKED" ] || fail "The proposal adds an upstream header line the relicense step did not rewrite; fix $RELICENSE first:
$LEAKED"
fi
# The merge saw rebranded trees, so the proposal should carry no upstream
# product name in the docs. A file rebrand.py would still rewrite is not
# fatal (the name may predate this batch, or need a rule rebrand.py lacks),
# but the pull request calls it out.
BRAND_LEFT=$(brand_left "$COMMIT")
[ -n "$BRAND_LEFT" ] && echo "::warning::$(echo "$BRAND_LEFT" | wc -l | tr -d ' ') docs file(s) in the proposal still carry the upstream product name; the pull request lists them."
output history "$MERGE_HISTORY"
output workflow_commits "$WORKFLOW_COMMITS"

# Database scripts the proposal changes, called out in the pull request so the
# migration is evaluated and run against the existing databases.
DB_CHANGES=$(git diff --name-status "$TARGET" "$COMMIT" -- "$DB_PATH")
[ -n "$DB_CHANGES" ] && log "Changes $(echo "$DB_CHANGES" | wc -l | tr -d ' ') file(s) under $DB_PATH/: a database migration needs evaluating"

output changed true
output conflict "$([ -n "$CONFLICTS" ] && echo true || echo false)"
output db_changes "$([ -n "$DB_CHANGES" ] && echo "$DB_CHANGES" | wc -l | tr -d ' ' || echo 0)"
output head_sha "$COMMIT"

# ---------------------------------------------------------------------------
# Pull request body. One long line per paragraph: GitHub renders PR bodies with
# soft breaks on, so wrapped source lines would render as hard breaks.
# ---------------------------------------------------------------------------
SRC_WEB="${SOURCE_REPO%.git}"
log "Collecting the change set"
change_set > "$TMP/changeset"
# Merged pull requests labelled as breaking changes, as change set rows.
BREAKING=$(awk -F'\t' '$6 == "true"' "$TMP/cs-upstream" "$TMP/cs-source")
[ -n "$BREAKING" ] && log "Merges $(echo "$BREAKING" | wc -l | tr -d ' ') pull request(s) labelled $BREAKING_LABEL"
output breaking_changes "$([ -n "$BREAKING" ] && echo "$BREAKING" | wc -l | tr -d ' ' || echo 0)"
pr_body() {
{
  if $MERGE_HISTORY; then
    echo "Brings \`$TARGET_BRANCH\` up to [\`$SOURCE_BRANCH@$(short "$SOURCE")\`]($SRC_WEB/commit/$SOURCE): $NEW new commit(s) since [\`$(short "$BASE")\`]($SRC_WEB/compare/$BASE...$SOURCE), as a merge commit that keeps every upstream commit, with its author, date and message, in this repository's history, followed by one commit that relicenses the files they changed."
    echo
    echo "### 🔀 Merge with a merge commit"
    echo
    echo "Use **Create a merge commit**, not squash or rebase. Squashing or rebasing flattens the link to the upstream commits: the next sync still works, from the recorded source, but this batch's upstream history is not kept."
    if ! $HISTORY_LINKED; then
      echo
      echo "This is the first history-keeping sync on \`$TARGET_BRANCH\` since \`$(short "$BASE")\`: earlier syncs were applied as single commits, so upstream history before \`$(short "$BASE")\` is not in this repository and is not brought in now. From this pull request on, it is."
    fi
    echo
  else
    echo "Brings \`$TARGET_BRANCH\` up to [\`$SOURCE_BRANCH@$(short "$SOURCE")\`]($SRC_WEB/commit/$SOURCE): $NEW new commit(s) since [\`$(short "$BASE")\`]($SRC_WEB/compare/$BASE...$SOURCE), applied as one commit on top of our own changes. Any merge method works."
    echo
  fi
  [ -n "${1:-}" ] && echo "Tracking issue: #$1" && echo
  if [ "$RELICENSED" -gt 0 ]; then
    if [ -n "$RELICENSE_COMMIT" ]; then
      echo "The Choreo Labs license header is kept: $RELICENSE_COMMIT, between the upstream commits and the merge, rewrote the header of the files this batch changed with \`scripts/relicense.py\`, so no header conflicts and no upstream header in the diff. Resolve conflicts, if any, after it, in one commit of your own."
    else
      echo "The Choreo Labs license header is kept: \`scripts/relicense.py\` rewrote the header of $RELICENSED upstream file(s) on both sides of the change before the merge, so no header conflicts and no upstream header in the diff."
    fi
    echo
  fi
  if [ "$REBRANDED" -gt 0 ]; then
    echo "The docs keep the Choreo Identity and Access Manager name: \`scripts/rebrand.py\` renamed the product in $REBRANDED upstream docs file(s) on both sides of the change before the merge, so no name conflicts and no ThunderID name in the docs diff. Paths \`${RULES#./}\` lists are kept as they are on \`$TARGET_BRANCH\`."
    echo
  fi
  if [ -n "$BRAND_LEFT" ]; then
    echo "### 🏷️ Product name left in the docs"
    echo
    echo "These docs files still name ThunderID where \`scripts/rebrand.py\` would rename it. Run it on \`$SYNC_BRANCH\` and commit the result, or teach it the exception if the name is right as it is:"
    echo
    echo "$BRAND_LEFT" | sed 's/^/- `/; s/$/`/'
    echo
    echo '```bash'
    echo "python3 scripts/rebrand.py $(echo "$BRAND_LEFT" | paste -sd' ' -)"
    echo '```'
    echo
  fi
  if [ -n "$CONFLICTS" ]; then
    echo "### ⛔ Conflicts"
    echo
    echo "Committed **with conflict markers**. Resolve on \`$SYNC_BRANCH\` and push; the daily sync will not overwrite a commit you add while this pull request is open."
    echo
    echo "$CONFLICTS" | sed 's/^/- `/; s/$/`/'
    echo
    echo '```bash'
    echo "git fetch origin $SYNC_BRANCH && git checkout -B $SYNC_BRANCH origin/$SYNC_BRANCH"
    echo "# fix the files above, then"
    echo "git commit -am 'Resolve sync conflicts' && git push origin $SYNC_BRANCH"
    echo '```'
    echo
  fi
  case "$LOCKFILE_STATUS" in
    repaired)
      echo "\`$LOCKFILE\` was repaired with \`pnpm install --fix-lockfile\` after the merge, so importers that only \`$TARGET_BRANCH\` has follow the dependencies upstream changed."
      echo ;;
    skipped:*)
      echo "### ⚠️ Lockfile not repaired"
      echo
      echo "\`$LOCKFILE\` was merged as text and not repaired: ${LOCKFILE_STATUS#skipped: }. Images built from it can fail at \`pnpm install --frozen-lockfile\`. On \`$SYNC_BRANCH\`, once any conflicts are resolved, run this and commit the result:"
      echo
      echo '```bash'
      echo "pnpm install --fix-lockfile --lockfile-only"
      echo '```'
      echo ;;
  esac
  if [ -n "$DB_CHANGES" ]; then
    echo "### 🗄️ Database changes: migration required"
    echo
    echo "This change touches \`$DB_PATH/\`. Evaluate these files and run the required migration on the database before deploying images built from it."
    echo
    echo "$DB_CHANGES" | awk -F'\t' '{printf "- `%s` %s\n", $NF, ($1=="A"?"(added)":$1=="D"?"(deleted)":$1 ~ /^R/?"(renamed)":"(modified)")}'
    echo
  fi
  if [ -n "$BREAKING" ]; then
    echo "### ⚠️ Breaking changes: review required"
    echo
    echo "These pull requests are labelled \`$BREAKING_LABEL\`. Read the breaking changes section of each and adapt our own changes, configuration and clients before deploying images built from this."
    echo
    while IFS=$'\t' read -r url title rest; do
      printf -- '- [`#%s`](%s) %s\n' "${url##*/}" "$url" "$(printf '%s' "$title" | defang)"
    done <<<"$BREAKING"
    echo
  fi
  if [ -n "$SKIPPED" ]; then
    echo "### Left out"
    echo
    echo "The sync never writes $KEPT_DESC; what upstream changed there stays as it is on \`$TARGET_BRANCH\`.$($MERGE_HISTORY && echo " The upstream commits that changed them are in the history this pull request brings; only the files are kept.")"
    echo
    if [ -n "$PORTABLE" ]; then
      echo "Kept as on \`$TARGET_BRANCH\`; port by hand what applies here:"
      echo
      printf '%s' "$PORTABLE" | awk -F'\t' '{printf "- `%s` %s\n", $NF, ($1 ~ /^A/?"(added)":$1 ~ /^D/?"(deleted)":"(modified)")}'
      echo
    fi
    if [ -n "$NOT_CARRIED" ]; then
      echo "Changed upstream, but this repository does not carry them, or does not take them from upstream (an \`ignore\` rule), so there is nothing to port:"
      echo
      printf '%s' "$NOT_CARRIED" | sed 's/^/- `/; s/$/`/'
      echo
    fi
  fi
  cat "$TMP/changeset"
  echo "<sub>Opened by \`scripts/sync-upstream.sh\`$($MERGE_HISTORY && echo ' in history mode'). It is regenerated on each run until merged. \`$SOURCE_FILE\` records the synced source.</sub>"
} > "$TMP/body"
}
pr_body

# One tracking-issue entry, the template for the issue's first post and for
# every comment after it: the sync pull request (argument 1), whether this is a
# new pull request or a regeneration of one (argument 2), the change set.
issue_entry() {
{
  if [ "${2:-new}" = update ]; then
    echo "## 🔄 Sync pull request #$1 updated: \`$SOURCE_BRANCH@$(short "$SOURCE")\`"
  else
    echo "## 🆕 Sync pull request #$1: \`$SOURCE_BRANCH@$(short "$SOURCE")\`"
  fi
  echo
  echo "| | |"
  echo "|---|---|"
  echo "| Sync pull request | #$1 |"
  echo "| Source | [\`$SOURCE_BRANCH@$(short "$SOURCE")\`]($SRC_WEB/commit/$SOURCE) |"
  echo "| Change set | [\`$(short "$BASE")...$(short "$SOURCE")\`]($SRC_WEB/compare/$BASE...$SOURCE), $NEW commit(s) |"
  echo "| Shape | $($MERGE_HISTORY && echo "merge commit, upstream history kept, one relicense commit before it (merge with a merge commit)" || echo "one commit on \`$TARGET_BRANCH\`") |"
  if [ -n "$DB_CHANGES" ]; then
    echo "| Database | 🗄️ $(echo "$DB_CHANGES" | wc -l | tr -d ' ') file(s) under \`$DB_PATH/\` changed: evaluate and run the required migration before deploying. See #$1. |"
  else
    echo "| Database | No changes under \`$DB_PATH/\` |"
  fi
  if [ -n "$BREAKING" ]; then
    echo "| Breaking changes | ⚠️ $(echo "$BREAKING" | wc -l | tr -d ' ') pull request(s) labelled \`$BREAKING_LABEL\`: review them before deploying. See #$1. |"
  else
    echo "| Breaking changes | None labelled \`$BREAKING_LABEL\` |"
  fi
  if [ -n "$CONFLICTS" ]; then
    echo "| Conflicts | ⛔ $(echo "$CONFLICTS" | wc -l | tr -d ' ') file(s), resolve on \`$SYNC_BRANCH\` |"
  fi
  echo
  cat "$TMP/changeset"
  echo "<!-- upstream-sync-pr: $1 -->"
} > "$TMP/entry"
}

# A new tracking issue: what it is for, then the first entry.
issue_body() {
  issue_entry "$1" new
  {
    echo "Tracks upstream ThunderID syncs of \`$SOURCE_BRANCH\` into \`$TARGET_BRANCH\`. Each sync pull request, and each update to one, is added as a comment. Add the \`$IN_PROGRESS_LABEL\` label to keep collecting new sync pull requests here; without it, the next sync opens a new issue. Close it when the batch is done."
    echo
    cat "$TMP/entry"
  } > "$TMP/issue"
}
ISSUE_TITLE="Upstream sync: $SOURCE_BRANCH into $TARGET_BRANCH from $(date -u +%F)"

if $DRY_RUN; then
  log "Dry run. Would push $SYNC_BRANCH -> $(short "$COMMIT"), then open or update the pull request:"
  sed 's/^/      | /' "$TMP/body"
  issue_entry "N" new
  log "and add this entry to the tracking issue (a comment, or the first post of a new issue):"
  sed 's/^/      | /' "$TMP/entry"
  summary "🧪 Dry run: would propose \`$SOURCE_BRANCH@$(short "$SOURCE")\` into \`$TARGET_BRANCH\`$([ -n "$CONFLICTS" ] && echo ' **with conflicts**'). Nothing pushed."
  exit 0
fi

# ---------------------------------------------------------------------------
# Publish. Leased on what was read at the start: a push to SYNC_BRANCH mid-run
# fails this one rather than being overwritten.
# ---------------------------------------------------------------------------
log "Pushing $SYNC_BRANCH"
git push -q --force-with-lease="$SYNC_BRANCH:$HEAD_SHA" "$REMOTE" "$COMMIT:refs/heads/$SYNC_BRANCH" \
  || fail "Push rejected, nothing changed. If it says \"stale info\", $SYNC_BRANCH moved during the run: re-run.$($MERGE_HISTORY && [ "$WORKFLOW_COMMITS" -gt 0 ] && echo " If it refuses workflow changes: $WORKFLOW_COMMITS upstream commit(s) in the range touch $WORKFLOWS_DIR/, and history mode needs a token allowed to push them (a PAT with contents and workflows write, or a GitHub App), not the built-in GITHUB_TOKEN.")"

TITLE="Sync upstream ThunderID from $SOURCE_BRANCH@$(short "$SOURCE")"
PR=$(open_pr)
[ "$PR" = unknown ] && fail "Pushed $SYNC_BRANCH, but gh could not list pull requests. Open one from $SYNC_BRANCH into $TARGET_BRANCH by hand, or fix gh auth and re-run."
if [ -z "$PR" ]; then
  DRAFT=()
  [ -n "$CONFLICTS" ] && DRAFT=(--draft)
  URL=$(gh pr create --head "$SYNC_BRANCH" --base "$TARGET_BRANCH" --title "$TITLE" --body-file "$TMP/body" ${DRAFT[@]+"${DRAFT[@]}"})
  PR=$(gh pr view "$URL" --json number --jq .number)
  log "Opened pull request #$PR"
else
  gh pr edit "$PR" --title "$TITLE" --body-file "$TMP/body" >/dev/null
  # Reflect the conflict state: draft while markers are in the tree.
  if [ -n "$CONFLICTS" ]; then
    gh pr ready "$PR" --undo >/dev/null 2>&1 || true
  else
    gh pr ready "$PR" >/dev/null 2>&1 || true
  fi
  log "Updated pull request #$PR"
fi
output pr "$PR"

# The tracking issue. A pull request it already follows gets a new comment on
# every regeneration; a new pull request joins the issue in progress, or opens
# one. Either way the pull request links the issue.
gh label create "$ISSUE_LABEL" --color 1D76DB --description "Upstream ThunderID sync tracking" >/dev/null 2>&1 || true
gh label create "$IN_PROGRESS_LABEL" --color FBCA04 --description "Work on this is in progress" >/dev/null 2>&1 || true
ISSUE=$(tracking_issue "$PR")
if [ -n "$ISSUE" ]; then
  issue_entry "$PR" update
  gh issue comment "$ISSUE" --body-file "$TMP/entry" >/dev/null
  log "Commented the update of #$PR on tracking issue #$ISSUE"
else
  ISSUE=$(in_progress_issue)
  if [ -n "$ISSUE" ]; then
    issue_entry "$PR" new
    gh issue comment "$ISSUE" --body-file "$TMP/entry" >/dev/null
    log "Added #$PR to tracking issue #$ISSUE (in progress)"
  else
    issue_body "$PR"
    ISSUE=$(gh issue create --title "$ISSUE_TITLE" --body-file "$TMP/issue" --label "$ISSUE_LABEL" | sed 's#.*/##')
    log "Opened tracking issue #$ISSUE for #$PR"
  fi
fi
pr_body "$ISSUE"
gh pr edit "$PR" --body-file "$TMP/body" >/dev/null
output issue "$ISSUE"
summary "🔄 Pull request #$PR proposes \`$SOURCE_BRANCH@$(short "$SOURCE")\` into \`$TARGET_BRANCH\`$([ -n "$CONFLICTS" ] && echo ', **conflicts, draft**')."
