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
  pythonSdkSidebar: [
    {
      type: 'doc',
      id: 'sdks-and-tools/python/overview',
    },
    {
      type: 'category',
      label: 'APIs',
      collapsed: false,
      className: 'sidebar-section-icon-apis',
      items: [
        {
          type: 'doc',
          id: 'sdks-and-tools/python/apis/async-thunderid-client',
          label: 'AsyncThunderIDClient',
        },
        {
          type: 'doc',
          id: 'sdks-and-tools/python/apis/configuration',
          label: 'Configuration',
        },
        {
          type: 'doc',
          id: 'sdks-and-tools/python/apis/models',
          label: 'Models',
        },
        {
          type: 'doc',
          id: 'sdks-and-tools/python/apis/storage',
          label: 'Storage',
        },
        {
          type: 'doc',
          id: 'sdks-and-tools/python/apis/errors',
          label: 'Errors',
        },
      ],
    },
    {
      type: 'doc',
      id: 'sdks-and-tools/python/security',
      label: 'Security and Deployment',
    },
  ],
};

export default sidebar.pythonSdkSidebar;
