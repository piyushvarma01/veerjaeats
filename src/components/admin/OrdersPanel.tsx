import { Fragment, useState } from "react";
import { ChevronDown, ChevronUp, Save, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { AdminMutation, getAdminData } from "@/lib/admin.functions";
import { ORDER_STATUSES, paymentStatus, statusLabel, type OrderStatus } from "@/lib/order-tracking";
import { inr } from "@/lib/shop-data";

type Order = Awaited<ReturnType<typeof getAdminData>>["orders"][number];
type Props = { orders: Order[]; mutate: (data: AdminMutation) => void; busy: boolean };
const when = (iso: string) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });

export function StatusSelect({ order, mutate, busy }: { order: Order; mutate: Props["mutate"]; busy: boolean }) {
  return (
    <Select disabled={busy} value={order.status} onValueChange={(value: OrderStatus) => mutate({ action: "orderStatus", id: order.id, value })}>
      <SelectTrigger className="w-44" aria-label={`Status of order ${order.order_number}`}><SelectValue /></SelectTrigger>
      <SelectContent>{ORDER_STATUSES.map((status) => <SelectItem key={status} value={status}>{statusLabel(status)}</SelectItem>)}</SelectContent>
    </Select>
  );
}

export function OrdersPanel({ orders, mutate, busy }: Props) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [open, setOpen] = useState<string | null>(null);
  const query = search.trim().toLowerCase();
  const filtered = orders.filter((o) => (status === "all" || o.status === status) && (!query || `${o.order_number} ${o.customers?.full_name ?? ""} ${o.customers?.mobile ?? ""}`.toLowerCase().includes(query)));

  return (
    <section className="bg-card p-5 shadow-warm">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h2 className="font-display text-2xl font-semibold text-brown">Orders</h2><p className="mt-1 text-sm text-muted-foreground">Search, update status and add tracking. Customers see changes on their order page automatically.</p></div>
        <div className="flex flex-wrap gap-3">
          <div className="relative"><Search className="absolute top-2.5 left-3 h-4 w-4 text-muted-foreground" /><Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Order ID or customer name" aria-label="Search orders" className="w-64 pl-9" /></div>
          <Select value={status} onValueChange={setStatus}><SelectTrigger className="w-44" aria-label="Filter by status"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All statuses</SelectItem>{ORDER_STATUSES.map((s) => <SelectItem key={s} value={s}>{statusLabel(s)}</SelectItem>)}</SelectContent></Select>
        </div>
      </div>
      <p className="mt-4 text-sm text-muted-foreground">{filtered.length} of {orders.length} orders</p>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[920px] text-left text-sm">
          <thead className="border-b border-border text-xs uppercase text-muted-foreground"><tr><th className="py-3">Order</th><th>Customer</th><th>Items</th><th>Date</th><th>Total</th><th>Status</th><th><span className="sr-only">Details</span></th></tr></thead>
          <tbody>
            {filtered.map((order) => (
              <Fragment key={order.id}>
                <tr className="border-b border-border/60">
                  <td className="py-4 font-semibold text-brown">#{order.order_number}</td>
                  <td><p>{order.customers?.full_name}</p><p className="text-xs text-muted-foreground">{order.customers?.mobile}</p></td>
                  <td>{order.order_items.reduce((sum, item) => sum + item.quantity, 0)}</td>
                  <td>{new Date(order.created_at).toLocaleDateString("en-IN")}</td>
                  <td className="font-semibold">{inr(order.total)}</td>
                  <td><StatusSelect order={order} mutate={mutate} busy={busy} /></td>
                  <td className="text-right"><Button variant="outline" size="sm" aria-expanded={open === order.id} onClick={() => setOpen(open === order.id ? null : order.id)}>{open === order.id ? <ChevronUp /> : <ChevronDown />}Details</Button></td>
                </tr>
                {open === order.id && <tr className="border-b border-border bg-beige/40"><td colSpan={7} className="p-4"><OrderDetails key={`${order.id}-${order.updated_at}`} order={order} mutate={mutate} busy={busy} /></td></tr>}
              </Fragment>
            ))}
          </tbody>
        </table>
        {!filtered.length && <div className="py-14 text-center text-sm text-muted-foreground">No orders found</div>}
      </div>
    </section>
  );
}

