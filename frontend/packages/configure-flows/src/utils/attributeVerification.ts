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

import type {FlowNodeInput} from '../models/responses';

/**
 * The AttributeVerificationExecutor input that names what a prepare step verifies.
 */
export const ATTRIBUTE_VERIFICATION_INPUT = 'attribute';

/**
 * The value of {@link ATTRIBUTE_VERIFICATION_INPUT} that verifies an agent's external owner instead of an
 * attribute of a user. Only an administrator-initiated flow may use it, since only that flow type binds the
 * subject its caller names.
 */
export const AGENT_OWNER_ATTRIBUTE = 'owner';

/**
 * What a prepare step verifies: an agent's owner, a user attribute the step names (which the request may
 * replace unless the input is constant), or the attribute the request that starts the flow names.
 */
export type AttributeVerificationTarget =
  | {kind: 'agentOwner'}
  | {kind: 'userAttribute'; attribute: string}
  | {kind: 'requested'};

/**
 * Reads what a prepare step verifies from its executor inputs.
 *
 * @param inputs - The step's executor inputs.
 * @returns The verification target.
 */
export const getAttributeVerificationTarget = (inputs: FlowNodeInput[]): AttributeVerificationTarget => {
  const attribute = inputs.find((input) => input.identifier === ATTRIBUTE_VERIFICATION_INPUT)?.defaultValue ?? '';

  if (attribute === AGENT_OWNER_ATTRIBUTE) {
    return {kind: 'agentOwner'};
  }

  return attribute ? {kind: 'userAttribute', attribute} : {kind: 'requested'};
};

/**
 * Returns the executor inputs that make a prepare step verify the given target, keeping every other input.
 * An agent's owner is a constant input, so the request cannot turn the step to a user's attribute. A user
 * attribute keeps the input's own settings, so a constant one stays constant; one replacing the agent's owner
 * starts as a default the request can replace, as the shipped user verification flows do. Where the flow must
 * fix it, a user attribute is always constant, so a submitted value cannot change it. The requested target
 * drops the input, leaving the executor's own required input for the request to fill.
 *
 * @param inputs - The step's executor inputs.
 * @param target - What the step should verify.
 * @param fixed - Whether the flow fixes a user attribute, as every flow type but Self and Administrator-initiated
 * must.
 * @returns The new executor inputs.
 */
export const withAttributeVerificationTarget = (
  inputs: FlowNodeInput[],
  target: AttributeVerificationTarget,
  fixed = false,
): FlowNodeInput[] => {
  // Every attribute input is replaced, so a definition with more than one cannot keep a stale target.
  const current = inputs.find((input) => input.identifier === ATTRIBUTE_VERIFICATION_INPUT);
  const others = inputs.filter((input) => input.identifier !== ATTRIBUTE_VERIFICATION_INPUT);

  if (target.kind === 'requested') {
    return others;
  }

  // A user attribute named owner is read back as the agent owner, so it is written as one: constant.
  if (target.kind === 'agentOwner' || target.attribute === AGENT_OWNER_ATTRIBUTE) {
    return [
      ...others,
      {
        identifier: ATTRIBUTE_VERIFICATION_INPUT,
        type: 'TEXT_INPUT',
        required: true,
        defaultValue: AGENT_OWNER_ATTRIBUTE,
        constant: true,
      },
    ];
  }

  const base: FlowNodeInput =
    current && current.defaultValue !== AGENT_OWNER_ATTRIBUTE
      ? current
      : {identifier: ATTRIBUTE_VERIFICATION_INPUT, type: 'TEXT_INPUT', required: true};

  return [...others, {...base, defaultValue: target.attribute, ...(fixed ? {constant: true} : {})}];
};
