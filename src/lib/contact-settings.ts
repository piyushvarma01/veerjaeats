import { z } from "zod";
const social = z.string().trim().max(500).refine((v) => !v || /^https:\/\/[^\s]+$/i.test(v), "Use a full https:// link");
export const contactSchema = z.object({
  phone: z.string().trim().max(40).refine((v) => !v || /^\+?[\d ()-]{7,40}$/.test(v), "Enter a valid phone number"),
  whatsapp_number: z.string().trim().refine((v) => !v || /^[1-9]\d{7,14}$/.test(v), "Use 8–15 digits including country code, without +"),
  email: z.union([z.literal(""), z.string().trim().email().max(254)]),
  business_address: z.string().trim().max(1000), instagram_url: social, facebook_url: social, youtube_url: social,
});
export type ContactSettings = z.infer<typeof contactSchema>;
export const emptyContact: ContactSettings = { phone: "", whatsapp_number: "", email: "", business_address: "", instagram_url: "", facebook_url: "", youtube_url: "" };
export function whatsappOrderLink(number: string, order: { name: string; variant: string; quantity: number; price: number; url: string }) {
  if (!/^[1-9]\d{7,14}$/.test(number)) return null;
  const text = `Hello Veerja Eats! I would like to order:\nProduct: ${order.name}\nPack size: ${order.variant}\nQuantity: ${order.quantity}\nUnit price: ₹${order.price}\nTotal: ₹${order.price * order.quantity}\nProduct: ${order.url}\nPlease confirm availability and delivery.`;
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
