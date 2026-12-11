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

package resource

// The system flows this service runs, and the one the sharing service runs for it, by handle, before a change is
// written and after, and the inputs naming what they act on.
const (
	systemFlowActionDeletePre = "system-action-delete-pre"
	// systemFlowResourceServerUnsharePre revokes, in a unit a sharing change takes the resource server from, every
	// token issued there for it.
	systemFlowResourceServerUnsharePre = "system-resource-server-unshare-pre"
	// systemFlowRevocationPost follows every change whose pre flow revokes up to a cutoff, moving the
	// cutoff past the write.
	systemFlowRevocationPost      = "system-revocation-post"
	systemFlowInputResourceServer = "targetResourceServerId"
	systemFlowInputResource       = "targetResourceId"
	systemFlowInputAction         = "targetActionId"
)
