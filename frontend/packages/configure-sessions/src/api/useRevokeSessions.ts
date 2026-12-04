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

import {useMutation, useQueryClient, type UseMutationResult} from '@tanstack/react-query';
import {useConfig} from '@thunderid/contexts';
import {useThunderID} from '@thunderid/react';
import SessionQueryKeys from '../constants/session-query-keys';
import type {SessionRevocationResponse, SessionRevocationTarget} from '../models/session';

/**
 * Custom hook to revoke one session, or every session of a user, through `DELETE /sessions`. The response
 * reports, for each revoked session, what revoking it did for each application. It shows no toast: the caller
 * shows that report.
 *
 * @returns TanStack Query mutation object for revoking sessions
 */
export default function useRevokeSessions(): UseMutationResult<
  SessionRevocationResponse,
  Error,
  SessionRevocationTarget
> {
  const {http} = useThunderID();
  const {getServerUrl} = useConfig();
  const queryClient: ReturnType<typeof useQueryClient> = useQueryClient();

  return useMutation<SessionRevocationResponse, Error, SessionRevocationTarget>({
    mutationFn: async (target: SessionRevocationTarget): Promise<SessionRevocationResponse> => {
      const url =
        'sessionId' in target
          ? `${getServerUrl()}/sessions/${encodeURIComponent(target.sessionId)}`
          : `${getServerUrl()}/sessions?${new URLSearchParams({userId: target.userId}).toString()}`;
      const response: {
        data?: SessionRevocationResponse | '';
      } = await http.request({
        url,
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      } as unknown as Parameters<typeof http.request>[0]);

      // A revocation that ends nothing answers 204, with no body.
      if (!response.data) {
        return {sessions: []};
      }
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({queryKey: [SessionQueryKeys.SESSIONS]}).catch(() => {
        // Ignore invalidation errors
      });
    },
  });
}
