import { json, wrap, HttpError, deviceFrom, newToken, quotaFor } from "../../lib/common.mjs";

// GET /api/status — issues a signed token for new devices and returns plan + daily quota.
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
  return json({
    token, // only present when a new device token was created
    plan: q.plan.premium ? "premium" : "free",
    limit: q.limit,
    used: q.used,
    remaining: q.remaining,
    periodEnd: q.plan.periodEnd || null,
    status: q.plan.status || null,
    cancelAtPeriodEnd: !!q.plan.cancelAtPeriodEnd,
  });
});

export const config = { path: "/api/status", method: ["GET"] };
