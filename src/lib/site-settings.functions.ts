import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { contactSchema } from "./contact-settings";
export const getAdminContactSettings = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data: role } = await context.supabase.from("user_roles").select("id").eq("user_id", context.userId).eq("role", "admin").maybeSingle();
  if (!role) throw new Error("Administrator access required");
  const { data, error } = await context.supabase.from("site_settings").select("phone,whatsapp_number,email,business_address,instagram_url,facebook_url,youtube_url").order("created_at").limit(1).maybeSingle();
  if (error) throw new Error("Could not load contact settings");
  return data;
});
export const saveAdminContactSettings = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => contactSchema.parse(input)).handler(async ({ context, data }) => {
  const { data: role } = await context.supabase.from("user_roles").select("id").eq("user_id", context.userId).eq("role", "admin").maybeSingle();
  if (!role) throw new Error("Administrator access required");
  const { data: existing, error: readError } = await context.supabase.from("site_settings").select("id").order("created_at").limit(1).maybeSingle();
  if (readError) throw new Error("Could not load contact settings");
  const result = existing ? await context.supabase.from("site_settings").update(data).eq("id", existing.id).select("id").single() : await context.supabase.from("site_settings").insert(data).select("id").single();
  if (result.error) throw new Error("Could not save contact settings");
  return { ok: true, id: result.data?.id };
});
