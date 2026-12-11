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
 * General agent constants.
 */
const AgentConstants = {
  /**
   * Fallback avatar rendered when an agent has no logo set.
   */
  DEFAULT_AVATAR: 'avatar:shape=circle,variant=anonymous_entity,content=bot_head,colors=0',
} as const;

export default AgentConstants;

/** How often the agent is read again while a sent owner verification link waits for the owner. */
export const OWNER_VERIFICATION_POLL_MS = 5000;

/** How long after a send the agent is read again on its own; after that, the administrator checks by hand. */
export const OWNER_VERIFICATION_POLL_LIMIT_MS = 10 * 60 * 1000;
