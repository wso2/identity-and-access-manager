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

import {waitFor, renderHook} from '@thunderid/test-utils';
import {FlowExecutionFailure} from '@thunderid/utils';
import {describe, it, expect, beforeEach, afterEach, vi} from 'vitest';
import useSendOwnerVerification from '../useSendOwnerVerification';

const HANDLE = 'default-admin-agent-owner-verification-flow';

vi.mock('@thunderid/react', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@thunderid/react')>()),
  useThunderID: vi.fn(),
}));

vi.mock('@thunderid/contexts', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@thunderid/contexts')>();
  return {
    ...actual,
    useConfig: vi.fn(),
  };
});

const {useThunderID} = await import('@thunderid/react');
const {useConfig} = await import('@thunderid/contexts');

describe('useSendOwnerVerification', () => {
  let mockHttpRequest: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    mockHttpRequest = vi.fn();
    vi.mocked(useThunderID).mockReturnValue({
      http: {request: mockHttpRequest},
    } as unknown as ReturnType<typeof useThunderID>);
    vi.mocked(useConfig).mockReturnValue({
      getServerUrl: () => 'https://api.test.com',
    } as ReturnType<typeof useConfig>);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('starts the configured verification flow for the agent and returns where the link went', async () => {
    mockHttpRequest.mockResolvedValueOnce({
      data: {
        flowStatus: 'INCOMPLETE',
        data: {additionalData: {channel: 'email', emailSent: 'true', maskedDestination: 'j•••@example.com'}},
      },
    });
    const {result} = renderHook(() => useSendOwnerVerification());

    result.current.mutate({agentId: 'agent-1', handle: HANDLE});

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(mockHttpRequest).toHaveBeenCalledWith(
      expect.objectContaining({
        url: 'https://api.test.com/flow/execute',
        method: 'POST',
        data: {
          flowType: 'ADMIN_INITIATED',
          handle: HANDLE,
          inputs: {subject: 'agent-1'},
          verbose: true,
        },
      }),
    );
    expect(result.current.data).toEqual({channel: 'email', maskedDestination: 'j•••@example.com'});
  });

  it('takes a link sent by SMS as sent', async () => {
    mockHttpRequest.mockResolvedValueOnce({
      data: {flowStatus: 'INCOMPLETE', data: {additionalData: {channel: 'sms', smsSent: 'true'}}},
    });
    const {result} = renderHook(() => useSendOwnerVerification());

    result.current.mutate({agentId: 'agent-1', handle: HANDLE});

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
  });

  it('reports a flow that paused without sending the link', async () => {
    mockHttpRequest.mockResolvedValueOnce({
      data: {flowStatus: 'INCOMPLETE', data: {additionalData: {channel: 'email', emailSent: 'false'}}},
    });
    const {result} = renderHook(() => useSendOwnerVerification());

    result.current.mutate({agentId: 'agent-1', handle: HANDLE});

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBeInstanceOf(FlowExecutionFailure);
  });

  it('reports a flow that paused at a step other than the sent link', async () => {
    mockHttpRequest.mockResolvedValueOnce({
      data: {flowStatus: 'INCOMPLETE', data: {additionalData: {}}},
    });
    const {result} = renderHook(() => useSendOwnerVerification());

    result.current.mutate({agentId: 'agent-1', handle: HANDLE});

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBeInstanceOf(FlowExecutionFailure);
  });

  it('reports a flow that refused to send the link', async () => {
    mockHttpRequest.mockResolvedValueOnce({
      data: {flowStatus: 'ERROR', error: {code: 'FET-1112', message: {key: 'k', defaultValue: 'Refused'}}},
    });
    const {result} = renderHook(() => useSendOwnerVerification());

    result.current.mutate({agentId: 'agent-1', handle: HANDLE});

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBeInstanceOf(FlowExecutionFailure);
    expect((result.current.error as FlowExecutionFailure).code).toBe('FET-1112');
  });

  it('reports a request that failed', async () => {
    mockHttpRequest.mockRejectedValueOnce(new Error('Network down'));
    const {result} = renderHook(() => useSendOwnerVerification());

    result.current.mutate({agentId: 'agent-1', handle: HANDLE});

    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});
