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

import type {JSX, SVGProps} from 'react';
import {splitLabel, type LabelBreak} from '@site/src/utils/svgLabel';

type SvgLabelLinesProps = Omit<SVGProps<SVGTextElement>, 'x' | 'y'> & {
  label: string;
  x: number;
  /** Baseline of the line the label sits on when it fits on one line. */
  y: number;
  lineHeight: number;
  /**
   * Which way extra lines go: `up` keeps the last line on `y`, `down` keeps the
   * first line on `y`, `center` splits the difference.
   */
  grow?: 'up' | 'down' | 'center';
  maxChars?: number;
  breakAt?: LabelBreak;
};

export default function SvgLabelLines({
  label,
  x,
  y,
  lineHeight,
  grow = 'up',
  maxChars = 22,
  breakAt = 'ampersand',
  ...textProps
}: SvgLabelLinesProps): JSX.Element {
  const lines = splitLabel(label, maxChars, breakAt);
  const extra = (lines.length - 1) * lineHeight;
  const firstY = grow === 'down' ? y : grow === 'center' ? y - extra / 2 : y - extra;
  return (
    <text x={x} y={firstY} {...textProps}>
      {lines.map((line, i) => (
        <tspan key={line} x={x} dy={i === 0 ? 0 : lineHeight}>
          {line}
        </tspan>
      ))}
    </text>
  );
}
