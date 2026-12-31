import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/** Records one sign-in for the signed-in account: time, method and browser only. No passwords, tokens or IP addresses. */
export const recordLogin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ method: z.enum(["password", "google"]) }).parse(input))
  .handler(async ({ context, data }) => {
    const { getRequestHeader } = await import("@tanstack/react-start/server");
    const agent = (getRequestHeader("user-agent") ?? "").slice(0, 300);
    const { error } = await context.supabase.from("login_events").insert({
      user_id: context.userId, email: (context.claims as { email?: string }).email ?? "", method: data.method, user_agent: agent,
    });
    if (error) console.error("Login log failed", error.message);
    return { ok: !error };
  });
