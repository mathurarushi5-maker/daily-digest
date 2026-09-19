/** Helpers for the Competitor intel stock watchlist, backed by the Finnhub
 *  quote API (https://finnhub.io). The API key is a user-supplied credential,
 *  so it's kept in its own localStorage entry rather than in the main
 *  DigestData blob (which is treated as prototype content, not a secret). */

const FINNHUB_KEY_STORAGE = "daily-digest:finnhub-key";

export interface StockQuote {
  symbol: string;
  price: number;
  change: number;
  percentChange: number;
}

export function getFinnhubKey(): string {
  return localStorage.getItem(FINNHUB_KEY_STORAGE) ?? "";
}

export function setFinnhubKey(key: string): void {
  const trimmed = key.trim();
  if (trimmed) {
    localStorage.setItem(FINNHUB_KEY_STORAGE, trimmed);
  } else {
    localStorage.removeItem(FINNHUB_KEY_STORAGE);
  }
}

export function clearFinnhubKey(): void {
  localStorage.removeItem(FINNHUB_KEY_STORAGE);
}

/** Fetches a live quote for a single symbol. Throws on network/HTTP/auth errors. */
export async function fetchQuote(symbol: string, apiKey: string): Promise<StockQuote> {
  const url = `https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(symbol)}&token=${encodeURIComponent(apiKey)}`;
  const response = await fetch(url);
  if (response.status === 401 || response.status === 403) {
    throw new Error("Invalid Finnhub API key.");
  }
  if (!response.ok) {
    throw new Error(`Finnhub request failed (${response.status}).`);
  }
  const data = (await response.json()) as { c?: number; d?: number; dp?: number };
  if (typeof data.c !== "number" || data.c === 0) {
    throw new Error(`No quote data for "${symbol}".`);
  }
  return {
    symbol,
    price: data.c,
    change: data.d ?? 0,
    percentChange: data.dp ?? 0,
  };
}
