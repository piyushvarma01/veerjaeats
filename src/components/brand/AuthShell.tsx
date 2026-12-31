import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

import { BrandLogo } from "./BrandLogo";

/** Shared premium frame for sign-in, registration, password reset and the private admin sign-in. */
export function AuthShell({ title, subtitle, children, logoUrl, backToStore = true }: { title: string; subtitle: string; children: ReactNode; logoUrl: string | null; backToStore?: boolean }) {
  return (
    <main className="grid min-h-screen place-items-center bg-linear-to-b from-brown to-sidebar px-4 py-10">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center text-center">
          <BrandLogo tone="light" subtitle="Pure A2 cow ghee" logoUrl={logoUrl} />
          <div className="mt-5 h-px w-24 bg-gold/70" />
        </div>
        <section className="mt-6 rounded-2xl border border-gold/40 bg-cream p-6 shadow-warm-lg sm:p-8">
          <h1 className="font-display text-3xl font-semibold text-brown">{title}</h1>
          <p className="mt-1.5 text-sm leading-6 text-brown/75">{subtitle}</p>
          {children}
        </section>
        {backToStore && (
          <p className="mt-5 text-center">
            <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-cream/85 hover:text-gold"><ArrowLeft className="h-4 w-4" /> Back to the store</Link>
          </p>
        )}
      </div>
    </main>
  );
}

export const authInput = "mt-1.5 h-11 border-brown/25 bg-white text-brown placeholder:text-brown/40 focus-visible:ring-gold";
export const authLabel = "text-sm font-medium text-brown";
export const authPrimary = "h-11 w-full bg-linear-to-r from-gold to-gold-deep font-semibold text-brown shadow-warm hover:opacity-95";
export const authNote = "rounded-md border border-gold/40 bg-gold/15 px-3 py-2 text-sm text-brown";
