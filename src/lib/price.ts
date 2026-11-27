/**
 * Single source of truth for prices. Prices are always stored in USD
 * (prix_usd / price_per_night_usd); conversion to CDF happens only for display
 * and for reading user-typed filter values. Nothing here writes to the database.
 */

export type Currency = 'USD' | 'CDF';

export const USD_TO_CDF_RATE = 2800;
export const CURRENCY_STORAGE_KEY = 'congo-logement-currency';

// Non-breaking space: looks like a normal space but keeps "14 000 FC" on one line.
const NBSP = ' ';

export function isCurrency(value: unknown): value is Currency {
  return value === 'USD' || value === 'CDF';
}

/** Groups thousands with a space: 14000 -> "14 000", 1234.5 -> "1 234,50". */
export function formatNumber(value: number, maxDecimals = 0): string {
  const safe = Number.isFinite(value) ? value : 0;
  const negative = safe < 0;
  const factor = 10 ** maxDecimals;
  const rounded = Math.round(Math.abs(safe) * factor) / factor;
  const integerPart = Math.trunc(rounded);
  const fraction = Math.round((rounded - integerPart) * factor);
  const grouped = String(integerPart).replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  const decimals = fraction > 0 ? `,${String(fraction).padStart(maxDecimals, '0')}` : '';
  return `${negative ? '-' : ''}${grouped}${decimals}`;
}

/** Converts a stored USD amount to what is shown for the selected currency. */
export function convertFromUsd(usdValue: number, currency: Currency): number {
  const usd = Number(usdValue ?? 0);
  return currency === 'CDF' ? Math.round(usd * USD_TO_CDF_RATE) : usd;
}

/** The one formatter used for every price on screen. Input is always USD. */
export function formatPrice(usdValue: number | null | undefined, currency: Currency): string {
  const usd = Number(usdValue ?? 0);
  if (currency === 'CDF') {
    return `${formatNumber(convertFromUsd(usd, 'CDF'))}${NBSP}FC`;
  }
  return `${formatNumber(usd, 2)}${NBSP}$`;
}

/** Parses a typed amount such as "14 000" or "12,5". Returns null when empty or invalid. */
export function parseAmount(text: string): number | null {
  const cleaned = String(text ?? '').replace(/[\s  ]/g, '').replace(',', '.');
  if (!cleaned) return null;
  const value = Number(cleaned);
  return Number.isFinite(value) ? value : null;
}

/** Converts an amount typed in the selected currency to USD for comparing with prix_usd. */
export function typedAmountToUsd(text: string, currency: Currency): number | null {
  const value = parseAmount(text);
  if (value === null) return null;
  return currency === 'CDF' ? value / USD_TO_CDF_RATE : value;
}

/** The stored USD price of a listing: per-night price for hotels, otherwise prix_usd. */
export function getListingPriceUsd(listing: {
  category?: string;
  prix_usd?: number | null;
  price_per_night_usd?: number | null;
}): number {
  const value = listing.category === 'hotel'
    ? listing.price_per_night_usd ?? listing.prix_usd
    : listing.prix_usd ?? listing.price_per_night_usd;
  return Number(value ?? 0);
}

export function currencyLabel(currency: Currency): string {
  return currency === 'CDF' ? 'FC' : 'USD';
}
