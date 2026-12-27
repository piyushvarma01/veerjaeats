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