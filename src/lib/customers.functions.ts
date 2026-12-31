import { createServerFn } from "@tanstack/react-start";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

function browserName(agent: string): string {
  const device = /iphone|ipad/i.test(agent) ? "iPhone/iPad" : /android/i.test(agent) ? "Android" : /windows/i.test(agent) ? "Windows" : /mac os/i.test(agent) ? "Mac" : /linux/i.test(agent) ? "Linux" : "Unknown device";
  const browser = /edg\//i.test(agent) ? "Edge" : /chrome\//i.test(agent) ? "Chrome" : /firefox\//i.test(agent) ? "Firefox" : /safari\//i.test(agent) ? "Safari" : "Browser";
  return `${browser} on ${device}`;
}

/** Admin-only list of customer accounts. Returns plain details only: never passwords, tokens or raw sign-in records. */
export const getAdminCustomerAccounts = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: role } = await supabaseAdmin.from("user_roles").select("id").eq("user_id", context.userId).eq("role", "admin").maybeSingle();
    if (!role) throw new Error("Forbidden: administrator access required");

    const users = [];
    for (let page = 1; page <= 20; page += 1) {
      const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page, perPage: 200 });
      if (error) throw new Error("Could not load customer accounts");
      users.push(...data.users);
      if (data.users.length < 200) break;
    }
    const [orders, logins, admins] = await Promise.all([
      supabaseAdmin.from("orders").select("id,order_number,status,total,created_at,user_id").not("user_id", "is", null).order("created_at", { ascending: false }),
      supabaseAdmin.from("login_events").select("user_id,method,user_agent,created_at").order("created_at", { ascending: false }).limit(1000),
      supabaseAdmin.from("user_roles").select("user_id").eq("role", "admin"),
    ]);
    if (orders.error || logins.error) throw new Error("Could not load customer activity");
    const adminIds = new Set((admins.data ?? []).map((r) => r.user_id));
    const now = Date.now();

    return users.map((u) => {
      const meta = (u.user_metadata ?? {}) as Record<string, unknown>;
      const name = typeof meta["full_name"] === "string" ? meta["full_name"] : typeof meta["name"] === "string" ? meta["name"] : "";
      const banned = (u as { banned_until?: string | null }).banned_until;
      return {
        id: u.id,
        name,
        email: u.email ?? "",
        isAdmin: adminIds.has(u.id),
        registeredAt: u.created_at,
        lastLoginAt: u.last_sign_in_at ?? null,
        status: banned && new Date(banned).getTime() > now ? "Blocked" : u.email_confirmed_at ? "Active" : "Email not confirmed",
        orders: (orders.data ?? []).filter((o) => o.user_id === u.id).map((o) => ({ id: o.id, number: o.order_number, status: o.status, total: o.total, createdAt: o.created_at })),
        logins: (logins.data ?? []).filter((l) => l.user_id === u.id).slice(0, 25).map((l) => ({ at: l.created_at, method: l.method, device: browserName(l.user_agent) })),
      };
    }).sort((a, b) => b.registeredAt.localeCompare(a.registeredAt));
  });
