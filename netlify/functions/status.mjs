import { json, wrap, deviceFrom, newToken, quotaFor, bindDevice } from "../../lib/common.mjs";

// GET /api/status — emite token pentru dispozitive noi și întoarce planul + limita rămasă.
export default wrap(async (req) => {
  let id = deviceFrom(req);
  let token;
  if (!id) {
    const t = newToken();
    id = t.id;
    token = t.token;
  }
  const q = await quotaFor(id);
  return json({
    token, // doar dacă e nou
    plan: q.plan.premium ? "premium" : "free",
    limit: q.limit,
    used: q.used,
    remaining: q.remaining,
    periodEnd: q.plan.periodEnd || null,
    status: q.plan.status || null,
  });
});

export const config = { path: "/api/status" };
