function extractNumericPortion(value) {
  const raw = String(value ?? "").trim();
  const match = raw.match(/\d[\d,]*(?:\.\d+)?/);
  return match ? match[0] : "";
}

export function getCurrencyPrefix(language = "en") {
  return language === "ke" ? "KES " : "₹";
}

export function parseCurrencyNumber(value) {
  return parseFloat(String(value ?? "").replace(/[^0-9.]/g, "")) || 0;
}

export function formatCurrencyDisplay(value, language = "en") {
  if (value == null || value === "") return "";
  const numericPortion = extractNumericPortion(value);
  if (!numericPortion) return String(value);
  return `${getCurrencyPrefix(language)}${numericPortion}`;
}

export function formatCurrencyAmount(amount, language = "en", decimals = 2) {
  const numeric = Number(amount || 0);
  const safeAmount = Number.isFinite(numeric) ? numeric : 0;
  return `${getCurrencyPrefix(language)}${safeAmount.toFixed(decimals)}`;
}
