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
import {useConfig, useToast} from '@thunderid/contexts';
import {useThunderID} from '@thunderid/react';
import {
  AdministrationFlowInput,
  readSentVerificationLink,
  startAdminInitiatedFlow,
  type HttpLike,
  type SentVerificationLink,
} from '@thunderid/utils';
import {useTranslation} from 'react-i18next';

/**
 * Variables for the send verification link mutation.
 */
export interface SendUserAttributeVerificationVariables {
  userId: string;
  attribute: string;
  /**
   * Handle of the flow to start, from the server's `adminAttributeVerificationFlow` setting.
   */
  handle: string;
}

/**
 * Sends a user a link to verify an attribute by starting the administrator-initiated verification
 * flow the server configures. The flow pauses once the link is sent, and the user finishes it from the link.
 * Failures are left to the caller to show.
 *
 * @returns TanStack Query mutation object for sending a verification link
 */
export default function useSendUserAttributeVerification(): UseMutationResult<
  SentVerificationLink,
  Error,
  SendUserAttributeVerificationVariables
> {
  const {http} = useThunderID();
  const {getServerUrl} = useConfig();
  const {t} = useTranslation('users');
  const {showToast} = useToast();

  return useMutation<SentVerificationLink, Error, SendUserAttributeVerificationVariables>({
    // Not executeAdministrationFlow: it treats INCOMPLETE as a failure, but this flow pauses once the link is sent.
    mutationFn: async ({userId, attribute, handle}): Promise<SentVerificationLink> => {
      const result = await startAdminInitiatedFlow(http as unknown as HttpLike, getServerUrl(), handle, {
        [AdministrationFlowInput.SUBJECT]: userId,
        [AdministrationFlowInput.ATTRIBUTE]: attribute,
      });

      return readSentVerificationLink(result);
    },
    onSuccess: ({maskedDestination}) => {
      showToast(
        maskedDestination
          ? t('verification.sent', 'Verification link sent to {{destination}}.', {destination: maskedDestination})
          : t('verification.sentGeneric', 'Verification link sent.'),
        'success',
      );
    },
  });
}
