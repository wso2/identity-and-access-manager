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

"""Rewrite the license header at the top of every file to the Choreo Labs
header for this repository.

Run from the repository root over the tracked files (or the paths given). The
rewrite is deterministic and idempotent: a second run changes nothing, and the
same input always gives the same output, so a sync can apply it to both sides
of a merge and see no header conflicts.

Two targets (--to), each the Choreo Labs copyright line followed by a notice:
  apache  the Apache 2.0 notice, for this repository, which keeps the
          Apache 2.0 license of upstream ThunderID (LICENSE, the README and
          the package.json license fields are upstream's). The default.
  eula    the Choreo Labs Software License Agreement 3.6 notice, for a
          supported distribution built from this repository.

What changes: any header this script knows, found at the top of a file, that
is not already the target: upstream ThunderID's two-line SPDX header
("Copyright <years> The ThunderID Authors" / "SPDX-License-Identifier:
Apache-2.0"), the apache header and the eula header. It is replaced in
whatever comment style the file uses (line comments keep their prefix on every
line; block comments keep their inner indent).

What does not change: author fields, third-party headers (the few WSO2 LLC
test files, vendored assets), and mentions of the old header in content, such
as the lint rule that checks it.

Usage: scripts/relicense.py [--to apache|eula] [--check] [--files-from LIST] [path ...]
  --to           the header to write, apache (default) or eula
  --check        report the files that would change and exit 1 if any, write nothing
  --files-from   read the files to rewrite from LIST, one path per line, instead
                 of asking git (the upstream sync runs this on a plain directory)
"""

import os
import re
import subprocess
import sys

YEAR = "2026"
OWNER = "Choreo Labs LLC."
DOMAIN = "https://choreolabs.com"
COPYRIGHT = f"Copyright (c) {YEAR}, {OWNER} ({DOMAIN})."
APACHE = [
    COPYRIGHT,
    "",
    "Choreo Labs licenses this file to you under the Apache License,",
    'Version 2.0 (the "License"); you may not use this file except',
    "in compliance with the License.",
    "You may obtain a copy of the License at",
    "",
    "http://www.apache.org/licenses/LICENSE-2.0",
    "",
    "Unless required by applicable law or agreed to in writing,",
    "software distributed under the License is distributed on an",
    '"AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY',
    "KIND, either express or implied. See the License for the",
    "specific language governing permissions and limitations",
    "under the License.",
]
EULA = [
    COPYRIGHT,
    "",
    "Choreo Labs LLC licenses this file to you under the Choreo Labs Software",
    "License Agreement, version 3.6 - https://wso2.com/licenses/eula/3.6",
    '("License"). You may not use this file except in compliance with the',
    "License. The terms of the License are set out in the LICENSE file at the",
    "root of this repository.",
]
HEADERS = {"apache": APACHE, "eula": EULA}

# Only the top of a file is a header. Deeper matches are content (a template
# that emits the header, a lint rule that checks it) and stay as they are.
HEADER_LINES = 25

# Tracked files never looked at.
SKIP = re.compile(
    r"(^|/)(node_modules|pnpm-lock\.yaml|go\.sum)(/|$)"
    r"|\.(png|jpe?g|gif|ico|woff2?|ttf|otf|eot|pdf|mp4|webp|zip|jar|gz|db|sqlite|cert|key|pem|p12|jks)$"
)

UPSTREAM_RE = re.compile(r"^(?P<prefix>.*?)Copyright (?:\(c\) )?\d{4}(?:-\d{4})? The ThunderID Authors[ \t]*$")
SPDX_RE = re.compile(r"^(?P<prefix>.*?)SPDX-License-Identifier: Apache-2\.0[ \t]*$")
CHOREO_RE = re.compile(r"^(?P<prefix>.*?)Copyright \(c\) \d{4}(?:-\d{4})?, " + re.escape(f"{OWNER} ({DOMAIN}).") + r"[ \t]*$")


def block_matches(lines, start, prefix, header):
    """Whether lines[start:] carry header (after its copyright line) with prefix."""
    for k, h in enumerate(header[1:], start=start + 1):
        if k >= len(lines) or lines[k].rstrip("\r\n").rstrip() != (prefix + h).rstrip():
            return False
    return True


def rewrite_header(text, to):
    """Replace the first known header in the top HEADER_LINES lines with HEADERS[to]."""
    target = HEADERS[to]
    lines = text.splitlines(keepends=True)
    for i, line in enumerate(lines[:HEADER_LINES]):
        body = line.rstrip("\r\n")
        eol = line[len(body):]
        m = UPSTREAM_RE.match(body)
        if m:
            prefix = m.group("prefix")
            end = i + 1
            if end < len(lines) and SPDX_RE.match(lines[end].rstrip("\r\n")):
                end += 1
        else:
            m = CHOREO_RE.match(body)
            if not m:
                continue
            prefix = m.group("prefix")
            known = [h for h in HEADERS.values() if block_matches(lines, i, prefix, h)]
            if not known:
                continue  # a Choreo Labs copyright line over a notice this script does not know: content, or a hand-written header
            if known[0] is target:
                return text  # already the target
            end = i + len(known[0])
        block = [(prefix + h).rstrip() + eol for h in target]
        lines[i:end] = block
        return "".join(lines)
    return text


def rewrite(path, text, to):
    return rewrite_header(text, to)


def tracked_files(paths):
    cmd = ["git", "ls-files", "-z", "--"] + (paths or [])
    out = subprocess.run(cmd, check=True, capture_output=True).stdout
    return [p.decode() for p in out.split(b"\0") if p]


def listed_files(listfile):
    with open(listfile) as fh:
        return [line.rstrip("\n") for line in fh if line.strip()]


def main(argv):
    check = "--check" in argv
    args = [a for a in argv if a != "--check"]
    to = "apache"
    if "--to" in args:
        i = args.index("--to")
        to = args[i + 1]
        del args[i:i + 2]
    if to not in HEADERS:
        print(f"--to must be one of {', '.join(HEADERS)}, not {to}", file=sys.stderr)
        return 2
    files = None
    if "--files-from" in args:
        i = args.index("--files-from")
        files = listed_files(args[i + 1])
        del args[i:i + 2]
    if files is None:
        files = tracked_files(args)
    changed = []
    for path in files:
        if SKIP.search(path) or not os.path.isfile(path) or os.path.islink(path):
            continue
        with open(path, "rb") as fh:
            raw = fh.read()
        try:
            text = raw.decode("utf-8")
        except UnicodeDecodeError:
            continue
        new = rewrite(path, text, to)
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
