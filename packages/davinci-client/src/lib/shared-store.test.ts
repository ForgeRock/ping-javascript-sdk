/*
 * Copyright (c) 2025 - 2026 Ping Identity Corporation. All rights reserved.
 *
 * This software may be modified and distributed under the terms
 * of the MIT license. See the LICENSE file for details.
 */

import { createSdkStore, getClientForReducerPath } from '@forgerock/sdk-store';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { davinci } from './client.store.js';

const wellknown = 'https://example.pingone.com/test-env/as/.well-known/openid-configuration';
const config = {
  clientId: 'test-client-id',
  redirectUri: 'http://localhost/callback',
  serverConfig: { wellknown },
};

function mockDiscoveryRequest() {
  return vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response(
      JSON.stringify({
        issuer: 'https://example.pingone.com/test-env/as',
        authorization_endpoint: 'https://example.pingone.com/test-env/as/authorize',
        token_endpoint: 'https://example.pingone.com/test-env/as/token',
        userinfo_endpoint: 'https://example.pingone.com/test-env/as/userinfo',
        jwks_uri: 'https://example.pingone.com/test-env/as/jwks',
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } },
    ),
  );
}

describe('davinci shared-store initialization', () => {
  beforeEach(() => {
    vi.spyOn(Storage.prototype, 'getItem').mockReturnValue(null);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('does not register the client when discovery fails and allows a retry', async () => {
    // Arrange: reject only the first discovery request.
    const sharedStore = createSdkStore();
    const fetchMock = mockDiscoveryRequest();
    fetchMock.mockResolvedValueOnce(new Response('discovery failed', { status: 500 }));

    // Act: the first initialization fails, then a retry succeeds on the same store.
    await expect(davinci({ config, store: sharedStore })).rejects.toThrow();
    expect(getClientForReducerPath(sharedStore, 'davinci')).toBeUndefined();
    const client = await davinci({ config, store: sharedStore });

    // Assert: failure left no registration, so the retry was not rejected as a duplicate.
    expect(getClientForReducerPath(sharedStore, 'davinci')).toBeDefined();
    expect(client).toHaveProperty('flow');
  });
});
