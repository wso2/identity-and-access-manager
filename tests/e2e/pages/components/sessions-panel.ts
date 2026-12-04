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

import { Page, Locator } from "@playwright/test";
import { UIMessages } from "../../constants/ui-messages";

const copy = UIMessages.sessions;

/**
 * The Sessions tab a user or application details page shows: the list of sessions, the revoke
 * actions, and the dialog that confirms a revocation and then reports what it did for each
 * participant. Each details page object composes one, as it does AccountStatusControls.
 */
export class SessionsPanel {
  /** Each session's header, which expands or collapses its details. */
  readonly sessions: Locator;
  readonly emptyMessage: Locator;
  readonly revokeAllButton: Locator;
  /** The button in the expanded session's details. */
  readonly revokeSessionButton: Locator;
  readonly dialog: Locator;
  readonly dialogTitle: Locator;
  /** The participants the result lists, one row each. */
  readonly resultParticipants: Locator;

  constructor(readonly page: Page) {
    const panel = page.locator('[role="tabpanel"]:not([hidden])');
    this.sessions = panel.locator("button[aria-expanded]");
    this.emptyMessage = panel.getByText(copy.empty, { exact: true });
    this.revokeAllButton = panel.getByRole("button", { name: copy.revokeAll, exact: true });
    this.revokeSessionButton = panel.getByRole("button", { name: copy.revokeSession, exact: true });
    this.dialog = page.getByRole("dialog");
    this.dialogTitle = this.dialog.locator("h2");
    this.resultParticipants = this.dialog.getByRole("list", { name: copy.result.participants }).getByRole("listitem");
  }

  /** Expand the session, unless it already is, and open its Revoke session dialog. */
  async revokeSession(index: number): Promise<void> {
    const session = this.sessions.nth(index);
    if ((await session.getAttribute("aria-expanded")) !== "true") {
      await session.click();
    }
    await this.revokeSessionButton.click();
  }

  /** Press one of the open dialog's buttons. */
  async pressDialogButton(label: string): Promise<void> {
    await this.dialog.getByRole("button", { name: label, exact: true }).click();
  }

  /** The result's row for an application or agent. */
  resultParticipant(name: string): Locator {
    return this.resultParticipants.filter({ hasText: name });
  }
}
