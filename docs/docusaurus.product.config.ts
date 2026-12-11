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

export interface DocusaurusProductConfig {
  project: {
    emoji: string;
    name: string;
    /** Lowercase identifier for commands, hostnames and resource names ({{productSlug}}). */
    slug: string;
    description: string;
    source: {
      github: {
        name: string;
        fullName: string;
        url: string;
        issuesUrl: string;
        releasesUrl: string;
        editUrls: {
          content: string;
        };
        owner: {
          name: string;
        };
      };
    };
  };
  postman: {
    collection: {
      output: string;
    };
  };
  documentation: {
    versioning: {
      enabled: boolean;
    };
    deployment: {
      production: {
        baseUrl: string;
        url: string;
      };
    };
  };
  local: {
    consoleUrl: string;
    samples: {
      wayfinderUrl: string;
      wayfinderMailUrl: string;
    };
  };
}

const DocusaurusProductConfig = {
  project: {
    emoji: '⚡',
    name: 'Choreo Identity and Access Manager',
    slug: 'thunderid',
    description: 'Open Source Auth for Modern Apps and AI Agents',
    source: {
      github: {
        name: 'identity-and-access-manager',
        fullName: 'wso2/identity-and-access-manager',
        url: 'https://github.com/wso2/identity-and-access-manager',
        issuesUrl: 'https://github.com/wso2/identity-and-access-manager/issues',
        releasesUrl: 'https://github.com/wso2/identity-and-access-manager/releases',
        editUrls: {
          content: 'https://github.com/wso2/identity-and-access-manager/tree/main/docs/',
        },
        owner: {
          name: 'wso2',
        },
      },
    },
  },
  postman: {
    collection: {
      output: 'thunderid-api-postman-collection.json',
    },
  },
  documentation: {
    versioning: {
      enabled: true,
    },
    deployment: {
      production: {
        baseUrl: '',
        url: 'https://thunderid.dev',
      },
    },
  },
  local: {
    consoleUrl: 'https://localhost:8090/console',
    samples: {
      wayfinderUrl: 'http://localhost:5173',
      wayfinderMailUrl: 'http://localhost:8788',
    },
  },
};

export default DocusaurusProductConfig;
