"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AmazonProductRecommendation,
  AmazonStoreRegion,
  buildAmazonUrl,
  detectUserAmazonRegion,
} from "@/lib/amazon";
import {
  AmazonLiveItem,
  AmazonVariation,
  enforcePartnerTagEs,
  fetchAmazonBundleES,
  fetchAmazonSearchES,
  fetchAmazonVariationsES,
  formatAmazonFetchedAt,
} from "@/lib/amazon-creators-client";

interface AmazonAffiliateBoxProps {
  variant: "inline" | "showcase" | "sidebar" | "verdict" | "vs";
  sectionTitle: string;
  sectionSubtitle: string;
  products:
    | [
        AmazonProductRecommendation,
        AmazonProductRecommendation,
        AmazonProductRecommendation,
      ]
    | AmazonProductRecommendation[];
}

interface ResolvedDisplay {
  asin: string | null;
  imageUrl: string | null;
  priceDisplay: string | null;
  listPriceDisplay: string | null;
  savingsPercentage: number | null;
  inStock: boolean;
  isOutOfStock: boolean;
  url: string;
  fetchedAt: string | null;
  isLive: boolean;
  selectedVariationAsin: string | null;
}

function CategoryIcon({
  type,
}: {
  type: AmazonProductRecommendation["categoryType"];
}) {
  if (type === "mesh_system") {
    return (
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-500/15 text-blue-700 border border-blue-300/60">
        <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <circle cx="12" cy="5" r="2.5" />
          <circle cx="5" cy="18" r="2.5" />
          <circle cx="19" cy="18" r="2.5" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 7L6.5 15.5M13.5 7l4 8.5M7.5 18h9" />
        </svg>
      </div>
    );
  }
  if (type === "plc_powerline") {
    return (
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-700 border border-amber-300/60">
        <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
        </svg>
      </div>
    );
  }
  if (type === "outdoor_ap") {
    return (
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-700 border border-emerald-300/60">
        <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v18M8 6v6M16 6v6M5 9c0-3.866 3.134-7 7-7s7 3.134 7 7" />
        </svg>
      </div>
    );
  }
  if (type === "ethernet_cable") {
    return (
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-700 border border-cyan-300/60">
        <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <rect x="6" y="3" width="12" height="8" rx="1.5" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 3v3M12 3v3M15 3v3M12 11v10" />
        </svg>
      </div>
    );
  }
  if (type === "security_router") {
    return (
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-700 border border-indigo-300/60">
        <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l7 4v5c0 5-3.5 8.5-7 9.5-3.5-1-7-4.5-7-9.5V7l7-4z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4" />
        </svg>
      </div>
    );
  }
  return (
    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-cyan-400 border border-cyan-500/40 shadow-2xs">
      <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 12.55a11 11 0 0114.08 0M1.42 9a16 16 0 0121.16 0M8.53 16.11a6 6 0 016.95 0" />
        <circle cx="12" cy="20" r="1.5" fill="currentColor" />
      </svg>
    </div>
  );
}

function ProductVisual({
  imageUrl,
  alt,
  categoryType,
  size = "md",
}: {
  imageUrl: string | null;
  alt: string;
  categoryType: AmazonProductRecommendation["categoryType"];
  size?: "sm" | "md" | "lg";
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [imageUrl]);

  if (!imageUrl || failed) {
    return <CategoryIcon type={categoryType} />;
  }

  const frameClass =
    size === "lg"
      ? "h-40 w-full rounded-xl bg-white border border-slate-200/90 p-3 flex items-center justify-center shadow-2xs"
      : size === "sm"
        ? "h-14 w-14 shrink-0 rounded-xl bg-white border border-slate-200/90 p-1.5 flex items-center justify-center shadow-2xs"
        : "h-20 w-20 shrink-0 rounded-xl bg-white border border-slate-200/90 p-2 flex items-center justify-center shadow-2xs";

  return (
    <div className={frameClass}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={imageUrl}
        alt={alt}
        loading="lazy"
        onError={() => setFailed(true)}
        className="max-h-full max-w-full object-contain"
      />
    </div>
  );
}

