import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Camera, Check, ChevronDown, ChevronUp, CreditCard, Loader2, LogOut, MapPin, Package, Star, Truck, Video, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Toaster } from "@/components/ui/sonner";
import { supabase } from "@/integrations/supabase/client";
import { toWebP } from "@/lib/image-webp";
import { getMyOrders, submitReview } from "@/lib/reviews.functions";
import { inr } from "@/lib/shop-data";
import { canReview, paymentStatus, statusLabel, trackingSteps } from "@/lib/order-tracking";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/account")({
  head: () => ({ meta: [
    { title: "My Orders & Tracking — Veerja Eats" },
    { name: "description", content: "See your Veerja Eats orders and review the products you bought." },
    { property: "og:title", content: "My Account — Veerja Eats" },
    { property: "og:description", content: "Your Veerja Eats orders and reviews." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: AccountPage,
});

type Target = { orderId: string; productId: string; productName: string };
type MyOrders = Awaited<ReturnType<typeof getMyOrders>>;
type Order = MyOrders["orders"][number];

const when = (iso: string) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
const day = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

/** Refreshes the order list the moment the store changes an order's status, with a timed refresh as backup. */
function useLiveOrders() {
  const qc = useQueryClient();
  useEffect(() => {
    const channel = supabase
      .channel(`my-order-status-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "order_status_history" }, () => { void qc.invalidateQueries({ queryKey: ["my-orders"] }); })
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [qc]);
}

function AccountPage() {
  const fetchOrders = useServerFn(getMyOrders);
  const q = useQuery({ queryKey: ["my-orders"], queryFn: () => fetchOrders(), refetchInterval: 20000, refetchOnWindowFocus: true });
  const qc = useQueryClient(); const navigate = useNavigate();
  const [target, setTarget] = useState<Target | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  useLiveOrders();
  const signOut = async () => { await qc.cancelQueries(); qc.clear(); await supabase.auth.signOut(); await navigate({ to: "/", replace: true }); };

  return (
    <main className="min-h-screen bg-background">
      <header className="border-b border-gold/30 bg-brown">
        <div className="mx-auto grid max-w-4xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 sm:px-6">
          <Link to="/" aria-label="Veerja Eats home" className="min-w-0"><BrandLogo tone="light" className="h-11" /></Link>
          <Button variant="outline" size="sm" onClick={signOut} className="shrink-0 border-cream/40 bg-transparent text-cream hover:bg-cream/10 hover:text-cream"><LogOut /> Sign out</Button>
        </div>
      </header>
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <Link to="/shop" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" /> Continue shopping</Link>
        <h1 className="mt-5 font-display text-4xl font-semibold text-foreground">My orders</h1>
        {q.data?.email && <p className="mt-1 text-sm text-muted-foreground">Signed in as {q.data.email}</p>}

        {q.isLoading && <div className="grid place-items-center py-20"><Loader2 className="h-7 w-7 animate-spin text-gold-deep" /></div>}
        {q.isError && <p className="mt-8 rounded-lg border border-destructive/30 p-6 text-destructive">We couldn't load your orders. Please refresh.</p>}
        {q.data && q.data.orders.length === 0 && (
          <div className="mt-10 rounded-xl border border-border bg-card p-10 text-center">
            <Package className="mx-auto h-10 w-10 text-gold-deep" />
            <p className="mt-3 font-medium text-foreground">No orders yet</p>
            <p className="mt-1 text-sm text-muted-foreground">Orders you place will show up here with live tracking.</p>
            <Button asChild className="mt-5"><Link to="/shop">Shop now</Link></Button>
          </div>
        )}
        <div className="mt-8 space-y-4">
          {q.data?.orders.map((order) => (
            <OrderCard key={order.id} order={order} data={q.data} expanded={open === order.id} onToggle={() => setOpen(open === order.id ? null : order.id)} onReview={setTarget} />
          ))}
        </div>

        {q.data && q.data.reviews.length > 0 && (
          <section className="mt-12">
            <h2 className="font-display text-3xl font-semibold text-foreground">My reviews</h2>
            <ul className="mt-5 space-y-3">
              {q.data.reviews.map((r) => (
                <li key={r.id} className="rounded-xl border border-border bg-card p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-medium text-foreground">{(r.product_id && q.data.products[r.product_id]?.name) || "Product"}</p>
                    <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", r.status === "approved" ? "bg-leaf/12 text-leaf" : r.status === "pending" ? "bg-gold/20 text-gold-deep" : "bg-secondary text-muted-foreground")}>{r.status === "approved" ? "Published" : r.status === "pending" ? "Waiting for approval" : "Not published"}</span>
                  </div>
                  <p className="mt-1 flex items-center gap-2 text-sm"><span className="flex text-gold" aria-label={`${r.rating} out of 5 stars`}>{[1, 2, 3, 4, 5].map((n) => <Star key={n} className={cn("h-4 w-4", n <= r.rating ? "fill-current" : "opacity-30")} />)}</span><span className="text-xs text-muted-foreground">{day(r.created_at)}</span></p>
                  {r.review && <p className="mt-2 text-sm leading-6 text-muted-foreground">{r.review}</p>}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
      <ReviewDialog target={target} onClose={() => setTarget(null)} onDone={() => { setTarget(null); void q.refetch(); }} />
      <Toaster />
    </main>
  );
}

function OrderCard({ order, data, expanded, onToggle, onReview }: { order: Order; data: MyOrders; expanded: boolean; onToggle: () => void; onReview: (t: Target) => void }) {
  const steps = trackingSteps(order.status, order.order_status_history);
  const stopped = order.status === "cancelled" || order.status === "returned";
  const c = order.customers;
  return (
    <article className="rounded-xl border border-border bg-card p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div><p className="font-semibold text-foreground">Order #{order.order_number}</p><p className="text-xs text-muted-foreground">Placed on {when(order.created_at)}</p></div>
        <div className="flex items-center gap-3"><span data-testid="order-status" className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", order.status === "delivered" ? "bg-leaf/12 text-leaf" : stopped ? "bg-secondary text-muted-foreground" : "bg-gold/20 text-gold-deep")}>{statusLabel(order.status)}</span><span className="font-semibold">{inr(order.total)}</span></div>
      </div>
      <ul className="mt-4 divide-y divide-border">
        {order.order_items.map((item) => {
          const done = data.reviews.find((r) => r.order_id === order.id && r.product_id === item.product_id);
          const product = data.products[item.product_id];
          return (
            <li key={item.id} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 py-3 sm:grid-cols-[auto_minmax(0,1fr)_auto]">
              <span className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-lg border border-border bg-beige/50">{product?.image ? <img src={product.image} alt={item.product_name} loading="lazy" width={64} height={64} className="h-full w-full object-contain" /> : <Package className="h-6 w-6 text-gold-deep" />}</span>
              <div className="min-w-0"><p className="truncate text-sm font-medium text-foreground">{item.product_name}</p><p className="text-xs text-muted-foreground">{item.size_label} · Qty {item.quantity} · {inr(item.price)} each</p></div>
              <div className="col-span-2 sm:col-span-1 sm:text-right">
                {canReview(order.status) && (done
                  ? <span className="text-xs text-muted-foreground">{done.status === "approved" ? "Review published" : done.status === "pending" ? "Review waiting for approval" : "Review not published"}</span>
                  : <Button size="sm" variant="outline" onClick={() => onReview({ orderId: order.id, productId: item.product_id, productName: item.product_name })}><Star /> Rate & review</Button>)}
              </div>
            </li>
          );
        })}
      </ul>
      <Button variant="outline" size="sm" onClick={onToggle} aria-expanded={expanded} className="mt-2">{expanded ? <ChevronUp /> : <ChevronDown />}{expanded ? "Hide order details" : "View order & tracking"}</Button>

      {expanded && (
        <div className="mt-5 border-t border-border pt-5">
          {stopped && <p className="mb-4 rounded-md bg-secondary px-3 py-2 text-sm font-medium text-foreground">This order was {order.status}.</p>}
          <h3 className="font-display text-xl font-semibold text-foreground">Order tracking</h3>
          <ol className="mt-4 grid gap-0 md:grid-cols-7" aria-label="Order tracking timeline">
            {steps.map((step, i) => (
              <li key={step.status} aria-current={step.current ? "step" : undefined} className="relative grid grid-cols-[auto_minmax(0,1fr)] gap-3 pb-5 last:pb-0 md:block md:pb-0 md:text-center">
                {i < steps.length - 1 && <span aria-hidden="true" className={cn("absolute top-7 left-3.5 h-full w-0.5 md:top-3.5 md:left-1/2 md:h-0.5 md:w-full", steps[i + 1]?.done ? "bg-leaf" : "bg-border")} />}
                <span className={cn("relative z-10 grid h-7 w-7 place-items-center rounded-full border-2 md:mx-auto", step.done ? "border-leaf bg-leaf text-cream" : "border-border bg-card text-muted-foreground", step.current && !stopped && "ring-4 ring-leaf/20")}>{step.done ? <Check className="h-4 w-4" /> : <span className="h-1.5 w-1.5 rounded-full bg-current" />}</span>
                <div className="min-w-0 md:mt-2 md:px-1">
                  <p className={cn("text-sm font-medium", step.done ? "text-foreground" : "text-muted-foreground")}>{step.label}</p>
                  <p className="text-xs text-muted-foreground">{step.at ? when(step.at) : step.done ? "" : "Pending"}</p>
                </div>
              </li>
            ))}
          </ol>

          <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
            <div className="rounded-lg border border-border p-4">
              <dt className="flex items-center gap-2 font-semibold text-foreground"><Truck className="h-4 w-4 text-leaf" /> Delivery</dt>
              <dd className="mt-2 space-y-1 text-muted-foreground">
                <p>Expected delivery: <span className="font-medium text-foreground">{order.expected_delivery ? day(order.expected_delivery) : "We'll update this soon"}</span></p>
                {order.courier_name && <p>Courier: <span className="font-medium text-foreground">{order.courier_name}</span></p>}
                {order.tracking_number && <p>Tracking number: <span className="font-medium text-foreground">{order.tracking_number}</span></p>}
                {order.tracking_url && <a href={order.tracking_url} target="_blank" rel="noopener noreferrer" className="inline-block font-medium text-leaf underline">Track with courier</a>}
              </dd>
            </div>
            <div className="rounded-lg border border-border p-4">
              <dt className="flex items-center gap-2 font-semibold text-foreground"><MapPin className="h-4 w-4 text-leaf" /> Delivery address</dt>
              <dd className="mt-2 text-muted-foreground">{c ? <><p className="font-medium text-foreground">{c.full_name}</p><p>{c.address}</p><p>{c.city}, {c.state} – {c.pin}</p><p>Phone: {c.mobile}</p></> : "Not available"}</dd>
            </div>
            <div className="rounded-lg border border-border p-4 sm:col-span-2">
              <dt className="flex items-center gap-2 font-semibold text-foreground"><CreditCard className="h-4 w-4 text-leaf" /> Payment</dt>
              <dd className="mt-2 grid gap-1 text-muted-foreground sm:grid-cols-2">
                <p>Method: <span className="font-medium text-foreground">{order.payment_method}</span></p>
                <p>Status: <span className="font-medium text-foreground">{paymentStatus(order.status)}</span></p>
                <p>Items total: <span className="font-medium text-foreground">{inr(order.subtotal)}</span></p>
                <p>Delivery: <span className="font-medium text-foreground">{order.delivery === 0 ? "Free" : inr(order.delivery)}</span></p>
                <p className="sm:col-span-2">Total amount: <span className="text-base font-semibold text-foreground">{inr(order.total)}</span></p>
              </dd>
            </div>
          </dl>
        </div>
      )}
    </article>
  );
}

type Picked = { file: File; kind: "photo" | "video"; preview: string };

function ReviewDialog({ target, onClose, onDone }: { target: Target | null; onClose: () => void; onDone: () => void }) {
  const submit = useServerFn(submitReview);
  const [rating, setRating] = useState(5);
  const [files, setFiles] = useState<Picked[]>([]);
  const [busy, setBusy] = useState(false);

  const add = (list: FileList | null) => {
    if (!list) return;
    const next = [...files];
    for (const file of Array.from(list)) {
      const kind = file.type.startsWith("video/") ? "video" : file.type.startsWith("image/") ? "photo" : null;
      if (!kind) { toast.error(`${file.name} isn't a photo or video`); continue; }
      if (kind === "photo" && file.size > 10 * 1024 * 1024) { toast.error("Photos must be under 10 MB"); continue; }
      if (kind === "video" && (file.size > 50 * 1024 * 1024 || !["video/mp4", "video/webm"].includes(file.type))) { toast.error("Videos must be MP4 or WebM, under 50 MB"); continue; }
      if (next.filter((f) => f.kind === kind).length >= (kind === "photo" ? 5 : 2)) { toast.error(kind === "photo" ? "Up to 5 photos" : "Up to 2 videos"); continue; }
      next.push({ file, kind, preview: URL.createObjectURL(file) });
    }
    setFiles(next);
  };

  const send = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!target) return;
    const form = new FormData(e.currentTarget);
    setBusy(true);
    try {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) throw new Error("Please sign in again");
      const media: { path: string; kind: "photo" | "video" }[] = [];
      for (const f of files) {
        const file = f.kind === "photo" ? await toWebP(f.file, 0.85, 1600) : f.file;
        const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || (f.kind === "photo" ? "webp" : "mp4");
        const path = `${u.user.id}/${crypto.randomUUID()}.${ext}`;
        const { error } = await supabase.storage.from("review-media").upload(path, file, { contentType: file.type });
        if (error) throw new Error(`Upload failed: ${error.message}`);
        media.push({ path, kind: f.kind });
      }
      await submit({ data: {
        orderId: target.orderId, productId: target.productId, rating,
        name: String(form.get("name") ?? ""), city: String(form.get("city") ?? ""), review: String(form.get("review") ?? ""), media,
      } });
      toast.success("Thank you! Your review will appear once approved.");
      setFiles([]); setRating(5); onDone();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not send your review");
    } finally { setBusy(false); }
  };

  return (
    <Dialog open={Boolean(target)} onOpenChange={(o) => !o && !busy && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogTitle className="font-display text-2xl">Review {target?.productName}</DialogTitle>
        <form onSubmit={send} className="space-y-4">
          <div className="flex gap-1" role="radiogroup" aria-label="Rating">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} stars`} onClick={() => setRating(n)}>
                <Star className={cn("h-8 w-8 text-gold", n <= rating ? "fill-current" : "opacity-30")} />
              </button>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><Label htmlFor="rv-name">Your name</Label><Input id="rv-name" name="name" required minLength={2} maxLength={100} /></div>
            <div><Label htmlFor="rv-city">City</Label><Input id="rv-city" name="city" maxLength={100} /></div>
          </div>
          <div><Label htmlFor="rv-text">Your review (optional)</Label><Textarea id="rv-text" name="review" maxLength={2000} rows={4} placeholder="How did you like it?" /></div>
          <div>
            <Label>Photos & videos (optional)</Label>
            <label className="mt-1.5 flex cursor-pointer items-center justify-center gap-3 rounded-lg border-2 border-dashed border-gold-deep/35 bg-beige/50 p-4 text-sm text-brown hover:bg-gold/5">
              <Camera className="h-5 w-5" /><Video className="h-5 w-5" /> Add up to 5 photos and 2 videos
              <input type="file" multiple accept="image/jpeg,image/png,image/webp,video/mp4,video/webm" className="sr-only" disabled={busy} onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
            </label>
            {files.length > 0 && (
              <div className="mt-3 grid grid-cols-4 gap-2">
                {files.map((f, i) => (
                  <div key={f.preview} className="relative aspect-square overflow-hidden rounded-md border border-border bg-secondary">
                    {f.kind === "photo" ? <img src={f.preview} alt="" className="h-full w-full object-cover" /> : <video src={f.preview} className="h-full w-full object-cover" muted />}
                    <button type="button" aria-label="Remove" onClick={() => setFiles(files.filter((_, j) => j !== i))} className="absolute top-1 right-1 grid h-6 w-6 place-items-center rounded-full bg-background/90"><X className="h-3.5 w-3.5" /></button>
                  </div>
                ))}
              </div>
            )}
          </div>
          <Button type="submit" disabled={busy} className="w-full">{busy ? <><Loader2 className="animate-spin" /> Sending…</> : "Submit review"}</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
