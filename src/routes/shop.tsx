import { createFileRoute, Link, type ErrorComponentProps } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { getStorefrontProducts, getSiteSettings } from "@/lib/storefront.functions";
import { CartProvider } from "@/lib/cart-context";
import { Header } from "@/components/site/Header";
import { ProductCatalog } from "@/components/site/ProductCatalog";
import { Footer } from "@/components/site/Footer";
import { CartDrawer } from "@/components/site/CartDrawer";
import { Checkout } from "@/components/site/Checkout";
import { OrderSuccess } from "@/components/site/OrderSuccess";
import { Toaster } from "@/components/ui/sonner";

const productsQuery = queryOptions({ queryKey: ["storefront-products"], queryFn: () => getStorefrontProducts() });
const settingsQuery = queryOptions({ queryKey: ["storefront-settings"], queryFn: () => getSiteSettings() });

export const Route = createFileRoute("/shop")({
  loader: async ({ context }) => {
    await Promise.all([context.queryClient.ensureQueryData(productsQuery), context.queryClient.ensureQueryData(settingsQuery)]);
  },
  head: () => ({ meta: [
    { title: "Shop All Products | Veerja Eats" },
    { name: "description", content: "Browse all Veerja Eats products and pack sizes. Search, compare and shop your pantry favourites." },
    { property: "og:title", content: "Shop All Products | Veerja Eats" },
    { property: "og:description", content: "Discover all our products and available pack sizes." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Shop,
  errorComponent: ({ error }: ErrorComponentProps) => <div className="p-8 text-center"><p>{error instanceof Error ? error.message : "Could not load the shop"}</p><Link to="/">Go home</Link></div>,
  notFoundComponent: () => <div className="p-8"><Link to="/">Go home</Link></div>,
});

function Shop() {
  const { data: products } = useSuspenseQuery(productsQuery);
  const { data: settings } = useSuspenseQuery(settingsQuery);
  return <CartProvider><div className="min-h-screen bg-background">
    <Header logoUrl={settings.logoUrl} />
    <main><ProductCatalog products={products} /></main>
    <Footer logoUrl={settings.logoUrl} />
    <CartDrawer /><Checkout /><OrderSuccess /><Toaster position="bottom-right" />
  </div></CartProvider>;
}