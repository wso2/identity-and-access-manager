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

import {QueryClient} from '@tanstack/react-query';
import {act, renderHook, waitFor} from '@thunderid/test-utils';
import {beforeEach, describe, expect, it, vi} from 'vitest';
import useGetSessions from '../useGetSessions';
import useRevokeSessions from '../useRevokeSessions';

const mockHttpRequest = vi.fn();

vi.mock('@thunderid/react', () => ({
  useThunderID: () => ({http: {request: mockHttpRequest}}),
}));

vi.mock('@thunderid/contexts', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@thunderid/contexts')>();
  return {
    ...actual,
    useConfig: () => ({getServerUrl: () => 'https://api.test.com'}),
  };
});

describe('session APIs', () => {
  beforeEach(() => {
    mockHttpRequest.mockReset();
  });

  it('lists a user’s sessions with paging', async () => {
    const page = {totalResults: 0, startIndex: 1, count: 0, sessions: []};
    mockHttpRequest.mockResolvedValue({data: page});

    const {result} = renderHook(() => useGetSessions({userId: 'user 1'}, 10, 20));

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(page);
    expect(mockHttpRequest).toHaveBeenCalledWith(
      expect.objectContaining({
        url: 'https://api.test.com/sessions?userId=user+1&limit=10&offset=20',
        method: 'GET',
      }),
    );
  });

  it('lists an application’s sessions', async () => {
    mockHttpRequest.mockResolvedValue({data: {totalResults: 0, startIndex: 1, count: 0, sessions: []}});

    const {result} = renderHook(() => useGetSessions({appId: 'app-1'}, 10, 0));

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(mockHttpRequest).toHaveBeenCalledWith(
      expect.objectContaining({url: 'https://api.test.com/sessions?appId=app-1&limit=10&offset=0'}),
    );
  });

  it('stops re-reading the list once listing is refused', async () => {
    vi.useFakeTimers({shouldAdvanceTime: true});
    try {
      mockHttpRequest.mockRejectedValue(Object.assign(new Error('forbidden'), {response: {status: 403}}));

      const {result} = renderHook(() => useGetSessions({userId: 'user-1'}, 10, 0));

      await waitFor(() => expect(result.current.isError).toBe(true));
      const calls = mockHttpRequest.mock.calls.length;
      await vi.advanceTimersByTimeAsync(60 * 1000);
      expect(mockHttpRequest).toHaveBeenCalledTimes(calls);
    } finally {
      vi.useRealTimers();
    }
  });
  it('revokes one session by its ID and re-reads the session lists', async () => {
    const invalidate = vi.spyOn(QueryClient.prototype, 'invalidateQueries');
    const response = {sessions: []};
    mockHttpRequest.mockResolvedValue({data: response});

    const {result} = renderHook(() => useRevokeSessions());
    act(() => result.current.mutate({sessionId: 'sess/1'}));

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(response);
    expect(mockHttpRequest).toHaveBeenCalledWith(
      expect.objectContaining({url: 'https://api.test.com/sessions/sess%2F1', method: 'DELETE'}),
    );
    expect(invalidate).toHaveBeenCalledWith({queryKey: ['sessions']});
    invalidate.mockRestore();
  });

  it('reports no session when a revocation by ID answers 204', async () => {
    mockHttpRequest.mockResolvedValue({data: ''});

    const {result} = renderHook(() => useRevokeSessions());
    act(() => result.current.mutate({sessionId: 'sess-gone'}));

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual({sessions: []});
  });

  it('revokes every session of a user', async () => {
    mockHttpRequest.mockResolvedValue({data: {sessions: []}});

    const {result} = renderHook(() => useRevokeSessions());
    act(() => result.current.mutate({userId: 'user 1'}));

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(mockHttpRequest).toHaveBeenCalledWith(
      expect.objectContaining({url: 'https://api.test.com/sessions?userId=user+1', method: 'DELETE'}),
    );
  });
});
