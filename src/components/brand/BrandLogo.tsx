import { useQuery } from "@tanstack/react-query";

import { siteSettingsQuery } from "@/lib/site-queries";
import { cn } from "@/lib/utils";

/** Shows the logo the admin uploaded under Logo / Branding; falls back to the text mark until one is set. */
/** Pages with a loader pass `logoUrl` so the server and browser render the same thing; others read the shared setting in the browser. */
export function BrandLogo({ tone = "dark", subtitle, className, logoUrl }: { tone?: "dark" | "light"; subtitle?: string; className?: string; logoUrl?: string | null }) {
  const { data } = useQuery({ ...siteSettingsQuery, enabled: logoUrl === undefined });
  const url = logoUrl !== undefined ? logoUrl : data?.logoUrl;
  const light = tone === "light";
  if (url) {
    return <img src={url} alt="Veerja Eats" className={cn("h-14 w-auto max-w-56 object-contain", light && "rounded-md bg-cream px-2 py-1", className)} />;
  }
  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-gold text-lg font-semibold text-brown">वी</span>
      <span className="text-left">
        <span className={cn("block font-display text-2xl leading-none font-semibold", light ? "text-cream" : "text-brown")}>Veerja Eats</span>
        {subtitle && <span className={cn("mt-1 block text-xs", light ? "text-cream/75" : "text-muted-foreground")}>{subtitle}</span>}
      </span>
    </span>
  );
}
