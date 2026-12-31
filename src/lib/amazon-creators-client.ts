import { AMAZON_TAG_ES } from "@/lib/amazon";

const AMAZON_PRODUCTS_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/amazon-products";

const MEMORY_CACHE_TTL_MS = 10 * 60 * 1000;
const ASIN_RE = /^[A-Z0-9]{10}$/;

export interface AmazonLiveItem {
  asin: string;
  country: string;
  partner_tag: string;
  marketplace: string;
  title: string | null;
  detail_page_url: string | null;
  image_large_url: string | null;
  image_medium_url: string | null;
  price_amount: number | null;
  price_currency: string | null;
  price_display: string | null;
  savings_amount: number | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  availability_type: string | null;
  availability_message: string | null;
  is_buy_box_winner: boolean | null;
  merchant_name: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
  fetched_at: string;
  expires_at: string;
}

export interface AmazonVariation {
  asin: string;
  title: string | null;
  label: string;
  attributes: Record<string, string>;
  detail_page_url: string;
  image_url: string | null;
  price_amount: number | null;
  price_display: string | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
}

export interface AmazonBundleRequest {
  asins?: string[];
  searchQueries?: string[];
  variationAsin?: string;
}

export interface AmazonBundleResponse {
  ok: boolean;
  live: boolean;
  country: "ES";
  partner_tag: string;
  reason?: string;
  items: Record<string, AmazonLiveItem>;
  searches: Record<string, AmazonLiveItem[]>;
  dimensions: string[];
  variations: AmazonVariation[];
}

export interface AmazonVariationsResponse {
  ok: boolean;
  live: boolean;
  asin: string;
  dimensions: string[];
  variations: AmazonVariation[];
}

export interface AmazonSearchResponse {
  ok: boolean;
  live: boolean;
  results: AmazonLiveItem[];
}

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const bundleCache = new Map<string, CacheEntry<AmazonBundleResponse>>();
const bundleInFlight = new Map<string, Promise<AmazonBundleResponse>>();

const itemCache = new Map<string, CacheEntry<AmazonLiveItem>>();
const searchCache = new Map<string, CacheEntry<AmazonLiveItem[]>>();
const variationsCache = new Map<string, CacheEntry<AmazonVariationsResponse>>();
const variationsInFlight = new Map<string, Promise<AmazonVariationsResponse>>();
const searchInFlight = new Map<string, Promise<AmazonSearchResponse>>();

function getValidCache<T>(map: Map<string, CacheEntry<T>>, key: string): T | null {
  const entry = map.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    map.delete(key);
    return null;
  }
  return entry.value;
}

function setCache<T>(map: Map<string, CacheEntry<T>>, key: string, value: T): void {
  map.set(key, { value, expiresAt: Date.now() + MEMORY_CACHE_TTL_MS });
}

function normalizeAsins(asins?: string[]): string[] {
  if (!Array.isArray(asins)) return [];
  return Array.from(
    new Set(
      asins
        .map((a) => String(a || "").trim().toUpperCase())
        .filter((a) => ASIN_RE.test(a))
    )
  ).slice(0, 10);
}

function normalizeQueries(queries?: string[]): string[] {
  if (!Array.isArray(queries)) return [];
  return Array.from(
    new Set(
      queries
        .map((q) => String(q || "").trim())
        .filter(Boolean)
    )
  ).slice(0, 6);
}

export function enforcePartnerTagEs(url: string | null | undefined, fallbackUrl: string): string {
  if (!url) return fallbackUrl;
  try {
    const parsed = new URL(url);
    parsed.searchParams.set("tag", AMAZON_TAG_ES);
    return parsed.toString();
  } catch {
    return fallbackUrl;
  }
}

export function formatAmazonFetchedAt(iso?: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  try {
    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 16).replace("T", " ");
  }
}

/**
 * Fetches live Amazon.es product items, search queries (up to 6), and variations
 * in a single deduplicated, in-memory cached call to the Supabase Edge Function.
 */
