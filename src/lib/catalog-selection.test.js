import { describe, expect, test } from "bun:test";
import { homepageProducts, swipeDirection, isPhotoTap } from "./catalog-selection.ts";

describe("Homepage selection", () => {
  const checked = { id: "selected", show_on_homepage: true, is_active: true };
  const unchecked = { id: "shop-only", show_on_homepage: false, is_active: true };
  test("only explicitly checked products appear", () => {
    expect(homepageProducts([
      { id: "home", show_on_homepage: true, product_variants: [checked] },
      { id: "shop", show_on_homepage: false, product_variants: [checked] },
    ]).map((p) => p.id)).toEqual(["home"]);
  });
  test("only checked variants appear without changing Shop data", () => {
    const products = [{ show_on_homepage: true, product_variants: [unchecked, checked] }];
    expect(homepageProducts(products)[0]?.product_variants).toEqual([checked]);
    expect(products[0]?.product_variants).toEqual([unchecked, checked]);
  });
  test("no checked variants means no homepage card", () => {
    expect(homepageProducts([{ show_on_homepage: true, product_variants: [unchecked] }])).toEqual([]);
  });
  test("unpublished products and inactive variants remain hidden", () => {
    expect(homepageProducts([
      { show_on_homepage: true, is_active: false, product_variants: [checked] },
      { show_on_homepage: true, is_active: true, product_variants: [{ ...checked, is_active: false }] },
    ])).toEqual([]);
  });
});

test("horizontal swipe changes photo in either direction", () => {
  expect(swipeDirection(-100, 5)).toBe(1);
  expect(swipeDirection(100, 5)).toBe(-1);
});
test("tap and vertical page scrolling do not change photos", () => {
  expect(swipeDirection(5, 4)).toBe(0);
  expect(swipeDirection(50, 100)).toBe(0);
});

test("a tap opens the product but a swipe or scroll does not", () => {
  expect(isPhotoTap(2, 3)).toBe(true);
  expect(isPhotoTap(-100, 3)).toBe(false);
  expect(isPhotoTap(3, 100)).toBe(false);
});