function LivePriceAndStockBlock({
  display,
  region,
  alternatives,
  compact = false,
}: {
  display: ResolvedDisplay;
  region: AmazonStoreRegion;
  alternatives: AmazonLiveItem[];
  compact?: boolean;
}) {
  // Strictly never invent or display live ES prices when region === "US" or live === false
  if (region !== "ES" || !display.isLive) {
    return null;
  }

  const hasPrice = Boolean(display.priceDisplay);
  const showListPrice =
    Boolean(display.listPriceDisplay) &&
    display.listPriceDisplay !== display.priceDisplay;
  const showDiscount =
    typeof display.savingsPercentage === "number" &&
    display.savingsPercentage > 0;

  return (
    <div className={compact ? "mt-2 space-y-1.5" : "mt-3 space-y-2"}>
      {hasPrice && (
        <div className="flex flex-wrap items-baseline gap-2">
          <span
            className={`font-extrabold tracking-tight text-slate-950 ${
              compact ? "text-base" : "text-xl"
            }`}
          >
            {display.priceDisplay}
          </span>
          {showListPrice && (
            <span className="text-xs font-semibold text-slate-400 line-through">
              {display.listPriceDisplay}
            </span>
          )}
          {showDiscount && (
            <span className="inline-flex items-center rounded-md bg-emerald-600 px-1.5 py-0.5 text-[11px] font-extrabold text-white">
              -{display.savingsPercentage}%
            </span>
          )}
        </div>
      )}

      {display.isOutOfStock ? (
        <div className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-2 text-[11px] text-amber-950">
          <p className="font-extrabold">⚠️ Temporalmente sin stock</p>
          {alternatives.length > 0 && (
            <div className="mt-1.5 space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-wide text-amber-800">
                Alternativas en stock en Amazon.es:
              </p>
              {alternatives.slice(0, 2).map((alt) => (
                <a
                  key={alt.asin}
                  href={enforcePartnerTagEs(
                    alt.detail_page_url,
                    `https://www.amazon.es/dp/${alt.asin}?tag=repetidores-21`
                  )}
                  target="_blank"
                  rel="nofollow sponsored noopener noreferrer"
                  className="flex items-center justify-between gap-2 rounded-md bg-white/90 border border-amber-200 px-2 py-1 text-[11px] font-bold text-slate-900 hover:border-amber-400 transition"
                >
                  <span className="truncate">{alt.title || alt.asin}</span>
                  {alt.price_display && (
                    <span className="shrink-0 font-extrabold text-emerald-700">
                      {alt.price_display}
                    </span>
                  )}
                </a>
              ))}
            </div>
          )}
        </div>
      ) : (
        display.inStock &&
        hasPrice && (
          <p className="inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-700">
            <span>✓ En stock</span>
            <span className="text-slate-400 font-normal">· Amazon.es</span>
          </p>
        )
      )}
    </div>
  );
}

