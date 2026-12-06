export const formatINR = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export const formatGrams = (g: number) => (g < 1000 ? `${g} g` : `${g / 1000} kg`);

/** Price for `grams` of a fruit sold at `pricePerKg`, rounded to whole rupees. */
export const lineTotal = (pricePerKg: number, grams: number) => Math.round((pricePerKg * grams) / 1000);

export const tpl = (s: string, vars: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));

export function formatDate(d: Date, locale: "en" | "kn") {
  return new Intl.DateTimeFormat(locale === "kn" ? "kn-IN" : "en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(d);
}

/** YYYY-MM-DD in India time, for "today" comparisons. */
export const istDay = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

/** Strip +91 / 0 prefixes and return a 10-digit Indian mobile number, or null. */
export function normalizePhone(raw: string): string | null {
  let d = raw.replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  return /^[6-9]\d{9}$/.test(d) ? d : null;
}
