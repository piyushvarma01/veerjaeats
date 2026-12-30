export function productReviews<T extends { product_id: string | null; status: string }>(rows: T[], productId: string): T[] { return rows.filter((r) => r.product_id === productId && r.status === "approved"); }
export function featuredReviews<T extends { status: string; is_featured: boolean }>(rows: T[]): T[] { return rows.filter((r) => r.status === "approved" && r.is_featured); }
