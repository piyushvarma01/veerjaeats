export function requireCod(codEnabled: boolean, method: string) {
  if (method !== "cod") throw new Error("Online payments are not set up yet. Please use cash on delivery.");
  if (!codEnabled) throw new Error("Cash on delivery is currently unavailable. Please contact the store.");
}