// Turns a completed purchase into a lifetime license for the buyer's phone.
//  - {action:"claim", session}  right after checkout (Stripe redirects back with the session id)
//  - {action:"restore", email}  "Restore purchase" on a new phone or after clearing data
// Licenses are signed with HS_TOKEN_SECRET so they can be re-checked later.
const crypto = require("crypto");
const { connectLambda, getStore } = require("@netlify/blobs");

const SECRET = process.env.HS_TOKEN_SECRET || "";
const sha256 = s => crypto.createHash("sha256").update(s).digest("hex");
const hmac = s => crypto.createHmac("sha256", SECRET).update(s).digest("hex");
const json = (status, body) => ({ statusCode: status, headers: { "content-type": "application/json", "cache-control": "no-store" }, body: JSON.stringify(body) });
// ---------- Apple App Store (StoreKit 2) ----------
// The iPhone app sends Apple's signed transaction (JWS). We check the certificate chain up to Apple's
// root and the signature, then read the product. Apple Root CA - G3, SHA-256 63:34:3A:BF:…:91:79.
const APPLE_ROOT = `-----BEGIN CERTIFICATE-----
MIICQzCCAcmgAwIBAgIILcX8iNLFS5UwCgYIKoZIzj0EAwMwZzEbMBkGA1UEAwwS
QXBwbGUgUm9vdCBDQSAtIEczMSYwJAYDVQQLDB1BcHBsZSBDZXJ0aWZpY2F0aW9u
IEF1dGhvcml0eTETMBEGA1UECgwKQXBwbGUgSW5jLjELMAkGA1UEBhMCVVMwHhcN
MTQwNDMwMTgxOTA2WhcNMzkwNDMwMTgxOTA2WjBnMRswGQYDVQQDDBJBcHBsZSBS
b290IENBIC0gRzMxJjAkBgNVBAsMHUFwcGxlIENlcnRpZmljYXRpb24gQXV0aG9y
aXR5MRMwEQYDVQQKDApBcHBsZSBJbmMuMQswCQYDVQQGEwJVUzB2MBAGByqGSM49
AgEGBSuBBAAiA2IABJjpLz1AcqTtkyJygRMc3RCV8cWjTnHcFBbZDuWmBSp3ZHtf
TjjTuxxEtX/1H7YyYl3J6YRbTzBPEVoA/VhYDKX1DyxNB0cTddqXl5dvMVztK517
IDvYuVTZXpmkOlEKMaNCMEAwHQYDVR0OBBYEFLuw3qFYM4iapIqZ3r6966/ayySr
MA8GA1UdEwEB/wQFMAMBAf8wDgYDVR0PAQH/BAQDAgEGMAoGCCqGSM49BAMDA2gA
MGUCMQCD6cHEFl4aXTQY2e3v9GwOAEZLuN+yRhHFD/3meoyhpmvOwgPUnPWTxnS4
at+qIxUCMG1mihDK1A3UT82NQz60imOlM27jbdoXt2QfyFMm+YhidDkLF1vLUagM
6BgD56KyKA==
-----END CERTIFICATE-----`;
const BUNDLE_ID = process.env.APPLE_BUNDLE_ID || "net.healthyscan.app";
const IAP_LIFETIME = "net.healthyscan.app.lifetime", IAP_TRIAL = "net.healthyscan.app.trial3";
const b64url = s => Buffer.from(s.replace(/-/g, "+").replace(/_/g, "/"), "base64");
function verifyAppleJWS(jws) {
  const parts = String(jws || "").split(".");
  if (parts.length !== 3) throw new Error("bad jws");
  const header = JSON.parse(b64url(parts[0]).toString("utf8"));
  if (header.alg !== "ES256" || !Array.isArray(header.x5c) || header.x5c.length < 3) throw new Error("bad header");
  const certs = header.x5c.map(c => new crypto.X509Certificate(Buffer.from(c, "base64")));
  const root = new crypto.X509Certificate(APPLE_ROOT);
  if (certs[2].fingerprint256 !== root.fingerprint256) throw new Error("not Apple's root");
  if (!certs[1].verify(root.publicKey) || !certs[0].verify(certs[1].publicKey)) throw new Error("bad chain");
  const now = new Date();
  for (const c of certs) if (new Date(c.validFrom) > now || new Date(c.validTo) < now) throw new Error("expired cert");
  const ok = crypto.verify("sha256", Buffer.from(parts[0] + "." + parts[1]), { key: certs[0].publicKey, dsaEncoding: "ieee-p1363" }, b64url(parts[2]));
  if (!ok) throw new Error("bad signature");
  return JSON.parse(b64url(parts[1]).toString("utf8"));
}
const makeLicense = session => { const body = `lic.${session}.${Date.now()}`; return `${body}.${hmac(body)}`; };
function checkLicense(lic) {
  const parts = String(lic || "").split(".");
  if (parts.length !== 4 || parts[0] !== "lic") return false;
  const sig = parts.pop(), want = hmac(parts.join("."));
  return sig.length === want.length && crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(want));
}

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return json(405, { error: "POST only" });
  if (SECRET.length < 32) return json(500, { error: "Purchases aren't set up yet." });
  connectLambda(event);
  const purchases = getStore({ name: "hs-purchases" });
  let b; try { b = JSON.parse(event.body || "{}"); } catch { return json(400, { error: "Bad request" }); }

  try {
    if (b.action === "claim") {
      if (typeof b.session !== "string" || !/^cs_(test|live)_[A-Za-z0-9]{10,200}$/.test(b.session)) return json(400, { error: "Missing purchase details." });
      const rec = await purchases.get("session:" + b.session, { type: "json" });
      if (!rec) return json(404, { pending: true, error: "We haven't received confirmation from Stripe yet." });
      if (rec.refunded) return json(410, { refunded: true, error: "This purchase was refunded." });
      return json(200, { license: makeLicense(rec.session), at: rec.at });
    }
    if (b.action === "restore") {
      const email = String(b.email || "").trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json(400, { error: "Enter the email you used at checkout." });
      const rec = await purchases.get("email:" + sha256("healthyscan:" + email), { type: "json" });
      if (!rec || !rec.sessions || !rec.sessions.length) return json(404, { error: "No purchase found for that email. Use the email from your Stripe receipt." });
      for (const sid of rec.sessions) {
        const r = await purchases.get("session:" + sid, { type: "json" });
        if (r && !r.refunded) return json(200, { license: makeLicense(sid), at: r.at });
      }
      return json(410, { refunded: true, error: "That purchase was refunded. Buy again to unlock HealthyScan." });
    }
    if (b.action === "apple") {
      let t;
      try { t = verifyAppleJWS(b.jws); } catch (e) { return json(400, { error: "We couldn't verify that App Store purchase." }); }
      if (t.bundleId !== BUNDLE_ID) return json(400, { error: "That purchase is for a different app." });
      if (t.revocationDate) return json(410, { refunded: true, error: "This App Store purchase was refunded." });
      const otid = String(t.originalTransactionId || t.transactionId || "");
      if (!/^\d+$/.test(otid)) return json(400, { error: "Bad transaction." });
      if (t.productId === IAP_TRIAL) return json(200, { trialStart: Number(t.originalPurchaseDate || t.purchaseDate) || Date.now() });
      if (t.productId !== IAP_LIFETIME) return json(400, { error: "Unknown product." });
      const key = "apple:" + otid;
      const cur = await purchases.get(key, { type: "json" });
      if (cur && cur.refunded) return json(410, { refunded: true, error: "This App Store purchase was refunded." });
      const at = Number(t.originalPurchaseDate || t.purchaseDate) || Date.now();
      if (!cur) await purchases.setJSON(key, { session: "apple_" + otid, at, env: t.environment || "", product: t.productId });
      return json(200, { license: makeLicense("apple_" + otid), at });
    }
    if (b.action === "check") {
      // signature + not refunded; returns the purchase date for the "Your purchase" panel
      if (!checkLicense(b.license)) return json(200, { valid: false });
      const sid = String(b.license).split(".")[1];
      const rec = await purchases.get(sid.startsWith("apple_") ? "apple:" + sid.slice(6) : "session:" + sid, { type: "json" });
      if (rec && rec.refunded) return json(200, { valid: false, refunded: true });
      return json(200, { valid: true, at: rec ? rec.at : null });
    }
    return json(400, { error: "Unknown action" });
  } catch (e) {
    return json(500, { error: "Something went wrong. Try again in a minute." });
  }
};

// Allow the HealthyScan iPhone app (pages load from capacitor://localhost) to call this function.
{
  const ALLOWED = ["capacitor://localhost", "ionic://localhost", "https://healthyscan.net", "https://www.healthyscan.net"];
  const cors = origin => ALLOWED.includes(origin) ? { "access-control-allow-origin": origin, "access-control-allow-methods": "GET, POST, OPTIONS", "access-control-allow-headers": "content-type", "access-control-max-age": "86400", vary: "Origin" } : {};
  const inner = exports.handler;
  exports.handler = async (event, context) => {
    const origin = (event.headers || {}).origin || (event.headers || {}).Origin || "";
    if (event.httpMethod === "OPTIONS") return { statusCode: 204, headers: cors(origin), body: "" };
    const res = await inner(event, context);
    res.headers = { ...(res.headers || {}), ...cors(origin) };
    return res;
  };
}
