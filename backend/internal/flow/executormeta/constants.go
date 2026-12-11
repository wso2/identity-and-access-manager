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

// Package executormeta holds the runtime-free static description of the flow executors: their
// names, their modes, and the metadata catalog used to validate a flow definition. It imports no
// executor constructor, so a build that only authors and validates configuration can depend on it
// without linking the runtime services the executors need (authn, oauth, notification, session,
// and the rest).
package executormeta

// Executor name constants
const (
	ExecutorNameCredentialsAuth = "CredentialsAuthExecutor"
	ExecutorNameMagicLink       = "MagicLinkExecutor"
	// nolint:gosec // G101: This is an executor name, not a credential
	ExecutorNamePasskeyAuth                  = "PasskeyAuthExecutor"
	ExecutorNameOAuth                        = "OAuthExecutor"
	ExecutorNameOIDCAuth                     = "OIDCAuthExecutor"
	ExecutorNameGitHubAuth                   = "GithubOAuthExecutor"
	ExecutorNameGoogleAuth                   = "GoogleOIDCAuthExecutor"
	ExecutorNameOpenID4VPVerify              = "OpenID4VPVerifyExecutor"
	ExecutorNameIdentifying                  = "IdentifyingExecutor"
	ExecutorNameAuthAssert                   = "AuthAssertExecutor"
	ExecutorNameProvisioning                 = "ProvisioningExecutor"
	ExecutorNameAttributeVerification        = "AttributeVerificationExecutor"
	ExecutorNameAttributeCollect             = "AttributeCollector"
	ExecutorNameAuthorization                = "AuthorizationExecutor"
	ExecutorNamePermissionValidator          = "PermissionValidator"
	ExecutorNameOUCreation                   = "OUExecutor"
	ExecutorNameHTTPRequest                  = "HTTPRequestExecutor"
	ExecutorNameUserTypeResolver             = "UserTypeResolver"
	ExecutorNameInviteExecutor               = "InviteExecutor"
	ExecutorNameEmailExecutor                = "EmailExecutor"
	ExecutorNameCredentialSetter             = "CredentialSetter"
	ExecutorNameConsent                      = "ConsentExecutor"
	ExecutorNameOUResolver                   = "OUResolverExecutor"
	ExecutorNameOwnerResolver                = "OwnerResolver"
	ExecutorNameAgentTypeResolver            = "AgentTypeResolver"
	ExecutorNameAttributeUniquenessValidator = "AttributeUniquenessValidator"
	ExecutorNameSMSExecutor                  = "SMSExecutor"
	ExecutorNameAccountLinking               = "AccountLinkingExecutor"
	ExecutorNameSSOCheck                     = "SSOCheckExecutor"
	ExecutorNameSession                      = "SessionExecutor"
	ExecutorNameSessionSignOut               = "SessionSignOutExecutor"
	ExecutorNameOTPExecutor                  = "OTPExecutor"
	ExecutorNamePreRevocation                = "PreRevocationExecutor"
	ExecutorNameCriteriaRevocation           = "CriteriaRevocationExecutor"
	ExecutorNameSessionRevocation            = "SessionRevocationExecutor"
	ExecutorNameApplicationActionValidator   = "ApplicationActionValidator"
	ExecutorNameAccessChangeValidator        = "AccessChangeValidator"
	ExecutorNameRole                         = "RoleExecutor"
	ExecutorNameIdentityGovernance           = "IdentityGovernanceExecutor"
	ExecutorNamePreSuspend                   = "PreSuspendExecutor"
	ExecutorNameExtension                    = "ExtensionExecutor"
	ExecutorNameAuthorizationDetail          = "AuthorizationDetailExecutor"
	ExecutorNameSharing                      = "SharingExecutor"
	ExecutorNameDeviceCode                   = "DeviceCodeExecutor"
)

// Executor mode constants
const (
	ExecutorModeSend       = "send"
	ExecutorModeGenerate   = "generate"
	ExecutorModeVerify     = "verify"
	ExecutorModeIdentify   = "identify"
	ExecutorModeResolve    = "resolve"
	ExecutorModeCheckState = "check_state"

	ExecutorModeRoleAssignmentRemoval  = "role_assignment_removal"
	ExecutorModeRoleDeletion           = "role_deletion"
	ExecutorModeRolePermissionRemoval  = "role_permission_removal"
	ExecutorModeRoleSelection          = "role_selection"
	ExecutorModeRoleAssignment         = "role_assignment"
	ExecutorModeGroupDeletion          = "group_deletion"
	ExecutorModeGroupMembershipRemoval = "group_membership_removal"
	ExecutorModeActionDeletion         = "action_deletion"

	ExecutorModeRevoke              = "revoke"
	ExecutorModeAdvanceCutoff       = "advance_cutoff"
	ExecutorModeRevokeBeforeRemoval = "revoke_before_removal"

	ExecutorModeIdentityDeletion     = "identity_deletion"
	ExecutorModeClientRemoval        = "client_removal"
	ExecutorModeClientSecretRotation = "client_secret_rotation"
	ExecutorModeCredentialUpdate     = "credential_update" //nolint:gosec // executor mode
	ExecutorModeEntityUnshare        = "entity_unshare"
	ExecutorModeRoleUnshare          = "role_unshare"
	ExecutorModeMandateRemoval       = "mandated_role_removal"

	// ExecutorModeResourceServerUnshare revokes, in a unit that loses a resource server, every token issued there
	// for it.
	ExecutorModeResourceServerUnshare = "resource_server_unshare"

	ExecutorModeUnlock    = "unlock"
	ExecutorModeSuspend   = "suspend"
	ExecutorModeUnsuspend = "unsuspend"

	ExecutorModeValidate = "validate"
	ExecutorModeShare    = "share"
	ExecutorModePrepare  = "prepare"
	ExecutorModeRecord   = "record"

	ExecutorModeSet        = "set"
	ExecutorModeInvalidate = "invalidate"
)
