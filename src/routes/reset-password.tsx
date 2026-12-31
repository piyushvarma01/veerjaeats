import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { KeyRound, Loader2 } from "lucide-react";

import { AuthShell, authInput, authLabel, authNote, authPrimary } from "@/components/brand/AuthShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { getAdminState } from "@/lib/admin.functions";
import { siteSettingsQuery } from "@/lib/site-queries";

export const Route = createFileRoute("/reset-password")({
  loader: ({ context }) => context.queryClient.ensureQueryData(siteSettingsQuery),
  head: () => ({ meta: [
    { title: "Choose a New Password — Veerja Eats" },
    { name: "description", content: "Set a new password for your Veerja Eats account using your secure email link." },
    { property: "og:title", content: "Choose a New Password — Veerja Eats" },
    { property: "og:description", content: "Securely set a new password for your account." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  component: ResetPasswordPage,
  errorComponent: () => <p className="p-8">Could not load this page. Please refresh.</p>,
  notFoundComponent: () => <p className="p-8">Page not found.</p>,
});

function ResetPasswordPage() {
  const { logoUrl } = Route.useLoaderData();
  const navigate = useNavigate();
  const adminState = useServerFn(getAdminState);
  const [ready, setReady] = useState<"checking" | "yes" | "no">("checking");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    // The emailed link signs the person in for this one purpose; without it there is nothing to reset.
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (session && (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN" || event === "INITIAL_SESSION")) setReady("yes");
    });
    const timer = setTimeout(() => { void supabase.auth.getSession().then(({ data }) => setReady((r) => (r === "yes" ? r : data.session ? "yes" : "no"))); }, 1500);
    return () => { sub.subscription.unsubscribe(); clearTimeout(timer); };
  }, []);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setMessage("");
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") ?? "");
    if (password !== String(form.get("confirm") ?? "")) { setMessage("The two passwords don't match."); return; }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    if (error) { setBusy(false); setMessage(error.message); return; }
    const state = await adminState().catch(() => ({ isAdmin: false }));
    setBusy(false);
    await navigate({ to: state.isAdmin ? "/admin" : "/account", replace: true });
  };

  return (
    <AuthShell logoUrl={logoUrl} title="Choose a new password" subtitle="Pick a password you don't use anywhere else.">
      {ready === "checking" && <p className="mt-6 flex items-center gap-2 text-sm text-brown"><Loader2 className="h-4 w-4 animate-spin" /> Checking your secure link…</p>}
      {ready === "no" && <div className="mt-6 space-y-4"><p className={authNote}>This reset link is missing or has expired. Please request a new one.</p><Button asChild className={authPrimary}><Link to="/auth">Back to sign in</Link></Button></div>}
      {ready === "yes" && <form onSubmit={submit} className="mt-6 space-y-4">
        <div><Label htmlFor="password" className={authLabel}>New password</Label><Input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" className={authInput} /></div>
        <div><Label htmlFor="confirm" className={authLabel}>Repeat new password</Label><Input id="confirm" name="confirm" type="password" required minLength={8} autoComplete="new-password" className={authInput} /></div>
        {message && <p role="alert" className={authNote}>{message}</p>}
        <Button type="submit" disabled={busy} className={authPrimary}>{busy ? <Loader2 className="animate-spin" /> : <KeyRound />}Save new password</Button>
      </form>}
    </AuthShell>
  );
}
