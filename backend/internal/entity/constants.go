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

package entity

import (
	authnprovidercm "github.com/thunder-id/thunderid/internal/authnprovider/common"
)

// reservedSystemAttributes are the server-owned system attribute keys that survive a wholesale
// replacement of the blob. Both write paths replace it, and the services that own an entity rebuild
// it from their own model, so a key that is not listed here is dropped by an unrelated update.
var reservedSystemAttributes = []string{
	systemAttrAttributeVerification,
	authnprovidercm.SystemAttrCredentialUpdatedAt,
	authnprovidercm.SystemAttrLinkedIDs,
	authnprovidercm.SystemAttrValidUntil,
}

// maxEntityStateLength is the longest state the runtime table's STATE column holds.
const maxEntityStateLength = 50

// verificationInvalidationReason is why a write cleared a recorded verification.
type verificationInvalidationReason string

const (
	// verificationValueChanged is a write that changes the verified value.
	verificationValueChanged verificationInvalidationReason = "value_changed"
	// verificationValueRemoved is a write that removes the verified value.
	verificationValueRemoved verificationInvalidationReason = "removed"
	// verificationUserTypeChanged is a write that changes the user type.
	verificationUserTypeChanged verificationInvalidationReason = "user_type_changed"
)

// systemAttrAttributeVerification holds server-owned contact verification evidence.
const systemAttrAttributeVerification = "attributeVerification"

// AgentOwnerVerificationAttribute names an agent's owner among the entity's recorded verifications. The
// owner is a system attribute, not a schema attribute, so the name is the owner's system attribute key.
const AgentOwnerVerificationAttribute = "owner"
