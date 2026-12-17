#!/usr/bin/env python3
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

"""Rewrite the upstream ThunderID product name in the docs site to ours.

Run from the repository root over the tracked files (or the paths given). The
rewrite is deterministic and idempotent, like scripts/relicense.py: the
upstream sync applies it to both sides of each upstream change, so a page
upstream edits merges without conflicting on the name, and a page upstream
adds arrives already renamed. `--check` over the whole tree reports nothing
on a branch that carries the rebrand.

Scope: the docs site's pages and components (SCOPE below). What changes:
  - "ThunderID gateway" becomes the Data Plane, and every other standalone
    "ThunderID" becomes PRODUCT_NAME;
  - links to the upstream repository, and to its releases page, point at ours
    (REPO_URL), and a clone of it changes into our directory;
  - the server's startup log line reads the server's own product name;
  - what links to parts of the site this one does not carry goes: an "Ask the
    community" button, a sentence linking to the community or blog pages, and
    the sidebar items DROP_LINES names.

What does not change: identifiers and package names (ThunderIDProvider,
@thunderid/..., thunderid), comments in code files, the Swift module name
(`ThunderID`, import ThunderID, pod 'ThunderID', and the iOS pages' package
name), log prefixes such as [ThunderID], ASCII box diagrams, and the upstream
products KEEP lists.

Usage: scripts/rebrand.py [--check] [--files-from LIST] [path ...]
  --check        report the files that would change and exit 1 if any, write nothing
  --files-from   read the files to rewrite from LIST, one path per line, instead
                 of asking git (the upstream sync runs this on a plain directory)
"""

import os
import re
import subprocess
import sys

PRODUCT_NAME = "Choreo Identity and Access Manager"
DATA_PLANE = f"{PRODUCT_NAME} Data Plane"
# server.product_name's default, as the server prints it at startup.
SERVER_NAME = "Choreo Identity & Access Management"
REPO_URL = "https://github.com/wso2/identity-and-access-manager"
REPO_DIR = "identity-and-access-manager"

SCOPE = re.compile(
    r"^docs/(?:content|src|i18n/en-US|versioned_docs|versioned_sidebars)/"
    r"|^docs/sidebars\.ts$"
)
EXTENSIONS = (".md", ".mdx", ".ts", ".tsx", ".js", ".mjs", ".json", ".yaml", ".yml", ".txt", ".css")
CODE_EXTENSIONS = (".ts", ".tsx", ".js", ".mjs", ".css")

# Upstream products we document under their own names.
KEEP = ("ThunderID Middleware", "ThunderID Skills")
# Per page: phrases that name an upstream package, not the product.
KEEP_IN = (
    (re.compile(r"/sdks-and-tools/ios/"), ("name: ThunderID", 'value: "ThunderID"', "includes ThunderID automatically")),
)
# Lines removed, per file: sidebar items for pages this site does not list.
DROP_LINES = (
    (re.compile(r"^docs/sidebars\.ts$"), re.compile(r"id: 'getting-started/get-thunderid'")),
)

NAME_RE = re.compile(r"(?<![A-Za-z0-9_$@/.\-\[])ThunderID(?![A-Za-z0-9_$/])")
# A Mermaid node label, T1[ThunderID]: the one bracketed name that is prose.
NODE_RE = re.compile(r"(?<=[A-Za-z0-9_]\[)ThunderID(?=\])")
GATEWAY_RE = re.compile(r"(?<![A-Za-z0-9_$@/.\-\[])ThunderID [Gg]ateway(?![A-Za-z0-9_$/])")
REPO_RE = re.compile(r"https://github\.com/thunder-id/thunderid(?![A-Za-z0-9_-])")
CLONE_DIR_RE = re.compile(r"^(\s*)cd thunderid\s*$")
RELEASES_RE = re.compile(r"""(?<=["'(])/releases/?(?=["')#])""")
# A sentence that links to the community or blog pages, which this site drops.
DEAD_LINK_SENTENCE_RE = re.compile(r"(?:^|(?<=\.))\s*[^.\n]*\]\(/(?:community|blog)/[^)]*\)[^.\n]*\.")
# A YAML list item for the "Ask the community" button, with its fields.
COMMUNITY_BUTTON_RE = re.compile(r"^([ \t]*)- label: Ask the community\n(?:\1[ \t]+\S.*\n)*", re.M)
SERVER_LOG = ('"msg":"ThunderID Server started"', f'"msg":"{SERVER_NAME} Server started"')
BOX_CHARS = "│└┌┐┘"


