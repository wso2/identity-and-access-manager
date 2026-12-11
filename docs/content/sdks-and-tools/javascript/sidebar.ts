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

import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

const sidebar: SidebarsConfig = {
  javascriptSdkSidebar: [
    {
      type: 'doc',
      id: 'sdks-and-tools/javascript/overview',
    },
    {
      type: 'category',
      label: 'Core APIs',
      collapsed: false,
      items: [
        {
          type: 'doc',
          id: 'sdks-and-tools/javascript/apis/thunderid-javascript-client',
          label: 'ThunderIDJavaScriptClient',
        },
        {
          type: 'doc',
          id: 'sdks-and-tools/javascript/apis/configuration',
          label: 'Configuration',
        },
        {
          type: 'doc',
          id: 'sdks-and-tools/javascript/apis/http-client',
          label: 'HttpClient',
        },
        {
          type: 'doc',
          id: 'sdks-and-tools/javascript/apis/storage-manager',
          label: 'StorageManager',
        },
      ],
    },
    {
      type: 'category',
      label: 'Auth Flow Functions',
      collapsed: false,
      items: [
        {
          type: 'category',
          label: 'V1 Flows',
          collapsed: true,
          items: [
            {
              type: 'doc',
              id: 'sdks-and-tools/javascript/apis/flows/embedded-sign-in-flow',
              label: 'Embedded Sign-In Flow',
            },
            {
              type: 'doc',
              id: 'sdks-and-tools/javascript/apis/flows/embedded-sign-up-flow',
              label: 'Embedded Sign-Up Flow',
            },
          ],
        },
        {
          type: 'category',
          label: 'V2 Flows',
          collapsed: false,
          items: [
            {
              type: 'doc',
              id: 'sdks-and-tools/javascript/apis/flows/embedded-sign-in-flow-v2',
              label: 'Sign-In Flow',
            },
            {
              type: 'doc',
              id: 'sdks-and-tools/javascript/apis/flows/embedded-sign-up-flow-v2',
              label: 'Sign-Up Flow',
            },
            {
              type: 'doc',
              id: 'sdks-and-tools/javascript/apis/flows/embedded-recovery-flow-v2',
              label: 'Recovery Flow',
            },
            {
              type: 'doc',
              id: 'sdks-and-tools/javascript/apis/flows/embedded-onboarding-flow-v2',
              label: 'User Onboarding Flow',
            },
            {
              type: 'doc',
              id: 'sdks-and-tools/javascript/apis/flows/flow-meta-v2',
              label: 'Flow Meta',
            },
          ],
        },
      ],
    },
    {
      type: 'category',
      label: 'User & Profile',
      collapsed: false,
      items: [
        {
          type: 'doc',
          id: 'sdks-and-tools/javascript/apis/user/user-profile',
          label: 'User Profile',
        },
        {
          type: 'doc',
          id: 'sdks-and-tools/javascript/apis/user/schemas',
          label: 'User Schemas',
        },
      ],
    },
    {
      type: 'doc',
      id: 'sdks-and-tools/javascript/apis/management',
      label: 'Management',
    },
    {
      type: 'doc',
      id: 'sdks-and-tools/javascript/apis/flow-variables',
      label: 'Flow Variables',
    },
    {
      type: 'category',
      label: 'Branding & Theme',
      collapsed: true,
      items: [
        {
          type: 'doc',
          id: 'sdks-and-tools/javascript/apis/branding',
          label: 'Branding',
        },
        {
          type: 'doc',
          id: 'sdks-and-tools/javascript/apis/theme',
          label: 'Theme',
        },
      ],
    },
    {
      type: 'doc',
      id: 'sdks-and-tools/javascript/apis/i18n',
      label: 'Internationalization',
    },
    {
      type: 'doc',
      id: 'sdks-and-tools/javascript/apis/errors',
      label: 'Errors',
    },
    {
      type: 'doc',
      id: 'sdks-and-tools/javascript/apis/utilities',
      label: 'Utilities',
    },
  ],
};

export default sidebar.javascriptSdkSidebar;
