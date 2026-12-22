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

import {DocumentTitle} from '@thunderid/components';
import {GatewaysOverview} from '@thunderid/configure-gateways';
import {useProjectSelection} from '@thunderid/configure-projects';
import {PageContent, PageTitle, Stack} from '@wso2/oxygen-ui';
import type {JSX} from 'react';
import {useTranslation} from 'react-i18next';
import AutoDeploySwitch from '../components/AutoDeploySwitch';
import HowItWorks from '../components/HowItWorks';

/**
 * A project's gateway deployments: its versions, and the gateways they are deployed to and promoted
 * through, with every deploy and promotion scoped to the project, and how configuration moves through the gateways.
 */
export default function ProjectPipelinePage(): JSX.Element {
  const {t} = useTranslation();
  const {selectedProject: project} = useProjectSelection();
  // Where this project's pipeline is edited outside the console: its address names the project by its handle.
  const editPipelineUrl = project
    ? window.__IAM_RUNTIME_CONFIG__?.deploy?.edit_pipeline_url?.replace('{project}', encodeURIComponent(project.handle))
    : undefined;
  const title = t('home:project.pipelineTitle', 'Runtime Deployments');
  return (
    <PageContent>
      <DocumentTitle title={title} />
      <PageTitle>
        <PageTitle.Header>{title}</PageTitle.Header>
        <PageTitle.SubHeader>
          {t(
            'home:project.pipelineSubtitle',
            "Deploy this project's versions to its first runtime and promote them through the rest. Changes go live in a runtime once they are deployed there. With auto deploy on, saved changes deploy to the first runtime on their own.",
          )}
        </PageTitle.SubHeader>
      </PageTitle>
      <Stack spacing={5}>
        <GatewaysOverview editPipelineUrl={editPipelineUrl} showIntro={false} pipelineActions={<AutoDeploySwitch />} />
        <HowItWorks />
      </Stack>
    </PageContent>
  );
}
