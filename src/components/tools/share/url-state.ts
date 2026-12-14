// Share links for the class tools. The whole state rides in the URL fragment
// (#s=...), so nothing a visitor types is ever sent to a server: browsers do
// not include the fragment in requests. Decoding goes through a zod schema,
// and anything that fails is reported as a broken link rather than thrown.

import type { z } from "zod";

const KEY = "s";

/** JSON → UTF-8 → base64url, so names with accents or emoji survive. */
export function encodeState(value: unknown): string {
  const bytes = new TextEncoder().encode(JSON.stringify(value));
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export type Decoded<T> = { ok: true; value: T } | { ok: false };

export function decodeState<T>(text: string, schema: z.ZodType<T>): Decoded<T> {
  try {
    const base64 = text.replace(/-/g, "+").replace(/_/g, "/");
    const binary = atob(base64 + "=".repeat((4 - (base64.length % 4)) % 4));
    const json = new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(binary, (c) => c.charCodeAt(0)));
    const parsed = schema.safeParse(JSON.parse(json));
    return parsed.success ? { ok: true, value: parsed.data } : { ok: false };
  } catch {
    return { ok: false };
  }
}

/** The encoded state in a URL fragment, or null when there is none. */
export function stateFromHash(hash: string): string | null {
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  return params.get(KEY);
}

export function hashFor(value: unknown): string {
  return `#${KEY}=${encodeState(value)}`;
}

/**
 * Puts the state in the address bar and tries to copy the link. Returns
 * whether the copy worked, so the page can tell the visitor to copy the
 * address bar instead.
 */
export async function shareState(value: unknown): Promise<boolean> {
  const url = new URL(window.location.href);
  url.hash = hashFor(value);
  window.history.replaceState(null, "", url);
  try {
    await navigator.clipboard.writeText(url.toString());
    return true;
  } catch {
    return false;
  }
}
