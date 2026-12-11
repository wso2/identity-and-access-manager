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

import {useQuery, type UseQueryOptions, type UseQueryResult} from '@tanstack/react-query';
import {useConfig} from '@thunderid/contexts';
import {useThunderID} from '@thunderid/react';
import AgentQueryKeys from '../constants/agent-query-keys';
import type {Agent} from '../models/agent';

/**
 * Reads an agent. A caller that reads it alongside the page that loaded it can poll it with `refetchInterval`,
 * and skip the read on mount with `refetchOnMount`.
 */
export default function useGetAgent(
  agentId: string,
  options?: Pick<UseQueryOptions<Agent>, 'refetchInterval' | 'refetchOnMount'>,
): UseQueryResult<Agent> {
  const {http} = useThunderID();
  const {getServerUrl} = useConfig();

  return useQuery<Agent>({
    queryKey: [AgentQueryKeys.AGENT, agentId],
    queryFn: async (): Promise<Agent> => {
      const serverUrl = getServerUrl();
      const response: {data: Agent} = await http.request({
        url: `${serverUrl}/agents/${agentId}?include=display`,
        method: 'GET',
        headers: {'Content-Type': 'application/json'},
      } as unknown as Parameters<typeof http.request>[0]);

      return response.data;
    },
    enabled: Boolean(agentId),
    ...options,
  });
}
