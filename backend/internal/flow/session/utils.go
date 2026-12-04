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

package session

import sysutils "github.com/thunder-id/thunderid/internal/system/utils"

// toSessionResponse maps a session and its participants to the API view, filling in the resolved names, logos
// and participant categories. A value missing from displays or participantDisplays is left out.
func toSessionResponse(sess sessionDetail, displays map[string]string,
	participantDisplays map[string]participantDisplay) sessionResponse {
	participants := make([]participantResponse, 0, len(sess.Participants))
	for _, p := range sess.Participants {
		participants = append(participants, participantResponse{
			AppID:         p.AppID,
			OUID:          p.OUID,
			Type:          participantDisplays[p.AppID].category,
			AppName:       participantDisplays[p.AppID].name,
			AppLogoURL:    participantDisplays[p.AppID].logoURL,
			FirstJoinedAt: sysutils.FormatRFC3339(p.FirstJoinedAt),
			LastActiveAt:  sysutils.FormatRFC3339(p.LastActiveAt),
		})
	}
	return sessionResponse{
		ID:                 sess.SessionID,
		Type:               sess.Type,
		SubjectID:          sess.SubjectID,
		SubjectDisplayName: displays[sess.SubjectID],
		UserAgent:          sess.Properties.UserAgent,
		CreationIP:         sess.Properties.CreationIP,
		LastActiveIP:       sess.Properties.LastActiveIP,
		AuthenticatedAt:    sysutils.FormatRFC3339(sess.AuthenticatedAt),
		CreatedAt:          sysutils.FormatRFC3339(sess.CreatedAt),
		LastActiveAt:       sysutils.FormatRFC3339(sess.LastActiveAt),
		IdleExpiresAt:      sysutils.FormatRFC3339(sess.IdleExpiresAt),
		AbsoluteExpiresAt:  sysutils.FormatRFC3339(sess.AbsoluteExpiresAt),
		Participants:       participants,
	}
}

// toRevokedSessionResponse maps a session a revocation ended to the API view, as toSessionResponse does, and
// reports for each participant what ending it did to its grants and how it was asked to sign the subject out. An
// application no listener asked takes no sign-out request.
func toRevokedSessionResponse(ended endedSession, displays map[string]string,
	participantDisplays map[string]participantDisplay) sessionResponse {
	resp := toSessionResponse(ended.sessionDetail, displays, participantDisplays)
	for i, p := range ended.Participants {
		resp.Participants[i].Credentials = credentialsNoneHeld
		if ended.familiesRevoked && p.TokenFamilyID != "" {
			resp.Participants[i].Credentials = credentialsRevoked
		}
		n, asked := ended.notifications[p.AppID]
		if !asked {
			n = notification{status: NotificationStatusNotSupported}
		}
		resp.Participants[i].Notification = n.status
		resp.Participants[i].Channel = n.channel
	}
	return resp
}
