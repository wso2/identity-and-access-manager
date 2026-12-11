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

// Classname Utilities
export {default as cn, setCnPrefix, getCnPrefix} from './classnames/cn';

// String Operations
export {default as generateHandle} from './string/generateHandle';
export {default as getUserTypeLabel} from './string/getUserTypeLabel';
export {default as generateRandomHumanReadableIdentifiers} from './string/generateRandomHumanReadableIdentifiers';
export {default as kebabCase} from './string/kebabCase';

// Path Operations
export {default as isAbsoluteUrl} from './path/isAbsoluteUrl';
export {default as isRelativeUrl} from './path/isRelativeUrl';

// Object Operations
export {default as isEmpty} from './object/isEmpty';
export {default as isEqual} from './object/isEqual';
export {default as isEqualIgnoringEmpty} from './object/isEqualIgnoringEmpty';
export {default as isPlainObject} from './object/isPlainObject';
export {default as merge} from './object/merge';

// Date Operations
export {default as formatRelativeTime} from './date/formatRelativeTime';

// Error Utilities
export {default as getErrorMessage} from './error/getErrorMessage';
export {default as isForbidden} from './error/isForbidden';

// Template Pattern Utilities
export {default as isI18nTemplatePattern, I18N_PATTERN, I18N_KEY_PATTERN} from './template/isI18nTemplatePattern';
export {default as isMetaTemplatePattern, META_PATTERN, META_KEY_PATTERN} from './template/isMetaTemplatePattern';
export {default as containsMetaTemplate, replaceMetaTemplate} from './template/containsMetaTemplate';
export {
  default as parseTemplateLiteral,
  TEMPLATE_LITERAL_REGEX,
  FUNCTION_CALL_REGEX,
  TemplateLiteralType,
} from './template/parseTemplateLiteral';
export type {TemplateLiteralResult, TemplateLiteralHandlers} from './template/parseTemplateLiteral';

// Validation
export {EMAIL_REGEX} from './validation/emailRegex';
export {
  CONTACT_ATTRIBUTE_REGEX,
  CONTACT_ATTRIBUTE_TYPES,
  getContactTypesMissingRegex,
  isContactAttributeType,
  resolveAttributeRegex,
} from './validation/contactAttribute';
export type {ContactAttributeType} from './validation/contactAttribute';

// Entity Type Schemas
export {isHiddenOnCreate} from './schema/attributeDisplay';
export type {AttributeDisplay} from './schema/attributeDisplay';
export {default as orderAttributes} from './schema/orderAttributes';

// Administration Flows
export {
  ADMINISTRATION_FLOW_TYPE,
  ADMIN_INITIATED_FLOW_TYPE,
  AdministrationFlowConfigKey,
  AdministrationFlowData,
  AdministrationFlowInput,
  FLOW_PAGE_SIZE,
  FlowExecutionFailure,
  FlowStatus,
  executeAdministrationFlow,
  findAdministrationFlowId,
  resolveAdministrationFlowHandle,
  resolveAdministrationFlowHandles,
  resolveAdministrationFlowId,
  resolveAdministrationFlows,
  readSentVerificationLink,
  runAdministrationFlow,
  startAdminInitiatedFlow,
} from './flow/administrationFlow';
export type {
  AdministrationFlowConfig,
  AdministrationFlowConfigKeyValue,
  BasicFlowSummary,
  FlowExecutionError,
  FlowExecutionResponse,
  FlowI18nMessage,
  FlowListResponse,
  HttpLike,
  SentVerificationLink,
  ServerConfigLayers,
} from './flow/administrationFlow';
