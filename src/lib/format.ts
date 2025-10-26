export function formatCNY(priceInCents: number, options?: { currencySymbol?: string }) {
  const symbol = options?.currencySymbol ?? "￥";
  if (priceInCents <= 0) {
    return "免费";
  }
  return `${symbol}${(priceInCents / 100).toFixed(2)}`;
}

export function formatDate(value: Date | string, locale = "zh-CN") {
  const date = value instanceof Date ? value : new Date(value);
  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "short",
    day: "2-digit",
  }).format(date);
}

export function formatDuration(totalMinutes: number) {
  if (totalMinutes <= 0) return "0 分钟";

  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) return `${minutes} 分钟`;
  if (minutes === 0) return `${hours} 小时`;
  return `${hours} 小时 ${minutes} 分钟`;
}
