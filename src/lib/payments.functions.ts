import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const getAdminPaymentSettings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: role, error: roleError } = await context.supabase.from("user_roles").select("id").eq("user_id", context.userId).eq("role", "admin").maybeSingle();
    if (roleError || !role) throw new Error("Administrator access required");
    const { data, error } = await context.supabase.from("payment_settings").select("cod_enabled,upi_enabled,cards_enabled,netbanking_enabled,wallets_enabled").eq("id", true).single();
    if (error) throw new Error("Could not load payment settings");
    return data;
  });

export const saveAdminPaymentSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ codEnabled: z.boolean() }).parse(input))
  .handler(async ({ context, data }) => {
    const { data: role, error: roleError } = await context.supabase.from("user_roles").select("id").eq("user_id", context.userId).eq("role", "admin").maybeSingle();
    if (roleError || !role) throw new Error("Administrator access required");
    const { error } = await context.supabase.from("payment_settings").upsert({ id: true, cod_enabled: data.codEnabled, upi_enabled: false, cards_enabled: false, netbanking_enabled: false, wallets_enabled: false });
    if (error) throw new Error("Could not save payment settings");
    return { ok: true };
  });