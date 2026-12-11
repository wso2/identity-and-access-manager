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

import {DefaultTheme} from '@thunderid/design';
import {createOxygenTheme} from '@wso2/oxygen-ui';

/**
 * The Choreo Labs colour palette, as identity-platform-cloud's documentation uses through Oxygen UI's
 * ChoreoLabsTheme. The Oxygen UI version this repository pins no longer ships that theme, so its
 * palette is applied over the default theme here.
 */
const colors = {
  signal: '#FF4600',
  // Signal is below 4.5:1 as text on light surfaces, so orange text there uses Burn.
  burn: '#C43300',
  midnightInk: '#0B1633',
  blackout: '#050A1C',
  cobalt: '#1F4FFF',
  slate: '#5A6072',
  paper: '#F4F6FA',
  white: '#FFFFFF',
};

const ChoreoLabsPaletteTheme = createOxygenTheme(
  {
    colorSchemes: {
      light: {
        palette: {
          primary: {main: colors.signal, dark: colors.burn, contrastText: colors.midnightInk},
          secondary: {main: '#e8e8e8'},
          info: {main: colors.cobalt, contrastText: colors.white},
          background: {default: colors.paper, paper: '#ffffffc5', acrylic: '#ffffff40'},
          text: {primary: colors.midnightInk, secondary: colors.slate},
          divider: '#00000012',
        },
      },
      dark: {
        palette: {
          primary: {main: colors.signal, dark: colors.burn, contrastText: colors.midnightInk},
          secondary: {main: '#3c3c3c'},
          info: {main: colors.cobalt, contrastText: colors.white},
          background: {default: colors.blackout, paper: `${colors.midnightInk}c5`, acrylic: `${colors.midnightInk}40`},
          text: {primary: colors.white, secondary: '#D0D3E2'},
          divider: '#ffffff16',
        },
      },
    },
  },
  DefaultTheme,
);

export default ChoreoLabsPaletteTheme;