def keep_line(line):
    return (
        "import ThunderID" in line
        or "pod 'ThunderID'" in line
        or "[ThunderID] useThunderID()" in line
        or any(c in line for c in BOX_CHARS)
    )


def is_comment(line, start, ext):
    if ext not in CODE_EXTENSIONS:
        return False
    if line.lstrip().startswith(("//", "*", "/*", "{/*")):
        return True
    pre = line[:start]
    trailing = "//" in pre and "http" not in pre.split("//")[0][-6:] and not re.search(r"['\"`][^'\"`]*//", pre)
    return trailing or "/*" in pre


def rename(line, ext, keep):
    if keep_line(line):
        return line
    protected = [(m.start(), m.end()) for k in keep for m in re.finditer(re.escape(k), line)]

    def sub(new):
        def repl(m):
            if any(s <= m.start() < e for s, e in protected) or is_comment(line, m.start(), ext):
                return m.group(0)
            if line[m.start() - 1:m.start()] == "`" and line[m.end():m.end() + 1] == "`":
                return m.group(0)
            return new
        return repl

    out = GATEWAY_RE.sub(sub(DATA_PLANE), line)
    if out != line:
        return out
    out = NODE_RE.sub(PRODUCT_NAME, line)
    return NAME_RE.sub(sub(PRODUCT_NAME), out)


def rewrite(path, text):
    ext = os.path.splitext(path)[1]
    keep = KEEP + tuple(k for where, phrases in KEEP_IN if where.search(path) for k in phrases)
    drop = [line_re for where, line_re in DROP_LINES if where.search(path)]
    text = COMMUNITY_BUTTON_RE.sub("", text)
    lines = []
    for line in text.split("\n"):
        if any(d.search(line) for d in drop):
            continue
        if SERVER_LOG[0] in line:
            lines.append(line.replace(*SERVER_LOG))
            continue
        if "](/community/" in line or "](/blog/" in line:
            cut = DEAD_LINK_SENTENCE_RE.sub("", line)
            if cut != line and cut.strip() in ("", "-", "*"):
                continue
            line = cut
        line = REPO_RE.sub(REPO_URL, line)
        line = RELEASES_RE.sub(f"{REPO_URL}/releases", line)
        line = CLONE_DIR_RE.sub(rf"\1cd {REPO_DIR}", line)
        lines.append(rename(line, ext, keep))
    return "\n".join(lines)


def in_scope(path):
    return bool(SCOPE.search(path)) and path.endswith(EXTENSIONS) and "/node_modules/" not in path


def tracked_files(paths):
    cmd = ["git", "ls-files", "-z", "--"] + (paths or ["docs"])
    out = subprocess.run(cmd, check=True, capture_output=True).stdout
    return [p.decode() for p in out.split(b"\0") if p]


def listed_files(listfile):
    with open(listfile) as fh:
        return [line.rstrip("\n") for line in fh if line.strip()]


def main(argv):
    check = "--check" in argv
    args = [a for a in argv if a != "--check"]
    files = None
    if "--files-from" in args:
        i = args.index("--files-from")
        files = listed_files(args[i + 1])
        del args[i:i + 2]
    if files is None:
        files = tracked_files(args)
    changed = []
    for path in files:
        if not in_scope(path) or not os.path.isfile(path) or os.path.islink(path):
            continue
        with open(path, "rb") as fh:
            raw = fh.read()
        try:
            text = raw.decode("utf-8")
        except UnicodeDecodeError:
            continue
        new = rewrite(path, text)
        if new == text:
            continue
        changed.append(path)
        if not check:
            with open(path, "wb") as fh:
                fh.write(new.encode("utf-8"))
    for path in changed:
        print(path)
    print(f"{'would change' if check else 'changed'} {len(changed)} files", file=sys.stderr)
    return 1 if (check and changed) else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
