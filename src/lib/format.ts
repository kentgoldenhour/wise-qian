import type { CurrencyCode } from '@/types/finance';

const CURRENCY_CONFIG: Record<
  CurrencyCode,
  { locale: string; symbol: string; decimals: number }
> = {
  IDR: { locale: 'id-ID', symbol: 'Rp', decimals: 0 },
  USD: { locale: 'en-US', symbol: '$', decimals: 2 },
  SGD: { locale: 'en-SG', symbol: 'S$', decimals: 2 },
};

/**
 * Formats an integer amount into currency string.
 * IDR values are stored and displayed as whole integers (no decimals).
 */
export function formatCurrency(
  amount: number,
  currency: CurrencyCode = 'IDR',
  options?: { signed?: boolean }
): string {
  const cfg = CURRENCY_CONFIG[currency];
  const absValue = Math.abs(Math.round(amount));
  const formattedNumber = new Intl.NumberFormat(cfg.locale, {
    maximumFractionDigits: cfg.decimals,
    minimumFractionDigits: cfg.decimals,
  }).format(absValue);

  const prefix =
    amount < 0 ? '-' : options?.signed && amount > 0 ? '+' : '';

  return `${prefix}${cfg.symbol}${formattedNumber}`;
}

/**
 * Compact format for chart axes & small badges (e.g., Rp4.2jt, Rp850rb).
 */
export function formatCompactIDR(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (abs >= 1_000_000) {
    const val = (abs / 1_000_000).toFixed(1).replace(/\.0$/, '');
    return `${sign}Rp${val}jt`;
  }
  if (abs >= 1_000) {
    const val = Math.round(abs / 1_000);
    return `${sign}Rp${val}rb`;
  }
  return `${sign}Rp${abs}`;
}

export function formatShortDate(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
  }).format(date);
}

export function formatFullDate(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function getMonthKey(isoDate: string): string {
  return isoDate.slice(0, 7);
}
