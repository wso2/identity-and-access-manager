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

/**
 * Console Combined Fixture
 *
 * Merges routes and POM fixtures into a single test export.
 * Use this as the primary import for tests.
 */

import { mergeTests } from "@playwright/test";
import { test as routesTest, routes, ConsoleRoutes } from "./console-routes.fixture";
import { test as pomTest } from "./console-pom.fixture";
import { test as supportTest } from "./console-support.fixture";

/**
 * Combined test fixture.
 * Note: pomTest already extends auth fixture, so authentication fixtures are included here.
 */
export const test = mergeTests(routesTest, pomTest, supportTest);
export const setup = test;

export { expect } from "@playwright/test";
export { routes, ConsoleRoutes };

// Re-export page objects
export { ConsoleSigninPage } from "../../pages/authentication";
export { UsersPage, type UserFormData } from "../../pages/user-management";
export { AgentOnboardingPage, AgentDetailsPage } from "../../pages/agents";

// Re-export API helpers so hooks can construct them without reaching into utils/
export { UsersApi, type ApiUser, type ApiSharingPolicy } from "../../utils/users-api";
export { OrganizationUnitsApi, type ApiOrganizationUnit } from "../../utils/organization-units-api";
export { type ApiAccessStatus } from "../../utils/api-request";
export { UserTypesApi, type ApiUserType } from "../../utils/user-types-api";
export { ApplicationsApi, type ApiApplication } from "../../utils/applications-api";
export { FlowsApi, type ApiFlow } from "../../utils/flows-api";
export { ConnectionsApi, type ApiConnection } from "../../utils/connections-api";
export { AgentsApi, type ApiAgent } from "../../utils/agents-api";
export { SessionsApi, type ApiSession } from "../../utils/sessions-api";