export async function fetchAmazonBundleES(
  req: AmazonBundleRequest
): Promise<AmazonBundleResponse> {
  const asins = normalizeAsins(req.asins);
  const searchQueries = normalizeQueries(req.searchQueries);
  const rawVarAsin = String(req.variationAsin || "").trim().toUpperCase();
  const variationAsin = ASIN_RE.test(rawVarAsin) ? rawVarAsin : "";

  const empty: AmazonBundleResponse = {
    ok: false,
    live: false,
    country: "ES",
    partner_tag: AMAZON_TAG_ES,
    items: {},
    searches: {},
    dimensions: [],
    variations: [],
  };

  if (asins.length === 0 && searchQueries.length === 0 && !variationAsin) {
    return empty;
  }

  const cacheKey = JSON.stringify({ asins, searchQueries, variationAsin });
  const cachedBundle = getValidCache(bundleCache, cacheKey);
  if (cachedBundle) {
    return cachedBundle;
  }

  // Check if everything requested is already satisfied by granular caches
  const cachedItems: Record<string, AmazonLiveItem> = {};
  const missingAsins: string[] = [];
  for (const a of asins) {
    const hit = getValidCache(itemCache, a);
    if (hit) cachedItems[a] = hit;
    else missingAsins.push(a);
  }

  const cachedSearches: Record<string, AmazonLiveItem[]> = {};
  const missingQueries: string[] = [];
  for (const q of searchQueries) {
    const hit = getValidCache(searchCache, q.toLowerCase());
    if (hit) cachedSearches[q] = hit;
    else missingQueries.push(q);
  }

  let cachedVarHit: AmazonVariationsResponse | null = null;
  if (variationAsin) {
    cachedVarHit = getValidCache(variationsCache, variationAsin);
  }

  if (
    missingAsins.length === 0 &&
    missingQueries.length === 0 &&
    (!variationAsin || cachedVarHit)
  ) {
    const composed: AmazonBundleResponse = {
      ok: true,
      live:
        Object.keys(cachedItems).length > 0 ||
        Object.values(cachedSearches).some((arr) => arr.length > 0) ||
        Boolean(cachedVarHit && cachedVarHit.variations.length > 0),
      country: "ES",
      partner_tag: AMAZON_TAG_ES,
      items: cachedItems,
      searches: cachedSearches,
      dimensions: cachedVarHit?.dimensions || [],
      variations: cachedVarHit?.variations || [],
    };
    setCache(bundleCache, cacheKey, composed);
    return composed;
  }

  const existingPromise = bundleInFlight.get(cacheKey);
  if (existingPromise) {
    return existingPromise;
  }

  const promise = (async (): Promise<AmazonBundleResponse> => {
    try {
      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "bundle",
          country: "ES",
          partner_tag: AMAZON_TAG_ES,
          asins: missingAsins,
          search_queries: missingQueries,
          variation_asin: !cachedVarHit && variationAsin ? variationAsin : undefined,
        }),
      });

      if (!res.ok) {
        return empty;
      }

      const data = (await res.json()) as Partial<AmazonBundleResponse>;
      const mergedItems: Record<string, AmazonLiveItem> = {
        ...cachedItems,
        ...(data.items || {}),
      };
      for (const [asin, item] of Object.entries(data.items || {})) {
        if (item) setCache(itemCache, asin, item);
      }

      const mergedSearches: Record<string, AmazonLiveItem[]> = {
        ...cachedSearches,
        ...(data.searches || {}),
      };
      for (const [q, results] of Object.entries(data.searches || {})) {
        if (Array.isArray(results)) {
          setCache(searchCache, q.toLowerCase(), results);
          for (const item of results) {
            if (item?.asin) setCache(itemCache, item.asin, item);
          }
        }
      }

      const finalDimensions = cachedVarHit?.dimensions || data.dimensions || [];
      const finalVariations = cachedVarHit?.variations || data.variations || [];
      if (variationAsin && !cachedVarHit && finalVariations.length > 0) {
        setCache(variationsCache, variationAsin, {
          ok: true,
          live: true,
          asin: variationAsin,
          dimensions: finalDimensions,
          variations: finalVariations,
        });
      }

      const hasAnyLive =
        Boolean(data.live) ||
        Object.keys(mergedItems).length > 0 ||
        Object.values(mergedSearches).some((arr) => arr.length > 0) ||
        finalVariations.length > 0;

      const result: AmazonBundleResponse = {
        ok: Boolean(data.ok),
        live: hasAnyLive,
        country: "ES",
        partner_tag: data.partner_tag || AMAZON_TAG_ES,
        reason: data.reason,
        items: mergedItems,
        searches: mergedSearches,
        dimensions: finalDimensions,
        variations: finalVariations,
      };

      if (result.ok) {
        setCache(bundleCache, cacheKey, result);
      }
      return result;
    } catch {
      return empty;
    } finally {
      bundleInFlight.delete(cacheKey);
    }
  })();

  bundleInFlight.set(cacheKey, promise);
  return promise;
}

