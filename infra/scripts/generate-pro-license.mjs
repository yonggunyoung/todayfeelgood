#!/usr/bin/env node
/**
 * VaultFile Pro Offline License Key Generator
 * Generates deterministic VFPRO-XXXX-XXXX-XXXX keys verified 100% offline by static-apps/files/js/monetize-config.js.
 * Usage:
 *   node infra/scripts/generate-pro-license.mjs                 # generate 10 keys
 *   node infra/scripts/generate-pro-license.mjs --count 100     # generate 100 keys for Gumroad license pool
 *   node infra/scripts/generate-pro-license.mjs --prefix GMRD   # custom 4-char batch prefix
 */

import { randomBytes } from "node:crypto";
import { verifyLicenseChecksum } from "../../static-apps/files/js/monetize-config.js";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function randomChunk(len = 4) {
  const bytes = randomBytes(len);
  let out = "";
  for (let i = 0; i < len; i++) out += ALPHABET[bytes[i] % ALPHABET.length];
  return out;
}

export function createVaultFileProKey(prefix = "") {
  const p1 = (prefix || randomChunk(4)).toUpperCase().replace(/[^A-Z0-9]/g, "").padEnd(4, "X").slice(0, 4);
  const p2 = randomChunk(4);
  const payload = `${p1}:${p2}:DDUKKIT_VF_2026`;
  let hash = 0x811c9dc5;
  for (let i = 0; i < payload.length; i++) {
    hash ^= payload.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  const chk = (hash & 0xffff).toString(16).toUpperCase().padStart(4, "0");
  const key = `VFPRO-${p1}-${p2}-${chk}`;
  if (!verifyLicenseChecksum(key)) {
    throw new Error(`Checksum mismatch for generated key: ${key}`);
  }
  return key;
}

const args = process.argv.slice(2);
const countIdx = args.indexOf("--count");
const count = countIdx > -1 ? Math.min(500, Math.max(1, Number(args[countIdx + 1]) || 10)) : 10;
const prefIdx = args.indexOf("--prefix");
const prefix = prefIdx > -1 ? args[prefIdx + 1] || "" : "";

const keys = new Set();
while (keys.size < count) {
  keys.add(createVaultFileProKey(prefix));
}
for (const k of keys) {
  console.log(k);
}
