import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { CartProvider } from "@/lib/cart-context";
import { CartDrawer } from "@/components/site/CartDrawer";
import { Checkout } from "@/components/site/Checkout";
import { OrderSuccess } from "@/components/site/OrderSuccess";
import { Toaster } from "@/components/ui/sonner";
import { getSiteSettings } from "@/lib/storefront.functions";
const settingsQuery = queryOptions({ queryKey: ["storefront-settings"], queryFn: () => getSiteSettings() });
const steps = [
  ["Healthy Cows", "The journey begins with desi cows and attention to their care. The quality of the milk is the foundation of the ghee that follows."],
  ["Pure Milk", "Fresh cow milk is the starting ingredient. Careful handling preserves its quality before traditional preparation begins."],
  ["Traditional Preparation", "Milk is prepared into curd, then patiently churned using the Bilona method to separate the butter. This curd-to-butter approach is at the heart of the tradition."],
  ["Carefully Crafted Ghee", "The separated butter is gently heated until the moisture leaves and the milk solids separate. Careful attention to heat develops the ghee’s aroma and texture."],
  ["Packed With Care", "The finished ghee is packed in clean, sealed containers. Secure packaging helps protect the product through its journey to your kitchen."],
  ["Delivered To Your Home", "Your chosen pack is prepared for dispatch and delivered to your doorstep, ready for everyday cooking and family meals."],
];
const comparison = [
  ["Milk source", "Desi cow milk", "Sources and breeds vary by producer"],
  ["Churning method", "Traditional curd-to-butter Bilona method", "Often cream-based; check the product label"],
  ["Heat & preparation", "Patient butter clarification with attention to heat", "Processing methods and temperatures vary"],
  ["Packaging", "Sealed packs in the sizes listed in our shop", "Materials and pack sizes vary by brand"],
  ["Lab testing", "Ask our team for available product test information", "Check each brand’s published test information"],
];
export const Route = createFileRoute("/why-veerja-eats")({
  loader: ({ context }) => context.queryClient.ensureQueryData(settingsQuery).then(() => undefined),
  head: () => ({ meta: [{ title: "Why Choose Veerja Eats? | Our Bilona Process" }, { name: "description", content: "Explore the six steps of traditional Bilona ghee preparation and discover the Veerja Eats approach." }, { property: "og:title", content: "Why Choose Veerja Eats?" }, { property: "og:description", content: "From healthy cows to your kitchen: our traditional Bilona process." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: WhyPage,
  errorComponent: () => <p className="p-8">Could not load this page. Please refresh to try again.</p>,
  notFoundComponent: () => <Link to="/">Go home</Link>,
});
function WhyPage() {
  const { data: settings } = useSuspenseQuery(settingsQuery);
  return <CartProvider><div className="min-h-screen bg-background"><Header logoUrl={settings.logoUrl} /><main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-20">
    <div className="max-w-3xl"><p className="text-sm font-semibold tracking-widest text-gold-deep uppercase">Tradition, thoughtfully made</p><h1 className="mt-3 font-display text-4xl font-semibold text-brown sm:text-5xl">Why Choose Veerja Eats?</h1><p className="mt-5 text-lg leading-8 text-muted-foreground">The Bilona journey is about patience, simple ingredients and care at every step — from the first milk to the jar in your kitchen.</p></div>
    <h2 className="mt-14 font-display text-3xl font-semibold text-brown">Our 6-Step Bilona Process</h2><ol className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{steps.map(([title, body], i) => <li key={title} className="rounded-2xl border border-gold/25 bg-card p-6 shadow-warm"><span className="grid h-12 w-12 place-items-center rounded-full bg-gold/15 font-display text-xl text-gold-deep">0{i + 1}</span><h3 className="mt-4 font-display text-xl font-semibold text-brown">{title}</h3><p className="mt-3 text-sm leading-7 text-muted-foreground">{body}</p></li>)}</ol>
    <section className="mt-16"><h2 className="font-display text-3xl font-semibold text-brown">Why We Are Different From Others</h2><p className="mt-3 text-sm text-muted-foreground">A guide to preparation methods, not a claim about every commercial brand. Always check individual product labels.</p><div className="mt-6 overflow-x-auto rounded-xl border border-border"><table className="w-full min-w-[560px] text-left text-sm"><thead className="bg-secondary"><tr><th className="p-4">What matters</th><th className="p-4 text-brown">Veerja Eats Bilona A2 Ghee</th><th className="p-4">Regular Commercial Ghee</th></tr></thead><tbody>{comparison.map(([label, ours, other]) => <tr key={label} className="border-t border-border bg-card"><th className="p-4 font-medium">{label}</th><td className="p-4 leading-6">{ours}</td><td className="p-4 leading-6 text-muted-foreground">{other}</td></tr>)}</tbody></table></div></section>
    <div className="mt-10"><Link to="/shop" className="inline-flex rounded-lg bg-primary px-8 py-3 font-semibold text-primary-foreground">Shop Now</Link></div>
  </main><Footer logoUrl={settings.logoUrl} /><CartDrawer /><Checkout /><OrderSuccess /><Toaster /></div></CartProvider>;
}