/**
 * Fetches GetVariations for a specific Amazon.es ASIN (e.g. 2/3-pack Mesh or WiFi 6/6E versions),
 * deduplicated and cached in memory.
 */
export async function fetchAmazonVariationsES(
  rawAsin: string
): Promise<AmazonVariationsResponse> {
  const asin = String(rawAsin || "").trim().toUpperCase();
  const empty: AmazonVariationsResponse = {
    ok: false,
    live: false,
    asin,
    dimensions: [],
    variations: [],
  };
  if (!ASIN_RE.test(asin)) return empty;

  const cached = getValidCache(variationsCache, asin);
  if (cached) return cached;

  const inFlight = variationsInFlight.get(asin);
  if (inFlight) return inFlight;

  const promise = (async (): Promise<AmazonVariationsResponse> => {
    try {
      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "variations",
          country: "ES",
          partner_tag: AMAZON_TAG_ES,
          asin,
        }),
      });
      if (!res.ok) return empty;
      const data = (await res.json()) as Partial<AmazonVariationsResponse>;
      const result: AmazonVariationsResponse = {
        ok: Boolean(data.ok),
        live: Boolean(data.live) && Array.isArray(data.variations) && data.variations.length > 0,
        asin,
        dimensions: Array.isArray(data.dimensions) ? data.dimensions : [],
        variations: Array.isArray(data.variations) ? data.variations : [],
      };
      if (result.ok) {
        setCache(variationsCache, asin, result);
      }
      return result;
    } catch {
      return empty;
    } finally {
      variationsInFlight.delete(asin);
    }
  })();

  variationsInFlight.set(asin, promise);
  return promise;
}

/**
 * Fetches in-stock SearchItems alternatives on Amazon.es (e.g. when a primary ASIN is out of stock).
 */
export async function fetchAmazonSearchES(
  keywords: string,
  limit = 3
): Promise<AmazonSearchResponse> {
  const clean = String(keywords || "").trim();
  const empty: AmazonSearchResponse = { ok: false, live: false, results: [] };
  if (!clean) return empty;

  const key = clean.toLowerCase();
  const cached = getValidCache(searchCache, key);
  if (cached) {
    return {
      ok: true,
      live: cached.length > 0,
      results: cached.slice(0, limit),
    };
  }

  const inFlight = searchInFlight.get(key);
  if (inFlight) return inFlight;

  const promise = (async (): Promise<AmazonSearchResponse> => {
    try {
      const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "search",
          country: "ES",
          partner_tag: AMAZON_TAG_ES,
          keywords: clean,
          limit: Math.min(Math.max(limit, 1), 6),
        }),
      });
      if (!res.ok) return empty;
      const data = (await res.json()) as Partial<AmazonSearchResponse>;
      const results = Array.isArray(data.results) ? data.results : [];
      if (data.ok) {
        setCache(searchCache, key, results);
      }
      return {
        ok: Boolean(data.ok),
        live: Boolean(data.live) && results.length > 0,
        results: results.slice(0, limit),
      };
    } catch {
      return empty;
    } finally {
      searchInFlight.delete(key);
    }
  })();

  searchInFlight.set(key, promise);
  return promise;
}
