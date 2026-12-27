import { test, expect } from "bun:test";
import { requireCod } from "./payment-methods.ts";

test("only enabled COD may place an order", () => {
  expect(() => requireCod(true, "cod")).not.toThrow();
});
test("disabled COD cannot place an order", () => {
  expect(() => requireCod(false, "cod")).toThrow("Cash on delivery is currently unavailable");
});
test("online payment methods cannot bypass COD-only checkout", () => {
  for (const method of ["upi", "card", "netbanking", "wallet", "razorpay"]) {
    expect(() => requireCod(true, method)).toThrow("Online payments are not set up yet");
  }
});