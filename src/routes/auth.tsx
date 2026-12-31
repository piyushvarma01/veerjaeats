import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, LockKeyhole, Mail } from "lucide-react";
import { z } from "zod";

import { AuthShell, authInput, authLabel, authNote, authPrimary } from "@/components/brand/AuthShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { recordLogin } from "@/lib/account.functions";
import { siteSettingsQuery } from "@/lib/site-queries";

const searchSchema = z.object({ redirect: z.string().optional(), reason: z.string().optional() });
const safePath = (path: string | undefined | null) => (path && path.startsWith("/") && !path.startsWith("//") ? path : "/account");

export const Route = createFileRoute("/auth")({
  validateSearch: searchSchema,
  loader: ({ context }) => context.queryClient.ensureQueryData(siteSettingsQuery),
  head: () => ({ meta: [
    { title: "Sign In or Register — Veerja Eats" },
    { name: "description", content: "Sign in or create your Veerja Eats account to place orders, track deliveries and review products." },
    { property: "og:title", content: "Sign In or Register — Veerja Eats" },
    { property: "og:description", content: "Your Veerja Eats account for orders, tracking and reviews." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: AuthPage,
  errorComponent: () => <p className="p-8">Could not load the sign-in page. Please refresh.</p>,
  notFoundComponent: () => <p className="p-8">Page not found.</p>,
});

type Mode = "signin" | "signup" | "forgot";

function AuthPage() {
  const { logoUrl } = Route.useLoaderData();
  const navigate = useNavigate();
  const { redirect, reason } = Route.useSearch();
  const logLogin = useServerFn(recordLogin);
  const [mode, setMode] = useState<Mode>("signin");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    // Returning from Google, or already signed in: continue to where the customer was going.
    const go = async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) return;
      const pending = sessionStorage.getItem("veerja-after-login");
      if (pending) {
        sessionStorage.removeItem("veerja-after-login");
        await logLogin({ data: { method: "google" } }).catch(() => undefined);
      }
      await navigate({ to: safePath(pending ?? redirect), replace: true });
    };
    void go();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setBusy(true); setMessage("");
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim(); const password = String(form.get("password") ?? "");
    try {
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
        setMessage(error ? error.message : "If an account exists for this email, a secure link to set a new password is on its way. Please check your inbox.");
        return;
      }
      if (mode === "signup") {
        const fullName = String(form.get("fullName") ?? "").trim();
        const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/auth`, data: { full_name: fullName } } });
        if (error) { setMessage(error.message); return; }
        if (!data.session) { setMessage("Almost there! We've emailed you a confirmation link. Open it, then sign in here — your cart is saved."); setMode("signin"); return; }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) { setMessage(error.message === "Invalid login credentials" ? "That email or password isn't right. Please try again." : error.message); return; }
      }
      await logLogin({ data: { method: "password" } }).catch(() => undefined);
      await navigate({ to: safePath(redirect), replace: true });
    } finally { setBusy(false); }
  };

  const google = async () => {
    setMessage("");
    sessionStorage.setItem("veerja-after-login", safePath(redirect));
    const r = await lovable.auth.signInWithOAuth("google", { redirect_uri: `${window.location.origin}/auth` });
    if (r.error) { sessionStorage.removeItem("veerja-after-login"); setMessage(r.error.message); return; }
    if (r.redirected) return;
    sessionStorage.removeItem("veerja-after-login");
    await logLogin({ data: { method: "google" } }).catch(() => undefined);
    await navigate({ to: safePath(redirect), replace: true });
  };

  const title = mode === "signin" ? "Welcome back" : mode === "signup" ? "Create your account" : "Reset your password";
  const subtitle = mode === "forgot" ? "Enter your email and we'll send a secure link to choose a new password."
    : reason === "checkout" ? "Please sign in or create an account to place your order. Your cart is saved."
    : mode === "signin" ? "Sign in to place orders, track deliveries and review your purchases." : "Register to order, track deliveries and share your reviews.";

  return (
    <AuthShell logoUrl={logoUrl} title={title} subtitle={subtitle}>
      {mode !== "forgot" && <>
        <Button type="button" variant="outline" className="mt-6 h-11 w-full border-brown/25 bg-white font-medium text-brown hover:bg-white/80" disabled={busy} onClick={() => void google()}>
          <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.3 9.14 5.38 12 5.38z"/></svg>
          Continue with Google
        </Button>
        <div className="mt-5 flex items-center gap-3 text-xs text-brown/60"><span className="h-px flex-1 bg-brown/15" />or use your email<span className="h-px flex-1 bg-brown/15" /></div>
      </>}
      <form onSubmit={submit} className="mt-5 space-y-4">
        {mode === "signup" && <div><Label htmlFor="fullName" className={authLabel}>Full name</Label><Input id="fullName" name="fullName" required minLength={2} maxLength={100} autoComplete="name" className={authInput} /></div>}
        <div><Label htmlFor="email" className={authLabel}>Email address</Label><Input id="email" name="email" type="email" required autoComplete="email" className={authInput} /></div>
        {mode !== "forgot" && <div>
          <div className="flex items-center justify-between"><Label htmlFor="password" className={authLabel}>Password</Label>{mode === "signin" && <button type="button" onClick={() => { setMode("forgot"); setMessage(""); }} className="text-xs font-medium text-leaf hover:underline">Forgot password?</button>}</div>
          <Input id="password" name="password" type="password" minLength={8} required autoComplete={mode === "signup" ? "new-password" : "current-password"} className={authInput} />
          {mode === "signup" && <p className="mt-1 text-xs text-brown/60">At least 8 characters.</p>}
        </div>}
        {message && <p role="status" className={authNote}>{message}</p>}
        <Button type="submit" disabled={busy} className={authPrimary}>{busy ? <Loader2 className="animate-spin" /> : mode === "forgot" ? <Mail /> : <LockKeyhole />}{mode === "signin" ? "Sign in" : mode === "signup" ? "Create account" : "Send reset link"}</Button>
      </form>
      <button type="button" onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setMessage(""); }} className="mt-5 w-full text-center text-sm font-medium text-leaf hover:underline">
        {mode === "signin" ? "New here? Create an account" : mode === "signup" ? "Already have an account? Sign in" : "Back to sign in"}
      </button>
    </AuthShell>
  );
}
