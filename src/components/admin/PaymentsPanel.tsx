import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { getAdminPaymentSettings, saveAdminPaymentSettings } from "@/lib/payments.functions";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

export function PaymentsPanel() {
  const load = useServerFn(getAdminPaymentSettings);
  const save = useServerFn(saveAdminPaymentSettings);
  const qc = useQueryClient();
  const settings = useQuery({ queryKey: ["admin-payment-settings"], queryFn: () => load() });
  const [draft, setDraft] = useState<boolean | null>(null);
  const checked = draft ?? settings.data?.cod_enabled ?? false;
  const mutation = useMutation({
    mutationFn: (codEnabled: boolean) => save({ data: { codEnabled } }),
    onSuccess: async () => {
      await Promise.all([qc.invalidateQueries({ queryKey: ["admin-payment-settings"] }), qc.invalidateQueries({ queryKey: ["checkout-payment-options"] })]);
      setDraft(null);
      toast.success("Payment settings saved");
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Could not save payment settings"),
  });
  return <section className="mt-8 max-w-3xl rounded-xl border border-border bg-card p-5 sm:p-6">
    <h2 className="font-display text-2xl font-semibold text-foreground">Payments & gateway</h2>
    <p className="mt-2 text-sm text-muted-foreground">Only cash on delivery is available now. You control whether customers can order using COD.</p>
    {settings.isLoading ? <p className="mt-5 flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Loading payment settings…</p>
      : settings.isError ? <div className="mt-5"><p role="alert" className="text-destructive">Could not load payment settings.</p><Button variant="outline" className="mt-3" onClick={() => void settings.refetch()}>Retry payment settings</Button></div>
      : <>
        <div className="mt-5 flex items-center justify-between gap-4 rounded-lg border border-border p-4">
          <div><label htmlFor="payments-cod" className="font-medium text-foreground">Cash on delivery (COD)</label><p className="mt-1 text-xs text-muted-foreground">Customers pay when their order arrives.</p></div>
          <Switch id="payments-cod" checked={checked} disabled={mutation.isPending} onCheckedChange={setDraft} />
        </div>
        {!checked && <p className="mt-3 text-sm text-destructive">With COD off and no online gateway connected, customers cannot place orders.</p>}
        <div className="mt-4 divide-y divide-border rounded-lg border border-border px-4">
          {["UPI / PhonePe", "Debit & credit cards", "Net banking", "Wallets"].map((name) => <div key={name} className="flex items-center justify-between gap-4 py-3"><span className="text-sm text-muted-foreground">{name}</span><span className="text-xs text-muted-foreground">Off · gateway not connected</span></div>)}
        </div>
        <Button className="mt-5" disabled={mutation.isPending || draft === null} onClick={() => mutation.mutate(checked)}>{mutation.isPending ? <Loader2 className="animate-spin" /> : <Save />}Save payment settings</Button>
      </>}
    <div className="mt-6 border-t border-border pt-4"><h3 className="font-medium text-foreground">Online gateway: Not connected</h3><p className="mt-2 text-sm text-muted-foreground">Online payment setup is paused. A secure service connection is required before UPI, cards, net banking or wallets can be enabled. Never enter secret keys in product or customer fields.</p></div>
  </section>;
}