import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Mail, ShieldCheck } from "lucide-react";

import { AuthShell, authInput, authLabel, authNote, authPrimary } from "@/components/brand/AuthShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { recordLogin } from "@/lib/account.functions";
import { getAdminState } from "@/lib/admin.functions";
import { siteSettingsQuery } from "@/lib/site-queries";

export const Route = createFileRoute("/admin-login")({
  loader: ({ context }) => context.queryClient.ensureQueryData(siteSettingsQuery),
  head: () => ({ meta: [
    { title: "Admin Sign In — Veerja Eats" },
    { name: "description", content: "Private sign-in for Veerja Eats store administrators." },
    { property: "og:title", content: "Admin Sign In — Veerja Eats" },
    { property: "og:description", content: "Private administrator sign-in." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow" },
  ] }),
  component: AdminLoginPage,
  errorComponent: () => <p className="p-8">Could not load this page. Please refresh.</p>,
  notFoundComponent: () => <p className="p-8">Page not found.</p>,
});

function AdminLoginPage() {
  const { logoUrl } = Route.useLoaderData();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const adminState = useServerFn(getAdminState);
  const logLogin = useServerFn(recordLogin);
  const [forgot, setForgot] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setBusy(true); setMessage("");
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    try {
      if (forgot) {
        await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
        // Same answer for every address, so this page never reveals which email is the administrator's.
        setMessage("If this is the administrator's email, a secure reset link has been sent to it.");
        return;
      }
      const { error } = await supabase.auth.signInWithPassword({ email, password: String(form.get("password") ?? "") });
      if (error) { setMessage("That email or password isn't right."); return; }
      // The server decides who is an administrator; anyone else is signed straight back out.
      const state = await adminState().catch(() => ({ isAdmin: false }));
      if (!state.isAdmin) {
        await supabase.auth.signOut(); queryClient.clear();
        setMessage("This account is not authorised to use the admin panel.");
        return;
      }
      await logLogin({ data: { method: "password" } }).catch(() => undefined);
      await navigate({ to: "/admin", replace: true });
    } finally { setBusy(false); }
  };

  return (
    <AuthShell logoUrl={logoUrl} title={forgot ? "Reset admin password" : "Admin sign in"} subtitle={forgot ? "We'll email a secure link to the administrator's address." : "Private area for authorised store administrators only."} backToStore={false}>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <div><Label htmlFor="admin-email" className={authLabel}>Admin email</Label><Input id="admin-email" name="email" type="email" required autoComplete="username" className={authInput} /></div>
        {!forgot && <div><Label htmlFor="admin-password" className={authLabel}>Password</Label><Input id="admin-password" name="password" type="password" required autoComplete="current-password" className={authInput} /></div>}
        {message && <p role="status" className={authNote}>{message}</p>}
        <Button type="submit" disabled={busy} className={authPrimary}>{busy ? <Loader2 className="animate-spin" /> : forgot ? <Mail /> : <ShieldCheck />}{forgot ? "Send reset link" : "Sign in to admin"}</Button>
      </form>
      <button type="button" onClick={() => { setForgot(!forgot); setMessage(""); }} className="mt-5 w-full text-center text-sm font-medium text-leaf hover:underline">{forgot ? "Back to admin sign in" : "Forgot password?"}</button>
    </AuthShell>
  );
}
