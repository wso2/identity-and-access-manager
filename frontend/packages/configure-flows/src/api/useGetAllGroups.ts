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

import {useQuery, type UseQueryResult} from '@tanstack/react-query';
import {useConfig, useProjectScope} from '@thunderid/contexts';
import {GroupQueryKeys, useThunderID, type Group, type GroupListResponse} from '@thunderid/react';
import fetchAllPages from '../utils/fetchAllPages';

/**
 * A group as the list returns it. `projectId` is absent when the group belongs to no project.
 */
type ScopedGroup = Group & {projectId?: string};

/**
 * Fetches every group, paging through the list, so a picker can offer them all by name. In a project, the project's
 * groups are fetched along with the groups that belong to no project, which a project's flow can also assign.
 *
 * @returns TanStack Query result holding all groups.
 */
export default function useGetAllGroups(): UseQueryResult<Group[]> {
  const {http} = useThunderID();
  const {getServerUrl} = useConfig();
  const {projectId} = useProjectScope();

  const fetchGroups = (scopeProjectId?: string): Promise<ScopedGroup[]> =>
    fetchAllPages<ScopedGroup>(async (limit, offset) => {
      const queryParams = new URLSearchParams({
        limit: limit.toString(),
        offset: offset.toString(),
        include: 'display',
      });
      if (scopeProjectId) {
        queryParams.append('projectId', scopeProjectId);
      }

      const response: {data: Omit<GroupListResponse, 'groups'> & {groups: ScopedGroup[]}} = await http.request({
        url: `${getServerUrl()}/groups?${queryParams.toString()}`,
        method: 'GET',
      } as unknown as Parameters<typeof http.request>[0]);

      return {items: response.data.groups, totalResults: response.data.totalResults};
    });

  return useQuery<Group[]>({
    queryKey: [GroupQueryKeys.GROUPS, 'all', {projectId}],
    queryFn: async (): Promise<Group[]> => {
      if (!projectId) {
        return fetchGroups();
      }

      const [projectGroups, groups] = await Promise.all([fetchGroups(projectId), fetchGroups()]);

      return [...projectGroups, ...groups.filter((group) => !group.projectId)];
    },
  });
}
