/*
 * Copyright (c) 2025 - 2026 Ping Identity Corporation. All rights reserved.
 *
 * This software may be modified and distributed under the terms
 * of the MIT license. See the LICENSE file for details.
 */

import { createSdkStore, getClientForReducerPath } from '@forgerock/sdk-store';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { journey } from './client.store.js';

const wellknown = 'https://test.com/am/oauth2/realms/root/.well-known/openid-configuration';
const config = { serverConfig: { wellknown } };

vi.mock('@forgerock/storage', () => ({
  createStorage: vi.fn(() => ({ get: vi.fn(), set: vi.fn(), remove: vi.fn() })),
}));

describe('journey shared-store initialization', () => {
  beforeEach(() => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(
      async () =>
        new Response(
          JSON.stringify({
            issuer: 'https://test.com/am/oauth2/realms/root',
            authorization_endpoint: 'https://test.com/am/oauth2/realms/root/authorize',
            token_endpoint: 'https://test.com/am/oauth2/realms/root/access_token',
            userinfo_endpoint: 'https://test.com/am/oauth2/realms/root/userinfo',
            jwks_uri: 'https://test.com/am/oauth2/realms/root/connect/jwk_uri',
            end_session_endpoint: 'https://test.com/am/oauth2/realms/root/connect/endSession',
            revocation_endpoint: 'https://test.com/am/oauth2/realms/root/token/revoke',
            introspection_endpoint: 'https://test.com/am/oauth2/realms/root/introspect',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
    );
  });

  it('does not register the client when discovery fails and allows a retry', async () => {
    // Arrange: reject only the first discovery request.
    const sharedStore = createSdkStore();
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response('discovery failed', { status: 500 }),
    );

    // Act: the first initialization fails, then a retry succeeds on the same store.
    await expect(journey({ config, store: sharedStore })).rejects.toThrow();
    expect(getClientForReducerPath(sharedStore, 'journeyReducer')).toBeUndefined();
    const client = await journey({ config, store: sharedStore });

    // Assert: failure left no registration, so the retry was not rejected as a duplicate.
    expect(getClientForReducerPath(sharedStore, 'journeyReducer')).toBeDefined();
    expect(client).not.toHaveProperty('error');
  });

  it('does not register the client when the discovery response is not from AM', async () => {
    // Arrange: return valid OIDC discovery that cannot become AM server configuration.
    const sharedStore = createSdkStore();
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          issuer: 'https://oidc.example.com',
          authorization_endpoint: 'https://oidc.example.com/authorize',
          token_endpoint: 'https://oidc.example.com/token',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    // Act
    await expect(journey({ config, store: sharedStore })).rejects.toThrow();

    // Assert
    expect(getClientForReducerPath(sharedStore, 'journeyReducer')).toBeUndefined();
  });
});
