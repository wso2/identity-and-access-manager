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

import {useMutation, type UseMutationResult} from '@tanstack/react-query';
import {useConfig} from '@thunderid/contexts';
import {useThunderID} from '@thunderid/react';
import {
  AdministrationFlowInput,
  readSentVerificationLink,
  startAdminInitiatedFlow,
  type HttpLike,
  type SentVerificationLink,
} from '@thunderid/utils';

export interface SendOwnerVerificationVariables {
  agentId: string;
  /** Handle of the flow to start, from the server's `adminAgentOwnerVerificationFlow` setting. */
  handle: string;
}

/**
 * Starts the agent owner verification flow for an agent. The flow sends the agent's owner a link; the
 * owner is verified once they open it and confirm, so nothing about the agent changes here. The caller shows
 * where the link went, or the failure, where the administrator sent it from.
 */
export default function useSendOwnerVerification(): UseMutationResult<
  SentVerificationLink,
  Error,
  SendOwnerVerificationVariables
> {
  const {http} = useThunderID();
  const {getServerUrl} = useConfig();

  return useMutation<SentVerificationLink, Error, SendOwnerVerificationVariables>({
    // Not executeAdministrationFlow: it treats INCOMPLETE as a failure, but this flow pauses once the link is sent.
    mutationFn: async ({agentId, handle}: SendOwnerVerificationVariables): Promise<SentVerificationLink> => {
      const result = await startAdminInitiatedFlow(http as unknown as HttpLike, getServerUrl(), handle, {
        [AdministrationFlowInput.SUBJECT]: agentId,
      });

      return readSentVerificationLink(result);
    },
  });
}
