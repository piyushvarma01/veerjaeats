import { test, expect } from "bun:test";
import { trackingSteps, canReview, STAGES } from "./order-tracking.ts";
import { orderPackSizes } from "./catalog-selection.ts";
test("tracking has the seven stages in order", () => { expect(STAGES.map((s) => s.label)).toEqual(["Order Placed", "Order Confirmed", "Processing", "Packed", "Shipped", "Out for Delivery", "Delivered"]); });
test("timeline marks stages up to the current status with their times", () => {
  const steps = trackingSteps("shipped", [{ status: "new", created_at: "2026-01-01T10:00:00Z" }, { status: "shipped", created_at: "2026-01-03T09:00:00Z" }]);
  expect(steps.filter((s) => s.done).map((s) => s.status)).toEqual(["new", "confirmed", "processing", "packed", "shipped"]);
  expect(steps.find((s) => s.current)?.status).toBe("shipped");
  expect(steps[0].at).toBe("2026-01-01T10:00:00Z"); expect(steps[1].at).toBeNull(); expect(steps[6].done).toBe(false);
});
test("reviews are allowed only after delivery", () => { expect(canReview("delivered")).toBe(true); for (const s of ["new", "confirmed", "processing", "packed", "shipped", "out_for_delivery", "cancelled", "returned"]) expect(canReview(s)).toBe(false); });
test("1 Litre packs come first, then 500 ml, then the rest", () => { expect(orderPackSizes([{ label: "500ML" }, { label: "5000ml" }, { label: "1000ML" }, { label: "250 ml" }]).map((v) => v.label)).toEqual(["1000ML", "500ML", "250 ml", "5000ml"]); expect(orderPackSizes([{ label: "500 ml" }, { label: "1 Litre" }]).map((v) => v.label)).toEqual(["1 Litre", "500 ml"]); });
