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

import {useBaseUrlUtils} from '@docusaurus/useBaseUrl';
import React, {useEffect, useState} from 'react';
import type {ReactNode} from 'react';

interface EcosystemReleaseEntry {
  htmlUrl?: string;
  packageId: string;
  type: 'sdk' | 'sample';
}

/**
 * Props for the SampleReleaseLink component.
 */
interface SampleReleaseLinkProps {
  /**
   * The sample's path in the samples repository, which is its ID in `ecosystem-releases.json`
   * (e.g. `quickstarts/quickstart-nextjs`).
   */
  sample: string;
  /**
   * The link text.
   */
  children: ReactNode;
}

const SAMPLES_REPOSITORY = 'https://github.com/thunder-id/samples';

/**
 * Links to the latest GitHub release of a sample, from `/data/ecosystem-releases.json`. GitHub's release search
 * cannot find one sample's releases reliably, so the link goes to the release itself. Until the feed loads, or if
 * the sample has no release, it links to the sample's source in the samples repository.
 */
export default function SampleReleaseLink({sample, children}: SampleReleaseLinkProps): React.ReactElement {
  const {withBaseUrl} = useBaseUrlUtils();
  const [href, setHref] = useState(`${SAMPLES_REPOSITORY}/tree/main/${sample}`);

  useEffect(() => {
    const controller = new AbortController();
    fetch(withBaseUrl('/data/ecosystem-releases.json'), {signal: controller.signal})
      .then((response) => response.json() as Promise<{releases?: EcosystemReleaseEntry[]}>)
      .then(({releases}) => {
        const release = releases?.find((entry) => entry.type === 'sample' && entry.packageId === sample);
        if (release?.htmlUrl) setHref(release.htmlUrl);
      })
      .catch(() => {
        // Keep the link to the sample's source.
      });
    return () => controller.abort();
  }, [withBaseUrl, sample]);

  return <a href={href}>{children}</a>;
}
