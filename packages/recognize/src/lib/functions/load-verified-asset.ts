/*
 *
 * Copyright (c) 2026 Ping Identity Corporation. All right reserved.
 *
 * This software may be modified and distributed under the terms
 * of the MIT license. See the LICENSE file for details.
 *
 */

/**
 * Fetches an asset enforcing Subresource Integrity and returns a blob URL
 * for the verified bytes. The fetch rejects if the hash does not match, so
 * the vendored SDK never receives a tampered file.
 *
 * The caller owns the returned URL and must revoke it with `URL.revokeObjectURL`.
 */
export async function loadVerifiedAsset(url: string, integrity: string): Promise<string> {
  const response = await fetch(url, { integrity });

  if (!response.ok) {
    throw new Error(`failed to fetch ${url}: ${response.status}`);
  }

  return URL.createObjectURL(await response.blob());
}
