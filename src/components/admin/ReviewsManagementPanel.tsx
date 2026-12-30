import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { AdminMutation } from "@/lib/admin.functions";
type Product = { id: string; name: string };
export function ReviewsManagementPanel({ products, mutate, busy, children }: { products: Product[]; mutate: (data: AdminMutation) => void; busy: boolean; children: ReactNode }) {
  const [productId, setProductId] = useState("general"), [name, setName] = useState(""), [city, setCity] = useState(""), [text, setText] = useState(""), [rating, setRating] = useState("5"), [featured, setFeatured] = useState(false);
  return <section className="rounded-xl border border-border bg-card p-5"><h2 className="font-display text-2xl font-semibold">Reviews Management</h2><p className="mt-2 text-sm text-muted-foreground">Publish real customer feedback, link it to the correct product and choose featured homepage reviews. Manually added reviews are not marked as verified purchases.</p>
    <form className="mt-5 grid gap-4 rounded-lg border border-border p-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); mutate({ action: "createReview", customerName: name.trim(), city: city.trim(), rating: Number(rating), review: text.trim(), status: "approved", productId: productId === "general" ? null : productId, featured }); }}>
      <div><Label htmlFor="new-review-name">Customer name</Label><Input id="new-review-name" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={100} /></div>
      <div><Label htmlFor="new-review-city">City</Label><Input id="new-review-city" value={city} onChange={(e) => setCity(e.target.value)} maxLength={100} /></div>
      <div><Label htmlFor="new-review-product">Review product</Label><Select value={productId} onValueChange={setProductId}><SelectTrigger id="new-review-product"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="general">General homepage review</SelectItem>{products.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}</SelectContent></Select></div>
      <div><Label htmlFor="new-review-rating">Star rating</Label><Select value={rating} onValueChange={setRating}><SelectTrigger id="new-review-rating"><SelectValue /></SelectTrigger><SelectContent>{[5, 4, 3, 2, 1].map((n) => <SelectItem key={n} value={String(n)}>{n} stars</SelectItem>)}</SelectContent></Select></div>
      <div className="sm:col-span-2"><Label htmlFor="new-review-text">Customer feedback</Label><Textarea id="new-review-text" value={text} onChange={(e) => setText(e.target.value)} required minLength={2} maxLength={2000} /></div>
      <label className="flex items-center gap-2"><Checkbox checked={featured} onCheckedChange={(v) => setFeatured(v === true)} />Feature on homepage</label><Button type="submit" disabled={busy || name.trim().length < 2 || text.trim().length < 2}>Add customer review</Button>
    </form><div className="mt-6 grid gap-4 xl:grid-cols-2">{children}</div>
  </section>;
}
