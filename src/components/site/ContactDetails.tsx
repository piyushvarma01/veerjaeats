import { useQuery } from "@tanstack/react-query";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { getSiteSettings } from "@/lib/storefront.functions";
export function useContactSettings() { return useQuery({ queryKey: ["storefront-settings"], queryFn: () => getSiteSettings(), refetchOnMount: "always" }).data; }
export function ContactDetails() {
  const settings = useContactSettings();
  return <div className="grid gap-2 text-sm break-words">
    {settings?.phone && <a href={`tel:${settings.phone.replace(/[^\d+]/g, "")}`} className="flex items-center gap-2 hover:underline"><Phone className="h-4 w-4 shrink-0" />{settings.phone}</a>}
    {settings?.email && <a href={`mailto:${settings.email}`} className="flex items-center gap-2 hover:underline"><Mail className="h-4 w-4 shrink-0" />{settings.email}</a>}
    {settings?.whatsapp_number && <a href={`https://wa.me/${settings.whatsapp_number}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:underline"><MessageCircle className="h-4 w-4 shrink-0" />WhatsApp</a>}
    {settings?.business_address && <p className="flex items-start gap-2 whitespace-pre-line"><MapPin className="mt-0.5 h-4 w-4 shrink-0" />{settings.business_address}</p>}
  </div>;
}
