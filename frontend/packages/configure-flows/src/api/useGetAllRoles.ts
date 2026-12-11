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
import {RoleQueryKeys, useThunderID, type RoleListResponse, type RoleSummary} from '@thunderid/react';
import fetchAllPages from '../utils/fetchAllPages';

/**
 * A role as the list returns it. `projectId` is absent when the role belongs to no project.
 */
type ScopedRole = RoleSummary & {projectId?: string};

/**
 * Fetches every role, paging through the list, so a picker can offer them all by name. In a project, the project's
 * roles are fetched along with the roles that belong to no project, which a project's flow can also assign.
 *
 * @returns TanStack Query result holding all roles.
 */
export default function useGetAllRoles(): UseQueryResult<RoleSummary[]> {
  const {http} = useThunderID();
  const {getServerUrl} = useConfig();
  const {projectId} = useProjectScope();

  const fetchRoles = (scopeProjectId?: string): Promise<ScopedRole[]> =>
    fetchAllPages<ScopedRole>(async (limit, offset) => {
      const queryParams = new URLSearchParams({
        limit: limit.toString(),
        offset: offset.toString(),
        include: 'display',
      });
      if (scopeProjectId) {
        queryParams.append('projectId', scopeProjectId);
      }

      const response: {data: Omit<RoleListResponse, 'roles'> & {roles: ScopedRole[]}} = await http.request({
        url: `${getServerUrl()}/roles?${queryParams.toString()}`,
        method: 'GET',
      } as unknown as Parameters<typeof http.request>[0]);

      return {items: response.data.roles, totalResults: response.data.totalResults};
    });

  return useQuery<RoleSummary[]>({
    queryKey: [RoleQueryKeys.ROLES, 'all', {projectId}],
    queryFn: async (): Promise<RoleSummary[]> => {
      if (!projectId) {
        return fetchRoles();
      }

      const [projectRoles, roles] = await Promise.all([fetchRoles(projectId), fetchRoles()]);

      return [...projectRoles, ...roles.filter((role) => !role.projectId)];
    },
  });
}
