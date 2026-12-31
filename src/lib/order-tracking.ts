export const STAGES = [
  { status: "new", label: "Order Placed" },
  { status: "confirmed", label: "Order Confirmed" },
  { status: "processing", label: "Processing" },
  { status: "packed", label: "Packed" },
  { status: "shipped", label: "Shipped" },
  { status: "out_for_delivery", label: "Out for Delivery" },
  { status: "delivered", label: "Delivered" },
] as const;

export const ORDER_STATUSES = ["new", "confirmed", "processing", "packed", "shipped", "out_for_delivery", "delivered", "cancelled", "returned"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export function statusLabel(status: string): string {
  return STAGES.find((s) => s.status === status)?.label ?? (status === "cancelled" ? "Cancelled" : status === "returned" ? "Returned" : status);
}

type HistoryRow = { status: string; created_at: string };

/** Timeline steps: a stage is done when the order has reached or passed it; `at` is the latest recorded time for it. */
export function trackingSteps(status: string, history: HistoryRow[]) {
  let current = STAGES.findIndex((s) => s.status === status);
  if (current < 0) {
    // Cancelled or returned: show how far the order got before that.
    current = Math.max(-1, ...history.map((h) => STAGES.findIndex((s) => s.status === h.status)));
  }
  return STAGES.map((stage, index) => {
    const at = history.filter((h) => h.status === stage.status).map((h) => h.created_at).sort().pop() ?? null;
    return { ...stage, done: index <= current, current: index === current, at: index <= current ? at : null };
  });
}

/** Verified-purchase rule: a review is allowed only once the order is delivered. */
export function canReview(status: string): boolean {
  return status === "delivered";
}

export function paymentStatus(status: string): string {
  if (status === "delivered") return "Paid on delivery";
  if (status === "cancelled") return "Not charged";
  if (status === "returned") return "Refund as per return";
  return "Pay on delivery (pending)";
}
