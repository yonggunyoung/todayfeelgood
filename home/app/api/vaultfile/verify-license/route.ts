import { NextResponse } from "next/server";

const GUMROAD_VERIFY_URL = "https://api.gumroad.com/v2/licenses/verify";
const DEFAULT_PRODUCT_ID = "cjqbrldkfcUFN-iiZJRaXA==";
const MAX_SINGLE_SEAT_USES = 3;

function maskLicenseKey(key: string): string {
  const clean = key.trim().toUpperCase();
  if (clean.length <= 10) return clean;
  return `${clean.slice(0, 8)}-••••-${clean.slice(-4)}`;
}

async function callGumroadVerify(
  productId: string,
  licenseKey: string,
  incrementUses: boolean
) {
  const body = new URLSearchParams({
    product_id: productId,
    license_key: licenseKey,
    increment_uses_count: incrementUses ? "true" : "false",
  });

  const res = await fetch(GUMROAD_VERIFY_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
    },
    body: body.toString(),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });

  const rawText = await res.text();
  let json: Record<string, unknown> = {};
  try {
    json = rawText ? (JSON.parse(rawText) as Record<string, unknown>) : {};
  } catch {
    json = {};
  }
  return { status: res.status, json };
}

export async function GET() {
  const productId = process.env.VAULTFILE_GUMROAD_PRODUCT_ID || DEFAULT_PRODUCT_ID;
  return NextResponse.json(
    {
      ok: true,
      service: "vaultfile-gumroad-license-verifier",
      productConfigured: Boolean(productId),
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: Request) {
  let payload: { licenseKey?: unknown; checkOnly?: unknown };
  try {
    payload = (await request.json()) as { licenseKey?: unknown; checkOnly?: unknown };
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON request body." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const rawKey = typeof payload.licenseKey === "string" ? payload.licenseKey.trim() : "";
  if (rawKey.length < 8 || rawKey.length > 128) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid Gumroad license key from your purchase receipt." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const productId = process.env.VAULTFILE_GUMROAD_PRODUCT_ID || DEFAULT_PRODUCT_ID;
  const checkOnly = payload.checkOnly === true;

  try {
    // Step 1: Non-incrementing validation first so invalid/refunded/over-seat keys never burn a seat
    const pre = await callGumroadVerify(productId, rawKey, false);
    if (!pre.json.success) {
      return NextResponse.json(
        {
          ok: false,
          error:
            typeof pre.json.message === "string" && pre.json.message
              ? pre.json.message
              : "License key not found for VaultFile Pro.",
        },
        { status: pre.status === 404 ? 404 : 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const purchase = (pre.json.purchase || {}) as Record<string, unknown>;
    if (purchase.refunded === true || purchase.chargebacked === true || purchase.disputed === true) {
      return NextResponse.json(
        { ok: false, error: "This license key was refunded or disputed and is no longer active." },
        { status: 403, headers: { "Cache-Control": "no-store" } }
      );
    }
    if (purchase.subscription_cancelled_at || purchase.subscription_ended_at) {
      return NextResponse.json(
        { ok: false, error: "This subscription license has ended." },
        { status: 403, headers: { "Cache-Control": "no-store" } }
      );
    }

    const currentUses = typeof pre.json.uses === "number" ? pre.json.uses : 0;
    if (!checkOnly && currentUses >= MAX_SINGLE_SEAT_USES) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "This single-seat license has reached its browser activation limit. Email contact@ddukkit.com for a seat reset.",
        },
        { status: 403, headers: { "Cache-Control": "no-store" } }
      );
    }

    // Step 2: Record activation use in Gumroad dashboard on real activation
    let finalUses = currentUses;
    if (!checkOnly) {
      const inc = await callGumroadVerify(productId, rawKey, true);
      if (inc.json.success && typeof inc.json.uses === "number") {
        finalUses = inc.json.uses;
      }
    }

    return NextResponse.json(
      {
        ok: true,
        provider: "gumroad",
        plan: "lifetime",
        keyMask: maskLicenseKey(rawKey),
        uses: finalUses,
        maxUses: MAX_SINGLE_SEAT_USES,
        verifiedAt: new Date().toISOString(),
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Could not reach Gumroad verification service. Please try again in a moment." },
      { status: 502, headers: { "Cache-Control": "no-store" } }
    );
  }
}
