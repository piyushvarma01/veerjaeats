type HomeVariant = { show_on_homepage?: boolean; is_active?: boolean };
type HomeProduct = { show_on_homepage?: boolean; is_active?: boolean; product_variants: HomeVariant[] };

export function homepageProducts<T extends HomeProduct>(products: T[]): T[] {
  return products.flatMap((product) => {
    if (!product.show_on_homepage || product.is_active === false) return [];
    const variants = product.product_variants.filter((variant) => variant.show_on_homepage && variant.is_active !== false);
    return variants.length ? [{ ...product, product_variants: variants }] : [];
  });
}

export function swipeDirection(dx: number, dy: number): -1 | 0 | 1 {
  if (Math.abs(dx) < 40 || Math.abs(dx) <= Math.abs(dy) * 1.25) return 0;
  return dx < 0 ? 1 : -1;
}

export function isPhotoTap(dx: number, dy: number) {
  return Math.abs(dx) < 10 && Math.abs(dy) < 10;
}
/** Pack size in millilitres/grams read from a label such as "1000ML", "1 Litre" or "500 ml". */
export function packSize(label: string): number {
  const m = /(\d+(?:\.\d+)?)\s*(ml|litres?|liters?|ltr|l|kg|g)\b/i.exec(label);
  if (!m) return Number.MAX_SAFE_INTEGER;
  const unit = (m[2] ?? "").toLowerCase();
  return Number(m[1]) * (unit === "ml" || unit === "g" ? 1 : 1000);
}

/** 1 Litre first, then 500 ml, then every other size from small to large. */
export function orderPackSizes<T extends { label: string }>(variants: T[]): T[] {
  const rank = (v: T) => { const s = packSize(v.label); return s === 1000 ? 0 : s === 500 ? 1 : 2; };
  return [...variants].sort((a, b) => rank(a) - rank(b) || packSize(a.label) - packSize(b.label));
}
