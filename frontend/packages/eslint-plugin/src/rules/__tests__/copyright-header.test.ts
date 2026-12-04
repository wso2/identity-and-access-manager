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

import {Linter, RuleTester} from 'eslint';
import copyrightHeaderRule from '../copyright-header.js';

const ruleTester = new RuleTester({
  languageOptions: {
    ecmaVersion: 2020,
    sourceType: 'module',
  },
} as Linter.Config);

const VALID_COPYRIGHT = `// Copyright (c) 2026, Choreo Labs LLC. (https://choreolabs.com).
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
// under the License.`;

const LEGACY_HEADER = `/**
 * Copyright (c) 2020, Example Inc.
 *
 * Licensed under a legacy header format.
 */`;

ruleTester.run('copyright-header', copyrightHeaderRule, {
  valid: [
    {
      code: `${VALID_COPYRIGHT}

export const foo = 'bar';`,
    },
    {
      code: `${VALID_COPYRIGHT}

function hello() {
  return 'world';
}`,
    },
    {
      // The year is not validated, so historical years remain valid.
      code: `// Copyright (c) 2020, Choreo Labs LLC. (https://choreolabs.com).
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

export const foo = 'bar';`,
    },
    {
      // A supported distribution carries the Software License Agreement notice instead.
      code: `// Copyright (c) 2026, Choreo Labs LLC. (https://choreolabs.com).
//
// Choreo Labs LLC licenses this file to you under the Choreo Labs Software
// License Agreement, version 3.6 - https://wso2.com/licenses/eula/3.6
// ("License"). You may not use this file except in compliance with the
// License. The terms of the License are set out in the LICENSE file at the
// root of this repository.

export const foo = 'bar';`,
    },
  ],
  invalid: [
    {
      code: `export const foo = 'bar';`,
      output: `${VALID_COPYRIGHT}

export const foo = 'bar';`,
      errors: [
        {
          messageId: 'missingHeader',
        },
      ],
    },
    {
      // A stale header is replaced with the Choreo Labs header.
      code: `${LEGACY_HEADER}

export const foo = 'bar';`,
      output: `${VALID_COPYRIGHT}

export const foo = 'bar';`,
      errors: [
        {
          messageId: 'incorrectHeader',
        },
      ],
    },
    {
      // An unrelated leading comment is preserved; the header is inserted after it.
      code: `// Single line comment

export const foo = 'bar';`,
      output: `// Single line comment

${VALID_COPYRIGHT}

export const foo = 'bar';`,
      errors: [
        {
          messageId: 'missingHeader',
        },
      ],
    },
  ],
});
