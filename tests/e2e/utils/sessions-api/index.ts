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
 * Sessions API Helper
 *
 * Gives a user sessions by signing them in, and reads the sessions back, for E2E setup and
 * verification.
 *
 * Used two ways, with no duplicated logic:
 * - directly (`new SessionsApi(request)`) from `beforeAll`/`afterAll`, because Playwright
 *   forbids custom test-scoped fixtures in those hooks;
 * - via the `sessionsApi` fixture inside test bodies.
 */

import type { APIRequestContext } from "@playwright/test";
import { sendOk } from "../api-request";
import { signInThroughNativeApp } from "../authentication/admin-api-auth";

export type ApiSession = {
  id: string;
  type: "SSO" | "DIRECT";
  subjectId: string;
  participants: { appId: string; appName?: string }[];
};

export class SessionsApi {
  constructor(private readonly request: APIRequestContext) {}

  /** Sign the user in through the E2E admin native app, which records a new session for them. */
  async signIn(username: string, password: string): Promise<void> {
    await signInThroughNativeApp(this.request, username, password);
  }

  /** The user's active sessions, as an administrator lists them. */
  async listForUser(userId: string): Promise<ApiSession[]> {
    const response = await sendOk(this.request, "GET", `/sessions?userId=${encodeURIComponent(userId)}`);
    const body = (await response.json()) as { sessions?: ApiSession[] };
    return body.sessions ?? [];
  }
}
