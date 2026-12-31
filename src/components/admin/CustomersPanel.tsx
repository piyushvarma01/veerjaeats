import { Fragment, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ChevronDown, ChevronUp, Loader2, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getAdminCustomerAccounts } from "@/lib/customers.functions";
import { statusLabel } from "@/lib/order-tracking";
import { inr } from "@/lib/shop-data";
import { cn } from "@/lib/utils";

const when = (iso: string | null) => (iso ? new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }) : "Never");

export function CustomersPanel() {
  const load = useServerFn(getAdminCustomerAccounts);
  const accounts = useQuery({ queryKey: ["admin-customer-accounts"], queryFn: () => load() });
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const query = search.trim().toLowerCase();
  const rows = (accounts.data ?? []).filter((a) => !query || `${a.name} ${a.email}`.toLowerCase().includes(query));

  return (
    <section className="bg-card p-5 shadow-warm">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h2 className="font-display text-2xl font-semibold text-brown">Customer accounts</h2><p className="mt-1 text-sm text-muted-foreground">Registered customers, their sign-in activity and orders. Passwords are never stored here or shown.</p></div>
        <div className="relative"><Search className="absolute top-2.5 left-3 h-4 w-4 text-muted-foreground" /><Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Name or email" aria-label="Search customers" className="w-64 pl-9" /></div>
      </div>
      {accounts.isLoading && <div className="grid place-items-center py-16"><Loader2 className="h-6 w-6 animate-spin text-gold-deep" /></div>}
      {accounts.isError && <div className="py-10 text-center text-sm text-destructive">Customer accounts could not be loaded. <Button variant="outline" size="sm" onClick={() => void accounts.refetch()}>Try again</Button></div>}
      {accounts.data && (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="border-b border-border text-xs uppercase text-muted-foreground"><tr><th className="py-3">Customer</th><th>Email</th><th>Registered</th><th>Last login</th><th>Orders</th><th>Account status</th><th><span className="sr-only">Details</span></th></tr></thead>
            <tbody>
              {rows.map((a) => (
                <Fragment key={a.id}>
                  <tr className="border-b border-border/60">
                    <td className="py-4 font-medium text-brown">{a.name || "—"}{a.isAdmin && <span className="ml-2 rounded bg-gold/25 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-brown">Admin</span>}</td>
                    <td>{a.email}</td><td>{when(a.registeredAt)}</td><td>{when(a.lastLoginAt)}</td><td>{a.orders.length}</td>
                    <td><span className={cn("rounded-full px-2 py-1 text-[11px] font-semibold", a.status === "Active" ? "bg-leaf/12 text-leaf" : "bg-secondary text-muted-foreground")}>{a.status}</span></td>
                    <td className="text-right"><Button variant="outline" size="sm" aria-expanded={open === a.id} onClick={() => setOpen(open === a.id ? null : a.id)}>{open === a.id ? <ChevronUp /> : <ChevronDown />}History</Button></td>
                  </tr>
                  {open === a.id && (
                    <tr className="border-b border-border bg-beige/40"><td colSpan={7} className="p-4">
                      <div className="grid gap-6 md:grid-cols-2">
                        <div><h3 className="font-semibold text-brown">Order history</h3>
                          {a.orders.length ? <ul className="mt-2 space-y-1.5">{a.orders.map((o) => <li key={o.id} className="flex flex-wrap justify-between gap-2 border-b border-border/60 pb-1.5"><span className="font-medium">#{o.number}</span><span className="text-muted-foreground">{when(o.createdAt)}</span><span>{statusLabel(o.status)}</span><span className="font-semibold">{inr(o.total)}</span></li>)}</ul> : <p className="mt-2 text-muted-foreground">No orders yet</p>}
                          <p className="mt-3 text-sm">Total spent: <span className="font-semibold">{inr(a.orders.filter((o) => o.status !== "cancelled").reduce((sum, o) => sum + o.total, 0))}</span></p>
                        </div>
                        <div><h3 className="font-semibold text-brown">Login activity</h3>
                          {a.logins.length ? <ul className="mt-2 space-y-1.5">{a.logins.map((l, i) => <li key={`${l.at}-${i}`} className="flex flex-wrap justify-between gap-2 border-b border-border/60 pb-1.5"><span>{when(l.at)}</span><span className="text-muted-foreground">{l.method === "google" ? "Google" : "Email & password"} · {l.device}</span></li>)}</ul> : <p className="mt-2 text-muted-foreground">No sign-ins recorded since activity logging began.</p>}
                        </div>
                      </div>
                    </td></tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
          {!rows.length && <div className="py-14 text-center text-sm text-muted-foreground">No customer accounts found</div>}
        </div>
      )}
    </section>
  );
}
