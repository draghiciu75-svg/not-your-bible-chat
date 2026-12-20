import { json, wrap, HttpError, deviceFrom, newToken, quotaFor, nextResetAtMs, store } from "../../lib/common.mjs";

// GET /api/status — issues a signed token for new devices and returns plan, daily quota,
// exact reset timestamp, and post-cancellation cloud data retention/deletion visibility.
export default wrap(async (req) => {
  if (req.method !== "GET") throw new HttpError(405, "method");
  let id = deviceFrom(req);
  let token;
  if (!id) {
    const t = newToken();
    id = t.id;
    token = t.token;
  }
  const q = await quotaFor(id);
  const resetAt = nextResetAtMs();

  let hasCloudData = false;
  if (q.plan.customerId) {
    const syncStore = store("sync");
    const rec = await syncStore.get(q.plan.customerId);
    if (rec) {
      if (!q.plan.premium && q.plan.retentionUntil && Date.now() > q.plan.retentionUntil) {
        await syncStore.delete(q.plan.customerId);
      } else {
        hasCloudData = true;
      }
    }
  }

  return json({
    token, // only present when a new device token was created
    plan: q.plan.premium ? "premium" : "free",
    limit: q.limit,
    used: q.used,
    remaining: q.remaining,
    resetAt,
    resetAtIso: new Date(resetAt).toISOString(),
    periodEnd: q.plan.periodEnd || null,
    status: q.plan.status || null,
    cancelAtPeriodEnd: !!q.plan.cancelAtPeriodEnd,
    hasCloudData,
    cloudRetentionUntil: q.plan.retentionUntil || null,
  });
});

export const config = { path: "/api/status", method: ["GET", "OPTIONS"] };
