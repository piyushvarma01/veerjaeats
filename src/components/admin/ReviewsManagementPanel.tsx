import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { AdminMutation } from "@/lib/admin.functions";

type Product = { id: string; name: string };
type ReviewRow = { id: string; product_id: string | null; rating: number; created_at: string; status: string; admin_created: boolean };

export function ReviewsManagementPanel<T extends ReviewRow>({ products, reviews, renderReview, mutate, busy }: { products: Product[]; reviews: T[]; renderReview: (review: T) => ReactNode; mutate: (data: AdminMutation) => void; busy: boolean }) {
  const [productId, setProductId] = useState("general"), [name, setName] = useState(""), [city, setCity] = useState(""), [text, setText] = useState(""), [rating, setRating] = useState("5"), [featured, setFeatured] = useState(false);
  const [fProduct, setFProduct] = useState("all"), [fRating, setFRating] = useState("all"), [fStatus, setFStatus] = useState("all"), [fSource, setFSource] = useState("all"), [from, setFrom] = useState(""), [to, setTo] = useState("");
  const shown = reviews.filter((r) =>
    (fProduct === "all" || (fProduct === "general" ? r.product_id === null : r.product_id === fProduct))
    && (fRating === "all" || r.rating === Number(fRating))
    && (fStatus === "all" || r.status === fStatus)
    && (fSource === "all" || (fSource === "store") === r.admin_created)
    && (!from || r.created_at.slice(0, 10) >= from) && (!to || r.created_at.slice(0, 10) <= to));
  return <section className="rounded-xl border border-border bg-card p-5"><h2 className="font-display text-2xl font-semibold">Reviews Management</h2><p className="mt-2 text-sm text-muted-foreground">Reviews you add here are saved as "Added by store" and never shown as verified purchases. Customer reviews keep the customer's own rating and words; you can publish, hide or delete them.</p>
    <form className="mt-5 grid gap-4 rounded-lg border border-border p-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); mutate({ action: "createReview", customerName: name.trim(), city: city.trim(), rating: Number(rating), review: text.trim(), status: "approved", productId: productId === "general" ? null : productId, featured }); }}>
      <h3 className="font-semibold sm:col-span-2">Add a store review or rating</h3>
      <div><Label htmlFor="new-review-name">Customer name</Label><Input id="new-review-name" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={100} /></div>
      <div><Label htmlFor="new-review-city">City</Label><Input id="new-review-city" value={city} onChange={(e) => setCity(e.target.value)} maxLength={100} /></div>
      <div><Label htmlFor="new-review-product">Review product</Label><Select value={productId} onValueChange={setProductId}><SelectTrigger id="new-review-product"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="general">General homepage review</SelectItem>{products.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}</SelectContent></Select></div>
      <div><Label htmlFor="new-review-rating">Star rating</Label><Select value={rating} onValueChange={setRating}><SelectTrigger id="new-review-rating"><SelectValue /></SelectTrigger><SelectContent>{[5, 4, 3, 2, 1].map((n) => <SelectItem key={n} value={String(n)}>{n} stars</SelectItem>)}</SelectContent></Select></div>
      <div className="sm:col-span-2"><Label htmlFor="new-review-text">Customer feedback (optional)</Label><Textarea id="new-review-text" value={text} onChange={(e) => setText(e.target.value)} maxLength={2000} /></div>
      <label className="flex items-center gap-2"><Checkbox checked={featured} onCheckedChange={(v) => setFeatured(v === true)} />Feature on homepage</label><Button type="submit" disabled={busy || name.trim().length < 2}>Add store review</Button>
    </form>
    <div className="mt-6 grid gap-3 rounded-lg bg-secondary/50 p-4 sm:grid-cols-2 lg:grid-cols-6" role="group" aria-label="Filter reviews">
      <div><Label htmlFor="f-product">Product</Label><Select value={fProduct} onValueChange={setFProduct}><SelectTrigger id="f-product"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All products</SelectItem><SelectItem value="general">General reviews</SelectItem>{products.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}</SelectContent></Select></div>
      <div><Label htmlFor="f-rating">Rating</Label><Select value={fRating} onValueChange={setFRating}><SelectTrigger id="f-rating"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All ratings</SelectItem>{[5, 4, 3, 2, 1].map((n) => <SelectItem key={n} value={String(n)}>{n} stars</SelectItem>)}</SelectContent></Select></div>
      <div><Label htmlFor="f-status">Visibility</Label><Select value={fStatus} onValueChange={setFStatus}><SelectTrigger id="f-status"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All</SelectItem><SelectItem value="pending">Pending</SelectItem><SelectItem value="approved">Published</SelectItem><SelectItem value="rejected">Hidden</SelectItem></SelectContent></Select></div>
      <div><Label htmlFor="f-source">Written by</Label><Select value={fSource} onValueChange={setFSource}><SelectTrigger id="f-source"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">Everyone</SelectItem><SelectItem value="customer">Customers</SelectItem><SelectItem value="store">Store</SelectItem></SelectContent></Select></div>
      <div><Label htmlFor="f-from">From date</Label><Input id="f-from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></div>
      <div><Label htmlFor="f-to">To date</Label><Input id="f-to" type="date" value={to} onChange={(e) => setTo(e.target.value)} /></div>
    </div>
    <p className="mt-3 text-sm text-muted-foreground">Showing {shown.length} of {reviews.length} reviews</p>
    <div className="mt-4 grid gap-4 xl:grid-cols-2">{shown.map(renderReview)}{!shown.length && <p className="py-10 text-center text-sm text-muted-foreground xl:col-span-2">No reviews match these filters</p>}</div>
  </section>;
}
