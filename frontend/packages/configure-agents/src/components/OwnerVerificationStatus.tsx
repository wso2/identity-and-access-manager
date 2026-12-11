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

import {Chip} from '@wso2/oxygen-ui';
import {CircleCheck, Clock} from '@wso2/oxygen-ui-icons-react';
import type {JSX} from 'react';
import {useTranslation} from 'react-i18next';
import type {AgentOwner} from '../models/agent';
import {isVerifiableOwner} from '../utils/externalOwner';

interface OwnerVerificationStatusProps {
  owner?: AgentOwner;
}

/**
 * Shows whether an agent's external owner has proved control of its email address or mobile number, with the
 * date and time it did. Nothing is shown for an owner that cannot be verified, such as a local owner.
 */
export default function OwnerVerificationStatus({owner = undefined}: OwnerVerificationStatusProps): JSX.Element | null {
  const {t, i18n} = useTranslation();

  if (!owner || !isVerifiableOwner(owner)) return null;

  if (owner.verifiedAt) {
    return (
      <Chip
        size="small"
        color="success"
        variant="outlined"
        icon={<CircleCheck size={14} aria-hidden />}
        data-testid="agent-owner-verified"
        label={t('agents:owner.verification.verified', 'Verified on {{date}}', {
          date: new Date(owner.verifiedAt).toLocaleString(i18n?.language, {dateStyle: 'medium', timeStyle: 'short'}),
        })}
      />
    );
  }

  return (
    <Chip
      size="small"
      color="warning"
      variant="outlined"
      icon={<Clock size={14} aria-hidden />}
      data-testid="agent-owner-not-verified"
      label={t('agents:owner.verification.notVerified', 'Not verified')}
    />
  );
}
