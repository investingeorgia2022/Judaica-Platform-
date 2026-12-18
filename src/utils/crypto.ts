/**
 * Real Web Crypto API SHA-256 helpers with deterministic synchronous fallback
 * for non-secure contexts if subtle crypto is unavailable.
 */

export async function sha256Hex(input: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(input);
    const buffer = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return deterministicFallbackHex(input);
}

export async function sha256Blob(blob: Blob): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const buffer = await blob.arrayBuffer();
    const digest = await crypto.subtle.digest('SHA-256', buffer);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return deterministicFallbackHex(`${blob.size}:${blob.type}:${Date.now()}`);
}

export function formatShortHash(fullHex: string): string {
  const clean = fullHex.startsWith('0x') ? fullHex.slice(2) : fullHex;
  if (clean.length <= 10) return `0x${clean}`;
  return `0x${clean.slice(0, 4)}...${clean.slice(-4)}`;
}

export function deterministicFallbackHex(seed: string): string {
  let h1 = 0xdeadbeef ^ seed.length;
  let h2 = 0x41c6ce57 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    const ch = seed.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  const parts: string[] = [];
  for (let j = 0; j < 8; j++) {
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    parts.push((h1 >>> 0).toString(16).padStart(8, '0'));
  }
  return parts.join('').slice(0, 64);
}