function OrderDetails({ order, mutate, busy }: { order: Order; mutate: Props["mutate"]; busy: boolean }) {
  const [trackingNumber, setTrackingNumber] = useState(order.tracking_number);
  const [courierName, setCourierName] = useState(order.courier_name);
  const [trackingUrl, setTrackingUrl] = useState(order.tracking_url);
  const [expected, setExpected] = useState(order.expected_delivery ?? "");
  const c = order.customers;
  const urlOk = trackingUrl.trim() === "" || /^https:\/\/\S+$/.test(trackingUrl.trim());
  const history = [...order.order_status_history].sort((a, b) => a.created_at.localeCompare(b.created_at));
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <div>
        <h3 className="font-semibold text-brown">Items</h3>
        <ul className="mt-2 space-y-1.5 text-sm">{order.order_items.map((i) => <li key={i.id} className="flex justify-between gap-3"><span>{i.product_name} <span className="text-muted-foreground">· {i.size_label} × {i.quantity}</span></span><span className="font-medium">{inr(i.price * i.quantity)}</span></li>)}</ul>
        <p className="mt-3 text-sm">Payment: <span className="font-medium">{order.payment_method}</span> · {paymentStatus(order.status)}</p>
        <h3 className="mt-4 font-semibold text-brown">Delivery address</h3>
        {c ? <address className="mt-1 text-sm not-italic text-muted-foreground"><p className="text-foreground">{c.full_name}</p><p>{c.address}</p><p>{c.city}, {c.state} – {c.pin}</p><p>{c.mobile} · {c.email}</p></address> : <p className="mt-1 text-sm text-muted-foreground">Not available</p>}
        <p className="mt-3 text-xs text-muted-foreground">{order.user_id ? "Placed from a customer account" : "Placed before sign-in was required (no account linked)"}</p>
      </div>
      <form className="grid content-start gap-3" onSubmit={(e) => { e.preventDefault(); mutate({ action: "orderTracking", id: order.id, trackingNumber: trackingNumber.trim(), courierName: courierName.trim(), trackingUrl: trackingUrl.trim(), expectedDelivery: expected || null }); }}>
        <h3 className="font-semibold text-brown">Shipment tracking</h3>
        <div><Label htmlFor={`courier-${order.id}`}>Courier partner</Label><Input id={`courier-${order.id}`} value={courierName} onChange={(e) => setCourierName(e.target.value)} maxLength={80} placeholder="e.g. Delhivery" /></div>
        <div><Label htmlFor={`tracking-${order.id}`}>Tracking number</Label><Input id={`tracking-${order.id}`} value={trackingNumber} onChange={(e) => setTrackingNumber(e.target.value)} maxLength={80} /></div>
        <div><Label htmlFor={`url-${order.id}`}>Tracking link</Label><Input id={`url-${order.id}`} type="url" value={trackingUrl} onChange={(e) => setTrackingUrl(e.target.value)} maxLength={500} placeholder="https://…" aria-invalid={!urlOk} />{!urlOk && <p className="mt-1 text-xs text-destructive">The link must start with https://</p>}</div>
        <div><Label htmlFor={`eta-${order.id}`}>Expected delivery date</Label><Input id={`eta-${order.id}`} type="date" value={expected} onChange={(e) => setExpected(e.target.value)} /></div>
        <Button type="submit" disabled={busy || !urlOk} className="justify-self-start"><Save />Save tracking</Button>
      </form>
      <div>
        <h3 className="font-semibold text-brown">Status history</h3>
        <ol className="mt-2 space-y-2 text-sm">{history.map((h, i) => <li key={`${h.status}-${h.created_at}-${i}`} className="flex justify-between gap-3 border-b border-border/60 pb-2"><span className="font-medium">{statusLabel(h.status)}</span><span className="text-muted-foreground">{when(h.created_at)}</span></li>)}</ol>
      </div>
    </div>
  );
}
