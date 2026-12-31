import { createClient } from "@supabase/supabase-js";
import { createServerFn } from "@tanstack/react-start";

import { featuredReviews } from "./review-selection";
import { emptyContact } from "./contact-settings";
import { orderPackSizes } from "./catalog-selection";
import type { Database } from "@/integrations/supabase/types";

function publicClient() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("The storefront database is unavailable");

  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

export const getApprovedReviews = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const { data, error } = await publicClient()
      .from("reviews")
      .select("id,customer_name,city,rating,review,status,is_featured")
      .eq("status", "approved")
      .eq("is_featured", true)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return featuredReviews(data ?? []);
  } catch (error) {
    console.error("[Storefront reviews]", error);
    return [];
  }
});
export const getStorefrontProducts = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const { data, error } = await publicClient()
      .from("products")
      .select("id,slug,name,short_name,description,short_description,weight,tags,image_url,sort_order,show_on_homepage,is_featured,is_bestseller,is_new_arrival,categories(name,slug,sort_order,is_published),product_images(image_url,alt_text,sort_order,is_primary,variant_id),product_variants(id,sku,label,price,mrp,stock,is_active,sort_order,show_on_homepage)")
      .eq("is_active", true)
      .order("sort_order")
      .order("created_at");
    if (error) throw error;
    return (data ?? []).map(({ product_images, categories, ...product }) => ({
      ...product,
      category: categories && categories.is_published ? { name: categories.name, slug: categories.slug, sort_order: categories.sort_order } : null,
      images: [...product_images]
        .sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order)
        .map((image) => ({ url: image.image_url, alt: image.alt_text, variantId: image.variant_id })),
      product_variants: orderPackSizes(product.product_variants
        .filter((variant) => variant.is_active)
        .sort((a, b) => a.sort_order - b.sort_order || a.price - b.price)),
    })).filter((product) => product.product_variants.length > 0);
  } catch (error) {
    console.error("[Storefront products]", error);
    return [];
  }
});

export const getSiteSettings = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const { data, error } = await publicClient()
      .from("site_settings")
      .select("logo_url,phone,whatsapp_number,email,business_address,instagram_url,facebook_url,youtube_url")
      .order("created_at")
      .limit(1)
      .maybeSingle();
    if (error) throw error;
    return { ...emptyContact, ...data, logoUrl: data?.logo_url ?? null };
  } catch (error) {
    console.error("[Site settings]", error);
    return { ...emptyContact, logoUrl: null };
  }
});

export const getCheckoutPaymentOptions = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await publicClient().from("payment_settings").select("cod_enabled").eq("id", true).single();
  if (error) throw new Error("Could not load payment options. Please try again.");
  return { codEnabled: data.cod_enabled };
});

export const getGalleryImages = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const { data, error } = await publicClient()
      .from("gallery_images")
      .select("id,image_url,caption")
      .eq("is_published", true)
      .order("sort_order")
      .order("created_at", { ascending: false })
      .limit(60);
    if (error) throw error;
    return data ?? [];
  } catch (error) {
    console.error("Gallery load failed", error);
    return [];
  }
});

export const getSiteImages = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const { data, error } = await publicClient().from("site_images").select("slot,image_url");
    if (error) throw error;
    return Object.fromEntries((data ?? []).map((r) => [r.slot, r.image_url])) as Record<string, string>;
  } catch (error) {
    console.error("Site images load failed", error);
    return {} as Record<string, string>;
  }
});
