import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { contactSchema, emptyContact, type ContactSettings } from "@/lib/contact-settings";
import { getAdminContactSettings, saveAdminContactSettings } from "@/lib/site-settings.functions";
const fields: [keyof ContactSettings, string][] = [["phone", "Phone number"], ["whatsapp_number", "WhatsApp order number"], ["email", "Contact email"], ["business_address", "Business address"], ["instagram_url", "Instagram link"], ["facebook_url", "Facebook link"], ["youtube_url", "YouTube link"]];
export function ContactSettingsPanel() {
  const load = useServerFn(getAdminContactSettings), save = useServerFn(saveAdminContactSettings), qc = useQueryClient();
  const query = useQuery({ queryKey: ["admin-contact-settings"], queryFn: () => load() });
  const [draft, setDraft] = useState<ContactSettings | null>(null);
  const values = draft ?? query.data ?? emptyContact;
  const mutation = useMutation({ mutationFn: (data: ContactSettings) => save({ data }), onSuccess: async () => { await Promise.all([qc.invalidateQueries({ queryKey: ["admin-contact-settings"] }), qc.invalidateQueries({ queryKey: ["storefront-settings"] })]); setDraft(null); toast.success("Contact settings saved"); }, onError: () => toast.error("Could not save contact settings") });
  return <section className="mt-8 max-w-3xl rounded-xl border border-border bg-card p-5 sm:p-6"><h2 className="font-display text-2xl font-semibold">Site Settings / Contact Info</h2><p className="mt-2 text-sm text-muted-foreground">Public contact information for your storefront. Leave unused details blank. WhatsApp requires country code and digits only, for example 91 followed by your mobile number.</p>
    {query.isLoading ? <p className="mt-4">Loading contact settings…</p> : query.isError ? <Button onClick={() => void query.refetch()}>Retry contact settings</Button> : <form className="mt-5 grid gap-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); const result = contactSchema.safeParse(values); if (!result.success) { toast.error(result.error.issues[0]?.message ?? "Check contact details"); return; } mutation.mutate(result.data); }}>
      {fields.map(([key, label]) => <div key={key} className={key === "business_address" ? "sm:col-span-2" : ""}><Label htmlFor={`site-${key}`}>{label}</Label><Input id={`site-${key}`} value={values[key]} type={key === "email" ? "email" : "text"} onChange={(e) => setDraft({ ...values, [key]: e.target.value })} /></div>)}<Button type="submit" disabled={mutation.isPending || !draft} className="sm:col-span-2">{mutation.isPending ? "Saving…" : "Save contact settings"}</Button></form>}
  </section>;
}
