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
 * Console Support Fixtures
 *
 * An independent branch off the raw Playwright base, merged in `./index.ts`
 * (same shape as `console-routes.fixture.ts`).
 *
 * - `usersApi` / `userTypesApi` / `applicationsApi` / `flowsApi` / `connectionsApi` / `agentsApi` /
 *   `organizationUnitsApi` / `sessionsApi`: the shared API helpers bound to the test's request context. `beforeAll`/`afterAll` cannot take
 *   test-scoped fixtures, so they construct `new UsersApi(request)` (etc.) themselves - same
 *   class, so no logic lives in two places.
 * - `isolatedPage`: a page in a throwaway browser context, closed on teardown. For
 *   flows that must not run inside the admin session (e.g. accepting an invite).
 */

import { test as base, type Page } from "@playwright/test";
import { UsersApi } from "../../utils/users-api";
import { UserTypesApi } from "../../utils/user-types-api";
import { ApplicationsApi } from "../../utils/applications-api";
import { FlowsApi } from "../../utils/flows-api";
import { ConnectionsApi } from "../../utils/connections-api";
import { AgentsApi } from "../../utils/agents-api";
import { OrganizationUnitsApi } from "../../utils/organization-units-api";
import { SessionsApi } from "../../utils/sessions-api";

type SupportFixtures = {
  usersApi: UsersApi;
  userTypesApi: UserTypesApi;
  applicationsApi: ApplicationsApi;
  flowsApi: FlowsApi;
  connectionsApi: ConnectionsApi;
  agentsApi: AgentsApi;
  organizationUnitsApi: OrganizationUnitsApi;
  sessionsApi: SessionsApi;
  isolatedPage: Page;
};

export const test = base.extend<SupportFixtures>({
  usersApi: async ({ request }, use) => {
    await use(new UsersApi(request));
  },

  userTypesApi: async ({ request }, use) => {
    await use(new UserTypesApi(request));
  },

  applicationsApi: async ({ request }, use) => {
    await use(new ApplicationsApi(request));
  },

  flowsApi: async ({ request }, use) => {
    await use(new FlowsApi(request));
  },

  connectionsApi: async ({ request }, use) => {
    await use(new ConnectionsApi(request));
  },

  agentsApi: async ({ request }, use) => {
    await use(new AgentsApi(request));
  },

  organizationUnitsApi: async ({ request }, use) => {
    await use(new OrganizationUnitsApi(request));
  },

  sessionsApi: async ({ request }, use) => {
    await use(new SessionsApi(request));
  },

  isolatedPage: async ({ browser }, use) => {
    // browser.newContext() does NOT inherit `use.ignoreHTTPSErrors` from playwright.config,
    // and the gate is served over HTTPS with a self-signed cert locally.
    const context = await browser.newContext({ ignoreHTTPSErrors: true });
    await use(await context.newPage());
    await context.close();
  },
});