function VariationSelector({
  variations,
  selectedAsin,
  onSelect,
}: {
  variations: AmazonVariation[];
  selectedAsin: string | null;
  onSelect: (asin: string) => void;
}) {
  if (variations.length <= 1) return null;

  return (
    <div className="mt-3 pt-2.5 border-t border-slate-200/80">
      <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mb-1.5">
        Versiones disponibles:
      </p>
      <div className="flex flex-wrap gap-1.5">
        {variations.slice(0, 4).map((v) => {
          const isSelected = selectedAsin === v.asin;
          return (
            <button
              key={v.asin}
              type="button"
              onClick={() => onSelect(v.asin)}
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-bold transition cursor-pointer ${
                isSelected
                  ? "border-blue-600 bg-blue-600 text-white shadow-2xs"
                  : "border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-400 hover:bg-blue-50"
              }`}
              title={v.title || v.label}
            >
              <span className="max-w-[130px] truncate">{v.label}</span>
              {v.price_display && (
                <span
                  className={`text-[10px] font-extrabold ${
                    isSelected ? "text-amber-300" : "text-emerald-700"
                  }`}
                >
                  {v.price_display}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function AmazonAffiliateBox({
  variant,
  sectionTitle,
  sectionSubtitle,
  products,
}: AmazonAffiliateBoxProps) {
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [liveItemsByAsin, setLiveItemsByAsin] = useState<Record<string, AmazonLiveItem>>({});
  const [liveSearches, setLiveSearches] = useState<Record<string, AmazonLiveItem[]>>({});
  const [variationsByProductId, setVariationsByProductId] = useState<
    Record<string, AmazonVariation[]>
  >({});
  const [selectedVariationByProductId, setSelectedVariationByProductId] = useState<
    Record<string, string>
  >({});
  const [isBundleLive, setIsBundleLive] = useState(false);

  const productsKey = useMemo(
    () => products.map((p) => `${p.id}:${p.asinES || ""}:${p.queryES}`).join("|"),
    [products]
  );

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  useEffect(() => {
    if (region !== "ES") return;
    let cancelled = false;

    const targetProducts =
      variant === "inline" ? products.slice(0, 1) : products;

    const asins = targetProducts
      .map((p) => p.asinES)
      .filter((a): a is string => Boolean(a));

    const searchQueries = targetProducts
      .map((p) => p.queryES)
      .filter(Boolean)
      .slice(0, 6);

    // Pre-pick a Mesh or featured ASIN if available for GetVariations inside the bundle
    const meshOrPrimaryWithAsin =
      targetProducts.find((p) => p.categoryType === "mesh_system" && p.asinES) ||
      targetProducts.find((p) => p.asinES);

    fetchAmazonBundleES({
      asins,
      searchQueries,
      variationAsin: meshOrPrimaryWithAsin?.asinES,
    }).then(async (bundle) => {
      if (cancelled || !bundle.ok) return;

      setLiveItemsByAsin(bundle.items || {});
      setLiveSearches(bundle.searches || {});
      setIsBundleLive(bundle.live);

      const nextVars: Record<string, AmazonVariation[]> = {};
      if (
        meshOrPrimaryWithAsin &&
        Array.isArray(bundle.variations) &&
        bundle.variations.length > 1
      ) {
        nextVars[meshOrPrimaryWithAsin.id] = bundle.variations;
      }

      // Discover variations automatically for Mesh / WiFi 6 products whose ASIN came from SearchItems
      const variationCandidates = targetProducts
        .filter(
          (p) =>
            !nextVars[p.id] &&
            (p.categoryType === "mesh_system" || p.categoryType === "repeater_wifi6")
        )
        .slice(0, 2);

      await Promise.all(
        variationCandidates.map(async (prod) => {
          const item =
            (prod.asinES && bundle.items?.[prod.asinES]) ||
            bundle.searches?.[prod.queryES]?.[0];
          if (!item?.asin) return;
          const vRes = await fetchAmazonVariationsES(item.asin);
          if (!cancelled && vRes.live && vRes.variations.length > 1) {
            nextVars[prod.id] = vRes.variations;
          }
        })
      );

      // If any ASIN-based product is out of stock and didn't have search results yet, fetch alternatives
      const oosProducts = targetProducts.filter((prod) => {
        const item = prod.asinES ? bundle.items?.[prod.asinES] : null;
        return item?.is_out_of_stock && !(bundle.searches?.[prod.queryES]?.length);
      });

      if (oosProducts.length > 0) {
        const altEntries = await Promise.all(
          oosProducts.map(async (prod) => {
            const sRes = await fetchAmazonSearchES(prod.queryES, 3);
            return [prod.queryES, sRes.results] as const;
          })
        );
        if (!cancelled) {
          setLiveSearches((prev) => {
            const merged = { ...prev };
            for (const [q, results] of altEntries) {
              if (results.length > 0) merged[q] = results;
            }
            return merged;
          });
        }
      }

      if (!cancelled && Object.keys(nextVars).length > 0) {
        setVariationsByProductId((prev) => ({ ...prev, ...nextVars }));
      }
    });

    return () => {
      cancelled = true;
    };
  }, [region, variant, productsKey, products]);

  const resolveProductDisplay = (
    product: AmazonProductRecommendation
  ): {
    display: ResolvedDisplay;
    variations: AmazonVariation[];
    alternatives: AmazonLiveItem[];
  } => {
    const fallbackUrl = buildAmazonUrl(product, region);
    const variations =
      region === "ES" ? variationsByProductId[product.id] || [] : [];

    if (region !== "ES") {
      return {
        display: {
          asin: product.asinUS || null,
          imageUrl: null,
          priceDisplay: null,
          listPriceDisplay: null,
          savingsPercentage: null,
          inStock: false,
          isOutOfStock: false,
          url: fallbackUrl,
          fetchedAt: null,
          isLive: false,
          selectedVariationAsin: null,
        },
        variations: [],
        alternatives: [],
      };
    }

    const searchMatches = liveSearches[product.queryES] || [];
    const baseItem: AmazonLiveItem | null =
      (product.asinES && liveItemsByAsin[product.asinES]) ||
      searchMatches[0] ||
      null;

    const selectedVarAsin = selectedVariationByProductId[product.id] || null;
    const selectedVar =
      selectedVarAsin
        ? variations.find((v) => v.asin === selectedVarAsin) || null
        : null;

    const alternatives = searchMatches.filter(
      (item) =>
        item.asin !== (selectedVar?.asin || baseItem?.asin) &&
        item.in_stock &&
        !item.is_out_of_stock
    );

    if (selectedVar) {
      return {
        display: {
          asin: selectedVar.asin,
          imageUrl:
            selectedVar.image_url ||
            baseItem?.image_large_url ||
            baseItem?.image_medium_url ||
            null,
          priceDisplay: selectedVar.price_display,
          listPriceDisplay: selectedVar.list_price_display,
          savingsPercentage: selectedVar.savings_percentage,
          inStock: selectedVar.in_stock,
          isOutOfStock: selectedVar.is_out_of_stock,
          url: enforcePartnerTagEs(selectedVar.detail_page_url, fallbackUrl),
          fetchedAt: baseItem?.fetched_at || null,
          isLive: isBundleLive,
          selectedVariationAsin: selectedVar.asin,
        },
        variations,
        alternatives,
      };
    }

    if (baseItem) {
      return {
        display: {
          asin: baseItem.asin,
          imageUrl: baseItem.image_large_url || baseItem.image_medium_url || null,
          priceDisplay: baseItem.price_display,
          listPriceDisplay: baseItem.list_price_display,
          savingsPercentage: baseItem.savings_percentage,
          inStock: baseItem.in_stock,
          isOutOfStock: baseItem.is_out_of_stock,
          url: enforcePartnerTagEs(baseItem.detail_page_url, fallbackUrl),
          fetchedAt: baseItem.fetched_at,
          isLive: isBundleLive,
          selectedVariationAsin: baseItem.asin,
        },
        variations,
        alternatives,
      };
    }

    return {
      display: {
        asin: product.asinES || null,
        imageUrl: null,
        priceDisplay: null,
        listPriceDisplay: null,
        savingsPercentage: null,
        inStock: false,
        isOutOfStock: false,
        url: fallbackUrl,
        fetchedAt: null,
        isLive: false,
        selectedVariationAsin: null,
      },
      variations,
      alternatives: [],
    };
  };

  const primaryProduct = products[0];
  const storeName = region === "ES" ? "Amazon.es" : "Amazon.com";

  // Find latest fetched_at across displayed live items for ES legal disclosure
  const latestFetchedAt = useMemo(() => {
    if (region !== "ES" || !isBundleLive) return null;
    for (const p of products) {
      const candidate =
        (p.asinES && liveItemsByAsin[p.asinES]) || liveSearches[p.queryES]?.[0];
      if (candidate?.fetched_at && candidate?.price_display) {
        return formatAmazonFetchedAt(candidate.fetched_at);
      }
    }
    return null;
  }, [region, isBundleLive, products, liveItemsByAsin, liveSearches]);

  if (!primaryProduct) return null;

  // 1. INLINE VARIANT (Appears mid-article for high mobile CTR)
  if (variant === "inline") {
    const { display, variations, alternatives } = resolveProductDisplay(primaryProduct);
    const inlineFetched = display.priceDisplay
      ? formatAmazonFetchedAt(display.fetchedAt)
      : null;

    return (
      <aside
        aria-label="Recomendación destacada en Amazon"
        className="my-9 rounded-2xl border-2 border-blue-400/80 bg-gradient-to-br from-[#f8fbff] via-[#f0f7ff] to-[#e6f1fe] p-5 sm:p-6 shadow-md"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/15 px-3 py-1 text-xs font-extrabold text-blue-950 border border-blue-400/50">
            {primaryProduct.badge}
          </span>
          <div className="inline-flex items-center gap-1 rounded-full bg-white/90 border border-slate-200 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
            <span>Tienda:</span>
            <button
              type="button"
              onClick={() => setRegion("ES")}
              className={`px-1.5 py-0.5 rounded-full transition cursor-pointer ${
                region === "ES"
                  ? "bg-amber-400 text-slate-950 font-extrabold"
                  : "hover:text-slate-900"
              }`}
              title="Ver en Amazon España (repetidores-21)"
            >
              🇪🇸 ES
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={() => setRegion("US")}
              className={`px-1.5 py-0.5 rounded-full transition cursor-pointer ${
                region === "US"
                  ? "bg-amber-400 text-slate-950 font-extrabold"
                  : "hover:text-slate-900"
              }`}
              title="Ver en Amazon USA / Global (repetidores-20)"
            >
              🇺🇸 US
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <ProductVisual
              imageUrl={display.imageUrl}
              alt={primaryProduct.title}
              categoryType={primaryProduct.categoryType}
              size="md"
            />
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900 leading-snug">
                {primaryProduct.title}
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-slate-600 leading-relaxed">
                {primaryProduct.subtitle}
              </p>
              <LivePriceAndStockBlock
                display={display}
                region={region}
                alternatives={alternatives}
                compact
              />
              <VariationSelector
                variations={variations}
                selectedAsin={display.selectedVariationAsin}
                onSelect={(asin) =>
                  setSelectedVariationByProductId((prev) => ({
                    ...prev,
                    [primaryProduct.id]: asin,
                  }))
                }
              />
            </div>
          </div>

          <div className="sm:shrink-0">
            <a
              href={display.url}
              target="_blank"
              rel="nofollow sponsored noopener noreferrer"
              className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 px-5 py-3.5 text-sm font-extrabold text-slate-950 shadow-sm transition hover:from-amber-300 hover:to-amber-400 hover:shadow-md"
            >
              <span>{primaryProduct.ctaLabel}</span>
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
              </svg>
            </a>
          </div>
        </div>

        {region === "ES" && inlineFetched && (
          <p className="mt-3 text-[10px] text-slate-500">
            Precio y disponibilidad consultados en Amazon.es el {inlineFetched}. Sujetos a cambios en Amazon.
          </p>
        )}
      </aside>
    );
  }

  // 2. SIDEBAR VARIANT (Sticky right column on desktop)
  if (variant === "sidebar") {
    return (
      <div className="rounded-2xl border-2 border-blue-400/70 bg-gradient-to-b from-[#f8fbff] to-[#eef6ff] p-5 shadow-xs">
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-blue-950">
            🛒 Top WiFi en {storeName}
          </span>
          <div className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-600 bg-white/80 px-2 py-0.5 rounded-full border border-slate-200">
            <button
              type="button"
              onClick={() => setRegion("ES")}
              className={`cursor-pointer ${region === "ES" ? "text-blue-700 font-extrabold underline" : ""}`}
            >
              🇪🇸 ES
            </button>
            <span>·</span>
            <button
              type="button"
              onClick={() => setRegion("US")}
              className={`cursor-pointer ${region === "US" ? "text-blue-700 font-extrabold underline" : ""}`}
            >
              🇺🇸 US
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {products.map((product) => {
            const { display, alternatives } = resolveProductDisplay(product);
            return (
              <div
                key={product.id}
                className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs"
              >
                <span className="inline-block rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-extrabold text-blue-900">
                  {product.badge}
                </span>
                <div className="mt-2 flex items-start gap-2.5">
                  <ProductVisual
                    imageUrl={display.imageUrl}
                    alt={product.title}
                    categoryType={product.categoryType}
                    size="sm"
                  />
                  <h4 className="text-xs font-extrabold text-slate-900 leading-snug">
                    {product.title}
                  </h4>
                </div>
                <LivePriceAndStockBlock
                  display={display}
                  region={region}
                  alternatives={alternatives}
                  compact
                />
                <a
                  href={display.url}
                  target="_blank"
                  rel="nofollow sponsored noopener noreferrer"
                  className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-400 px-3 py-2 text-xs font-extrabold text-slate-950 transition hover:bg-amber-300"
                >
                  <span>Ver en {storeName}</span>
                  <span>→</span>
                </a>
              </div>
            );
          })}
        </div>
        <p className="mt-3 text-[10px] text-slate-500 leading-tight text-center">
          Afiliado Oficial de Amazon ({region === "ES" ? "repetidores-21" : "repetidores-20"}).
          {region === "ES" && latestFetchedAt
            ? ` Precios Amazon.es actualizados: ${latestFetchedAt}.`
            : ""}
        </p>
      </div>
    );
  }

  // 3. SHOWCASE / VERDICT / VS VARIANTS (Full comparison grid + Tarjetas / Tabla Comparativa toggle)
  const supportsViewToggle =
    variant === "showcase" || variant === "verdict" || variant === "vs";

  return (
    <section
      aria-label="Selección de repetidores WiFi recomendados en Amazon"
      className="my-12 rounded-3xl border-2 border-blue-400/70 bg-gradient-to-br from-[#061124] via-[#0a1d3b] to-[#08172e] p-6 sm:p-8 text-white shadow-xl"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-400/20 px-3 py-1 text-xs font-extrabold text-cyan-300">
            📶 Selección Oficial Repetidores.org · Disponible en {storeName}
          </span>
          <h2 className="mt-2.5 text-xl sm:text-2xl font-extrabold text-white">
            {sectionTitle}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-300">
            {sectionSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0 self-start lg:self-center">
          {/* View Toggle: Tarjetas / Tabla Comparativa */}
          {supportsViewToggle && (
            <div
              className="rounded-xl bg-white/10 p-1 border border-white/15 text-xs"
              role="group"
              aria-label="Modo de visualización"
            >
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setViewMode("cards")}
                  className={`rounded-lg px-2.5 py-1.5 font-bold transition cursor-pointer ${
                    viewMode === "cards"
                      ? "bg-cyan-400 text-slate-950 shadow-2xs"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  Tarjetas
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("table")}
                  className={`rounded-lg px-2.5 py-1.5 font-bold transition cursor-pointer ${
                    viewMode === "table"
                      ? "bg-cyan-400 text-slate-950 shadow-2xs"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  Tabla Comparativa
                </button>
              </div>
            </div>
          )}

          {/* Store Switcher (Auto-detected + Manual Override) */}
          <div className="rounded-xl bg-white/10 p-1 border border-white/15 text-xs">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setRegion("ES")}
                className={`rounded-lg px-2.5 py-1.5 font-bold transition cursor-pointer ${
                  region === "ES"
                    ? "bg-amber-400 text-slate-950 shadow-2xs"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                🇪🇸 Amazon.es
              </button>
              <button
                type="button"
                onClick={() => setRegion("US")}
                className={`rounded-lg px-2.5 py-1.5 font-bold transition cursor-pointer ${
                  region === "US"
                    ? "bg-amber-400 text-slate-950 shadow-2xs"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                🇺🇸 Amazon.com
              </button>
            </div>
          </div>
        </div>
      </div>

      {viewMode === "table" && supportsViewToggle ? (
        <div className="mt-6 overflow-x-auto rounded-2xl bg-white text-slate-900 shadow-lg">
          <table className="w-full min-w-[680px] border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-extrabold uppercase tracking-wider text-slate-600">
                <th className="p-4">Modelo Recomendado</th>
                <th className="p-4">Ventajas Clave</th>
                <th className="p-4">
                  {region === "ES" ? "Precio & Stock (ES)" : "Disponibilidad"}
                </th>
                <th className="p-4 text-right">Oferta</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {products.map((product, index) => {
                const { display, variations, alternatives } =
                  resolveProductDisplay(product);
                const isFeatured = index === 0;
                return (
                  <tr
                    key={product.id}
                    className={isFeatured ? "bg-amber-50/35" : "bg-white"}
                  >
                    <td className="p-4 align-top max-w-[270px]">
                      <div className="flex items-start gap-3">
                        <ProductVisual
                          imageUrl={display.imageUrl}
                          alt={product.title}
                          categoryType={product.categoryType}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <span
                            className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                              isFeatured
                                ? "bg-amber-400 text-slate-950"
                                : "bg-blue-100 text-blue-900"
                            }`}
                          >
                            {product.badge}
                          </span>
                          <p className="mt-1 font-extrabold text-slate-900 leading-snug">
                            {product.title}
                          </p>
                          <VariationSelector
                            variations={variations}
                            selectedAsin={display.selectedVariationAsin}
                            onSelect={(asin) =>
                              setSelectedVariationByProductId((prev) => ({
                                ...prev,
                                [product.id]: asin,
                              }))
                            }
                          />
                        </div>
                      </div>
                    </td>
                    <td className="p-4 align-top">
                      <ul className="space-y-1 text-xs text-slate-700">
                        {product.features.slice(0, 3).map((feat, fIdx) => (
                          <li key={fIdx} className="flex items-start gap-1.5">
                            <span className="font-extrabold text-emerald-600">✓</span>
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td className="p-4 align-top whitespace-nowrap">
                      {region === "ES" && display.isLive && (display.priceDisplay || display.isOutOfStock) ? (
                        <LivePriceAndStockBlock
                          display={display}
                          region={region}
                          alternatives={alternatives}
                          compact
                        />
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600">
                          Consultar en {storeName}
                        </span>
                      )}
                    </td>
                    <td className="p-4 align-top text-right whitespace-nowrap">
                      <a
                        href={display.url}
                        target="_blank"
                        rel="nofollow sponsored noopener noreferrer"
                        className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold transition shadow-xs ${
                          isFeatured
                            ? "bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 hover:from-amber-300 hover:to-amber-400"
                            : "bg-slate-900 text-white hover:bg-blue-700"
                        }`}
                      >
                        <span>{product.ctaLabel}</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {products.map((product, index) => {
            const { display, variations, alternatives } =
              resolveProductDisplay(product);
            const isFeatured = index === 0;

            return (
              <div
                key={product.id}
                className={`flex flex-col justify-between rounded-2xl p-5 transition ${
                  isFeatured
                    ? "bg-gradient-to-b from-white via-[#f8fbff] to-[#eef6ff] text-slate-900 ring-2 ring-amber-400 shadow-lg"
                    : "bg-white/95 text-slate-900 border border-slate-200/80"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-block rounded-full px-3 py-1 text-[11px] font-extrabold ${
                        isFeatured
                          ? "bg-amber-400 text-slate-950"
                          : "bg-blue-100 text-blue-900"
                      }`}
                    >
                      {product.badge}
                    </span>
                  </div>

                  {display.imageUrl ? (
                    <div className="mt-3.5 space-y-3">
                      <ProductVisual
                        imageUrl={display.imageUrl}
                        alt={product.title}
                        categoryType={product.categoryType}
                        size="lg"
                      />
                      <h3 className="text-base font-extrabold text-slate-900 leading-snug">
                        {product.title}
                      </h3>
                    </div>
                  ) : (
                    <div className="mt-3.5 flex items-start gap-3">
                      <CategoryIcon type={product.categoryType} />
                      <h3 className="text-base font-extrabold text-slate-900 leading-snug">
                        {product.title}
                      </h3>
                    </div>
                  )}

                  <LivePriceAndStockBlock
                    display={display}
                    region={region}
                    alternatives={alternatives}
                  />

                  <VariationSelector
                    variations={variations}
                    selectedAsin={display.selectedVariationAsin}
                    onSelect={(asin) =>
                      setSelectedVariationByProductId((prev) => ({
                        ...prev,
                        [product.id]: asin,
                      }))
                    }
                  />

                  <p className="mt-2.5 text-xs text-slate-600 leading-relaxed">
                    {product.subtitle}
                  </p>

                  <ul className="mt-3.5 space-y-1.5 border-t border-slate-200/80 pt-3 text-xs text-slate-700">
                    {product.features.map((feat, fIdx) => (
                      <li key={fIdx} className="flex items-start gap-1.5">
                        <span className="font-extrabold text-emerald-600">✓</span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200/80">
                  <a
                    href={display.url}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs sm:text-sm font-extrabold transition shadow-xs ${
                      isFeatured
                        ? "bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 hover:from-amber-300 hover:to-amber-400"
                        : "bg-slate-900 text-white hover:bg-blue-700"
                    }`}
                  >
                    <span>{product.ctaLabel}</span>
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                    </svg>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <p className="mt-5 text-center text-[11px] text-slate-400 leading-relaxed">
        En calidad de Afiliado de Amazon ({region === "ES" ? "repetidores-21 en Amazon.es" : "repetidores-20 en Amazon.com"}), Repetidores.org obtiene ingresos por las compras adscritas que cumplen los requisitos aplicables, sin ningún costo adicional para ti.
        {region === "ES" && latestFetchedAt
          ? ` Precios y disponibilidad de Amazon.es actualizados el ${latestFetchedAt}; pueden variar en el momento de la compra.`
          : ""}
      </p>
    </section>
  );
}
