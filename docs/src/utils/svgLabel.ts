// Copyright (c) 2026, Choreo Labs LLC. (https://choreolabs.com).
//
// Choreo Labs licenses this file to you under the Apache License,
// Version 2.0 (the "License"); you may not use this file except
// in compliance with the License.
// You may obtain a copy of the License at
//
// http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing,
// software distributed under the License is distributed on an
// "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
// KIND, either express or implied. See the License for the
// specific language governing permissions and limitations
// under the License.

export type LabelBreak = 'ampersand' | 'last-word';

/**
 * Splits a label into at most two lines so it fits a fixed-width SVG box.
 *
 * The hand-drawn diagrams size their boxes for a short product name. A label
 * longer than `maxChars` breaks before " & " when it has one, otherwise at the
 * space nearest the middle ("Choreo Identity" / "and Access Manager"). A box wide
 * enough for a longer first line can pass `breakAt: 'last-word'` to move only the
 * final word down ("Choreo Identity and Access" / "Manager"). A label that fits
 * stays on one line, so a short name renders exactly as before.
 */
export function splitLabel(label: string, maxChars = 22, breakAt: LabelBreak = 'ampersand'): string[] {
  if (label.length <= maxChars) return [label];
  if (breakAt === 'last-word') {
    const last = label.lastIndexOf(' ');
    if (last > 0) return [label.slice(0, last), label.slice(last + 1)];
  }
  const amp = label.indexOf(' & ');
  if (amp > 0) return [label.slice(0, amp), label.slice(amp + 1)];
  const mid = label.length / 2;
  let best = -1;
  for (let i = 0; i < label.length; i += 1) {
    if (label[i] === ' ' && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i;
  }
  return best < 0 ? [label] : [label.slice(0, best), label.slice(best + 1)];
}

/** Number of pixels a wrapped label adds below `y` for the given `grow`. */
export function labelOffsetBelow(
  label: string,
  lineHeight: number,
  grow: 'up' | 'down' | 'center',
  maxChars = 22,
  breakAt: LabelBreak = 'ampersand',
): number {
  const extra = (splitLabel(label, maxChars, breakAt).length - 1) * lineHeight;
  if (grow === 'down') return extra;
  if (grow === 'center') return extra / 2;
  return 0;
}
