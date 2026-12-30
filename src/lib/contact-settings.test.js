import { test, expect } from "bun:test";
import { contactSchema, emptyContact, whatsappOrderLink } from "./contact-settings.ts";
test("WhatsApp order preserves selected product, pack, quantity and prices", () => {
  const link = whatsappOrderLink("919876543210", { name: "A2 Rathi Ghee", variant: "1L", quantity: 3, price: 1200, url: "https://veerjaeats.com/product/rathi" });
  const text = new URL(link).searchParams.get("text");
  expect(text).toContain("A2 Rathi Ghee"); expect(text).toContain("Pack size: 1L"); expect(text).toContain("Quantity: 3"); expect(text).toContain("Unit price: ₹1200"); expect(text).toContain("Total: ₹3600"); expect(text).toContain("https://veerjaeats.com/product/rathi");
});
test("no configured WhatsApp number means no order link", () => { expect(whatsappOrderLink("", { name: "Ghee", variant: "500ml", quantity: 1, price: 500, url: "https://veerjaeats.com" })).toBeNull(); });
test("contact settings reject unsafe social links and malformed numbers", () => { expect(contactSchema.safeParse({ ...emptyContact, instagram_url: "javascript:alert(1)" }).success).toBe(false); expect(contactSchema.safeParse({ ...emptyContact, whatsapp_number: "+919876543210" }).success).toBe(false); expect(contactSchema.safeParse(emptyContact).success).toBe(true); });
