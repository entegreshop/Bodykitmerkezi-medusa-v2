"use client"

import React, { useEffect, useMemo, useState, useTransition } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import {
  PRICE_PRESETS,
  ProductFacets,
  ProductFilterParams,
  SORT_OPTIONS_LIST,
  SortOptions,
  slugifyBrand,
} from "@lib/util/product-filters"

export type CategoryLinkItem = {
  id: string
  name: string
  handle: string
}

type CatalogFilterLayoutProps = {
  title: string
  description?: string | null
  breadcrumbs?: Array<{ label: string; href?: string }>
  categories?: CategoryLinkItem[]
  activeCategoryHandle?: string
  facets: ProductFacets
  totalCount: number
  sortBy: SortOptions
  filters?: ProductFilterParams
  children: React.ReactNode
}

export default function CatalogFilterLayout({
  title,
  description,
  breadcrumbs = [],
  categories = [],
  activeCategoryHandle,
  facets,
  totalCount,
  sortBy,
  filters,
  children,
}: CatalogFilterLayoutProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()

  // Mobile inline custom price toggle (no accordion, lightweight inline bar)
  const [showMobileCustomPrice, setShowMobileCustomPrice] = useState(false)

  // Local controlled inputs
  const [brandQuery, setBrandQuery] = useState("")
  const [keywordInput, setKeywordInput] = useState(filters?.q || "")
  const [minInput, setMinInput] = useState(
    filters?.minPrice !== undefined ? String(filters.minPrice) : ""
  )
  const [maxInput, setMaxInput] = useState(
    filters?.maxPrice !== undefined ? String(filters.maxPrice) : ""
  )

  useEffect(() => {
    setKeywordInput(filters?.q || "")
    setMinInput(filters?.minPrice !== undefined ? String(filters.minPrice) : "")
    setMaxInput(filters?.maxPrice !== undefined ? String(filters.maxPrice) : "")
  }, [filters?.q, filters?.minPrice, filters?.maxPrice])

  const selectedBrands = useMemo(() => filters?.brands || [], [filters?.brands])
  const selectedBrandSlugs = useMemo(
    () => new Set(selectedBrands.map((b) => slugifyBrand(b))),
    [selectedBrands]
  )

  const activeFilterCount = useMemo(() => {
    let count = selectedBrands.length
    if (filters?.minPrice !== undefined || filters?.maxPrice !== undefined) count += 1
    if (filters?.q && filters.q.trim()) count += 1
    return count
  }, [selectedBrands.length, filters?.minPrice, filters?.maxPrice, filters?.q])

  const navigateWithParams = (mutator: (params: URLSearchParams) => void) => {
    const params = new URLSearchParams(searchParams ? searchParams.toString() : "")
    mutator(params)
    params.delete("page")
    const qs = params.toString()
    const nextUrl = qs ? `${pathname}?${qs}` : `${pathname}`
    startTransition(() => {
      router.push(nextUrl, { scroll: false })
    })
  }

  const handleSortChange = (nextSort: SortOptions) => {
    navigateWithParams((params) => {
      if (nextSort === "created_at") {
        params.delete("sortBy")
      } else {
        params.set("sortBy", nextSort)
      }
    })
  }

  const handleToggleBrand = (brandName: string) => {
    const targetSlug = slugifyBrand(brandName)
    const exists = selectedBrandSlugs.has(targetSlug)
    const nextList = exists
      ? selectedBrands.filter((b) => slugifyBrand(b) !== targetSlug)
      : [...selectedBrands, brandName]

    navigateWithParams((params) => {
      if (nextList.length === 0) {
        params.delete("brand")
      } else {
        params.set("brand", nextList.join(","))
      }
    })
  }

  const handleClearBrands = () => {
    navigateWithParams((params) => {
      params.delete("brand")
    })
  }

  const handlePricePreset = (min?: number, max?: number) => {
    setMinInput(min !== undefined ? String(min) : "")
    setMaxInput(max !== undefined ? String(max) : "")
    setShowMobileCustomPrice(false)
    navigateWithParams((params) => {
      if (min !== undefined) params.set("minPrice", String(min))
      else params.delete("minPrice")

      if (max !== undefined) params.set("maxPrice", String(max))
      else params.delete("maxPrice")
    })
  }

  const handleApplyCustomPrice = (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    const parsedMin = minInput.trim() !== "" ? Number(minInput) : undefined
    const parsedMax = maxInput.trim() !== "" ? Number(maxInput) : undefined
    setShowMobileCustomPrice(false)
    navigateWithParams((params) => {
      if (parsedMin !== undefined && Number.isFinite(parsedMin) && parsedMin >= 0) {
        params.set("minPrice", String(Math.floor(parsedMin)))
      } else {
        params.delete("minPrice")
      }
      if (parsedMax !== undefined && Number.isFinite(parsedMax) && parsedMax > 0) {
        params.set("maxPrice", String(Math.ceil(parsedMax)))
      } else {
        params.delete("maxPrice")
      }
    })
  }

  const handleApplyKeyword = (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    const trimmed = keywordInput.trim()
    navigateWithParams((params) => {
      if (trimmed) {
        params.set("q", trimmed)
      } else {
        params.delete("q")
      }
    })
  }

  const handleClearKeyword = () => {
    setKeywordInput("")
    navigateWithParams((params) => {
      params.delete("q")
    })
  }

  const handleClearAllFilters = () => {
    setKeywordInput("")
    setMinInput("")
    setMaxInput("")
    setBrandQuery("")
    setShowMobileCustomPrice(false)
    navigateWithParams((params) => {
      params.delete("brand")
      params.delete("minPrice")
      params.delete("maxPrice")
      params.delete("q")
    })
  }

  const filteredBrandFacets = useMemo(() => {
    const q = brandQuery.trim().toLocaleLowerCase("tr-TR")
    if (!q) return facets.brands
    return facets.brands.filter((b) => b.name.toLocaleLowerCase("tr-TR").includes(q))
  }, [facets.brands, brandQuery])

  const isPresetSelected = (min?: number, max?: number) => {
    return filters?.minPrice === min && filters?.maxPrice === max
  }

  const hasCustomPriceActive =
    (filters?.minPrice !== undefined || filters?.maxPrice !== undefined) &&
    !PRICE_PRESETS.some((p) => p.id !== "all" && isPresetSelected(p.min, p.max))

  return (
    <div className="content-container py-5 small:py-8 text-slate-800" data-testid="category-container">
      {/* Breadcrumb + Header Row */}
      <div className="flex flex-col gap-2 mb-4 small:mb-6">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-xs text-slate-500 flex-wrap"
        >
          <LocalizedClientLink href="/" className="hover:text-slate-900 transition-colors">
            Anasayfa
          </LocalizedClientLink>
          {breadcrumbs.map((bc, idx) => (
            <React.Fragment key={idx}>
              <span className="text-slate-300">/</span>
              {bc.href ? (
                <LocalizedClientLink
                  href={bc.href}
                  className="hover:text-slate-900 transition-colors"
                >
                  {bc.label}
                </LocalizedClientLink>
              ) : (
                <span className="text-slate-700 font-medium">{bc.label}</span>
              )}
            </React.Fragment>
          ))}
        </nav>

        <div className="flex flex-col small:flex-row small:items-end justify-between gap-3 border-b border-slate-200/90 pb-4">
          <div>
            <div className="flex items-baseline gap-3 flex-wrap">
              <h1
                className="text-2xl small:text-3xl font-bold text-slate-900 tracking-tight"
                data-testid="category-page-title"
              >
                {title}
              </h1>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200/80">
                {totalCount} Ürün
              </span>
            </div>
            {description && (
              <p className="text-sm text-slate-500 mt-1.5 max-w-3xl">{description}</p>
            )}
          </div>

          {/* Desktop Sort Bar (Light Page Tones) */}
          <div
            className="hidden small:flex items-center gap-1 bg-slate-50 p-1 rounded-xl border border-slate-200/90 shrink-0"
            data-testid="sort-by-container"
          >
            <span className="text-xs font-semibold text-slate-500 pl-2.5 pr-1">Sırala:</span>
            {SORT_OPTIONS_LIST.map((opt) => {
              const active = sortBy === opt.value
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleSortChange(opt.value)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    active
                      ? "bg-white text-sky-700 border border-sky-200 shadow-xs"
                      : "text-slate-600 hover:text-slate-900 hover:bg-white/70 border border-transparent"
                  }`}
                >
                  {opt.shortLabel}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* =====================================================================
          MOBILE HORIZONTAL CAROUSEL FILTER & SORT BAR (NO ACCORDIONS, LIGHT TONES)
         ===================================================================== */}
      <div className="small:hidden mb-5 rounded-2xl bg-slate-50/80 border border-slate-200/90 p-3 space-y-3 shadow-2xs">
        {/* Row 1: Compact Search Input */}
        <form onSubmit={handleApplyKeyword} className="flex items-center gap-2">
          <div className="relative flex-1">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              type="text"
              value={keywordInput}
              onChange={(e) => setKeywordInput(e.target.value)}
              placeholder="Model veya parça ara (Örn: Golf 7, FC5, Lip)..."
              className="w-full h-9 pl-8 pr-7 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-sky-400"
            />
            {keywordInput && (
              <button
                type="button"
                onClick={handleClearKeyword}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 text-xs"
                aria-label="Aramayı temizle"
              >
                ✕
              </button>
            )}
          </div>
          <button
            type="submit"
            className="h-9 px-3.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold shrink-0 transition-colors"
          >
            Ara
          </button>
        </form>

        {/* Row 2: Sort Horizontal Carousel */}
        <div>
          <div className="flex items-center justify-between mb-1.5 px-0.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Sıralama
            </span>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={handleClearAllFilters}
                className="text-[11px] font-semibold text-rose-600 hover:underline"
              >
                Filtreleri Temizle ({activeFilterCount})
              </button>
            )}
          </div>
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar snap-x snap-mandatory py-0.5">
            {SORT_OPTIONS_LIST.map((opt) => {
              const active = sortBy === opt.value
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleSortChange(opt.value)}
                  className={`snap-start shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                    active
                      ? "bg-sky-50 text-sky-700 border-sky-300 shadow-2xs"
                      : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                  }`}
                >
                  {opt.shortLabel}
                </button>
              )
            })}
          </div>
        </div>

        {/* Row 3: Vehicle Brand Horizontal Carousel */}
        {facets.brands.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-1.5 px-0.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Araç Markası
              </span>
              {selectedBrands.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearBrands}
                  className="text-[11px] font-medium text-sky-700"
                >
                  Tüm Markalar
                </button>
              )}
            </div>
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar snap-x snap-mandatory py-0.5">
              <button
                type="button"
                onClick={handleClearBrands}
                className={`snap-start shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                  selectedBrands.length === 0
                    ? "bg-sky-50 text-sky-700 border-sky-300 shadow-2xs"
                    : "bg-white text-slate-600 border-slate-200"
                }`}
              >
                Tümü
              </button>
              {facets.brands.map((b) => {
                const active = selectedBrandSlugs.has(b.slug)
                return (
                  <button
                    key={b.slug}
                    type="button"
                    onClick={() => handleToggleBrand(b.name)}
                    className={`snap-start shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all flex items-center gap-1.5 ${
                      active
                        ? "bg-sky-50 text-sky-700 border-sky-300 shadow-2xs"
                        : "bg-white text-slate-700 border-slate-200"
                    }`}
                  >
                    <span>{b.name}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                        active ? "bg-sky-100 text-sky-700" : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {b.count}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* Row 4: Price Range Horizontal Carousel */}
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 px-0.5">
            Fiyat Aralığı
          </div>
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar snap-x snap-mandatory py-0.5">
            {PRICE_PRESETS.map((preset) => {
              const active = isPresetSelected(preset.min, preset.max)
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handlePricePreset(preset.min, preset.max)}
                  className={`snap-start shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                    active
                      ? "bg-sky-50 text-sky-700 border-sky-300 shadow-2xs"
                      : "bg-white text-slate-600 border-slate-200"
                  }`}
                >
                  {preset.label}
                </button>
              )
            })}
            <button
              type="button"
              onClick={() => setShowMobileCustomPrice((v) => !v)}
              className={`snap-start shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                showMobileCustomPrice || hasCustomPriceActive
                  ? "bg-sky-50 text-sky-700 border-sky-300"
                  : "bg-white text-slate-600 border-slate-200"
              }`}
            >
              Özel Fiyat Aralığı ₺
            </button>
          </div>

          {showMobileCustomPrice && (
            <form
              onSubmit={handleApplyCustomPrice}
              className="mt-2.5 flex items-center gap-2 bg-white p-2 rounded-xl border border-slate-200"
            >
              <input
                type="number"
                min={0}
                inputMode="numeric"
                value={minInput}
                onChange={(e) => setMinInput(e.target.value)}
                placeholder="En Az ₺"
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-sky-400"
              />
              <span className="text-slate-300 text-xs">-</span>
              <input
                type="number"
                min={0}
                inputMode="numeric"
                value={maxInput}
                onChange={(e) => setMaxInput(e.target.value)}
                placeholder="En Çok ₺"
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-800 focus:outline-none focus:bg-white focus:border-sky-400"
              />
              <button
                type="submit"
                className="h-8 px-3 rounded-lg bg-sky-600 text-white text-xs font-semibold shrink-0"
              >
                Uygula
              </button>
            </form>
          )}
        </div>

        {/* Row 5: Category Horizontal Carousel */}
        {categories.length > 0 && (
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 px-0.5">
              Kategoriler
            </div>
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar snap-x snap-mandatory py-0.5">
              <LocalizedClientLink
                href="/store"
                className={`snap-start shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                  !activeCategoryHandle
                    ? "bg-sky-50 text-sky-700 border-sky-300 shadow-2xs"
                    : "bg-white text-slate-600 border-slate-200"
                }`}
              >
                Tüm Ürünler
              </LocalizedClientLink>
              {categories.map((cat) => {
                const isActive =
                  activeCategoryHandle &&
                  cat.handle?.toLowerCase() === activeCategoryHandle.toLowerCase()
                return (
                  <LocalizedClientLink
                    key={cat.id}
                    href={`/categories/${cat.handle}`}
                    className={`snap-start shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                      isActive
                        ? "bg-sky-50 text-sky-700 border-sky-300 shadow-2xs"
                        : "bg-white text-slate-600 border-slate-200"
                    }`}
                  >
                    {cat.name}
                  </LocalizedClientLink>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {/* =====================================================================
          MAIN 2-COLUMN DESKTOP / 1-COLUMN MOBILE CONTENT (LIGHT PAGE TONES)
         ===================================================================== */}
      <div className="flex flex-col small:flex-row small:items-start gap-6 lg:gap-8">
        {/* Desktop Left Sidebar — Clean Light Surface */}
        <aside className="hidden small:block w-[268px] lg:w-[280px] shrink-0 sticky top-24">
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-sky-600"
                >
                  <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
                </svg>
                <span className="font-bold text-sm text-slate-800">Filtrele</span>
              </div>
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={handleClearAllFilters}
                  className="text-xs font-semibold text-rose-600 hover:text-rose-700 hover:underline"
                >
                  Temizle ({activeFilterCount})
                </button>
              )}
            </div>

            {/* 1. Desktop Model / Parça Ara */}
            <div className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Model / Parça Ara
              </div>
              <form onSubmit={handleApplyKeyword} className="flex items-center gap-1.5">
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={keywordInput}
                    onChange={(e) => setKeywordInput(e.target.value)}
                    placeholder="Örn: Golf 7, FC5, Lip..."
                    className="w-full h-9 pl-3 pr-7 rounded-xl border border-slate-200 bg-slate-50/70 text-[13px] text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-sky-400 transition-colors"
                  />
                  {keywordInput && (
                    <button
                      type="button"
                      onClick={handleClearKeyword}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 text-xs"
                      aria-label="Aramayı temizle"
                    >
                      ✕
                    </button>
                  )}
                </div>
                <button
                  type="submit"
                  className="h-9 px-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold shrink-0 transition-colors"
                >
                  Ara
                </button>
              </form>
            </div>

            {/* 2. Desktop Araç Markası */}
            {facets.brands.length > 0 && (
              <div className="pt-4 border-t border-slate-100 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Araç Markası
                  </span>
                  {selectedBrands.length > 0 && (
                    <span className="px-2 py-0.5 text-[11px] font-bold bg-sky-50 text-sky-700 border border-sky-200 rounded-full">
                      {selectedBrands.length} Seçili
                    </span>
                  )}
                </div>

                {facets.brands.length > 6 && (
                  <div className="relative">
                    <input
                      type="text"
                      value={brandQuery}
                      onChange={(e) => setBrandQuery(e.target.value)}
                      placeholder="Marka ara... (BMW, Honda)"
                      className="w-full h-8 px-2.5 rounded-lg border border-slate-200 bg-slate-50/70 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-sky-400"
                    />
                    {brandQuery && (
                      <button
                        type="button"
                        onClick={() => setBrandQuery("")}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-[11px] text-slate-400 hover:text-slate-700"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                )}

                <div className="flex flex-col gap-1 max-h-64 overflow-y-auto pr-1">
                  {filteredBrandFacets.map((brand) => {
                    const checked = selectedBrandSlugs.has(brand.slug)
                    return (
                      <label
                        key={brand.slug}
                        onClick={(e) => {
                          e.preventDefault()
                          handleToggleBrand(brand.name)
                        }}
                        className={`flex items-center justify-between px-2.5 py-1.5 rounded-xl border cursor-pointer select-none transition-all ${
                          checked
                            ? "bg-sky-50/90 border-sky-300 text-sky-900 font-semibold"
                            : "bg-white border-transparent hover:bg-slate-50 text-slate-700"
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`w-4 h-4 rounded-md flex items-center justify-center border text-[10px] shrink-0 transition-colors ${
                              checked
                                ? "bg-sky-600 border-sky-600 text-white font-bold"
                                : "border-slate-300 bg-white text-transparent"
                            }`}
                          >
                            ✓
                          </span>
                          <span className="text-[13px] truncate">{brand.name}</span>
                        </span>
                        <span
                          className={`text-[11px] px-1.5 py-0.5 rounded-full shrink-0 ${
                            checked
                              ? "bg-sky-100 text-sky-700"
                              : "bg-slate-100 text-slate-500 font-medium"
                          }`}
                        >
                          {brand.count}
                        </span>
                      </label>
                    )
                  })}
                  {filteredBrandFacets.length === 0 && (
                    <p className="text-xs text-slate-400 py-2 text-center">
                      Aramanızla eşleşen marka bulunamadı.
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* 3. Desktop Fiyat Aralığı */}
            <div className="pt-4 border-t border-slate-100 space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Fiyat Aralığı (₺)
              </div>

              <div className="flex flex-col gap-1">
                {PRICE_PRESETS.map((preset) => {
                  const active = isPresetSelected(preset.min, preset.max)
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handlePricePreset(preset.min, preset.max)}
                      className={`flex items-center justify-between px-2.5 py-1.5 rounded-xl border text-[13px] text-left transition-all ${
                        active
                          ? "bg-sky-50/90 border-sky-300 text-sky-800 font-semibold"
                          : "bg-white border-transparent text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                            active ? "border-sky-600" : "border-slate-300"
                          }`}
                        >
                          {active && <span className="w-1.5 h-1.5 rounded-full bg-sky-600" />}
                        </span>
                        <span>{preset.label}</span>
                      </span>
                    </button>
                  )
                })}
              </div>

              <form onSubmit={handleApplyCustomPrice} className="flex flex-col gap-2 pt-1">
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min={0}
                    inputMode="numeric"
                    value={minInput}
                    onChange={(e) => setMinInput(e.target.value)}
                    placeholder={
                      facets.minAvailablePrice > 0
                        ? `En Az (${facets.minAvailablePrice})`
                        : "En Az ₺"
                    }
                    className="w-full h-9 px-2.5 rounded-xl border border-slate-200 bg-slate-50/70 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-sky-400"
                  />
                  <input
                    type="number"
                    min={0}
                    inputMode="numeric"
                    value={maxInput}
                    onChange={(e) => setMaxInput(e.target.value)}
                    placeholder={
                      facets.maxAvailablePrice > 0
                        ? `En Çok (${facets.maxAvailablePrice})`
                        : "En Çok ₺"
                    }
                    className="w-full h-9 px-2.5 rounded-xl border border-slate-200 bg-slate-50/70 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-sky-400"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full h-8 rounded-xl border border-sky-200 bg-sky-50 hover:bg-sky-100 text-sky-800 text-xs font-bold transition-colors"
                >
                  Fiyatı Uygula
                </button>
              </form>
            </div>

            {/* 4. Desktop Kategoriler */}
            {categories.length > 0 && (
              <div className="pt-4 border-t border-slate-100 space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Kategoriler
                </div>
                <ul className="flex flex-col gap-1 max-h-60 overflow-y-auto pr-1">
                  <li>
                    <LocalizedClientLink
                      href="/store"
                      className={`block px-2.5 py-1.5 rounded-xl border text-[13px] transition-all ${
                        !activeCategoryHandle
                          ? "bg-sky-50 border-sky-300 font-semibold text-sky-800"
                          : "border-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                      }`}
                    >
                      Tüm Ürünler
                    </LocalizedClientLink>
                  </li>
                  {categories.map((cat) => {
                    const isActive =
                      activeCategoryHandle &&
                      cat.handle?.toLowerCase() === activeCategoryHandle.toLowerCase()
                    return (
                      <li key={cat.id}>
                        <LocalizedClientLink
                          href={`/categories/${cat.handle}`}
                          className={`block px-2.5 py-1.5 rounded-xl border text-[13px] transition-all ${
                            isActive
                              ? "bg-sky-50 border-sky-300 font-semibold text-sky-800"
                              : "border-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                          }`}
                        >
                          {cat.name}
                        </LocalizedClientLink>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )}
          </div>
        </aside>

        {/* Right Product Area */}
        <div className="flex-1 min-w-0 w-full">
          {/* Active Filter Chips (Light Tones) */}
          {activeFilterCount > 0 && (
            <div className="flex items-center flex-wrap gap-2 mb-5 p-3 rounded-2xl bg-slate-50/90 border border-slate-200/80">
              <span className="text-xs font-semibold text-slate-500 mr-1">Seçili Filtreler:</span>

              {filters?.q && (
                <button
                  type="button"
                  onClick={handleClearKeyword}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:border-slate-300"
                >
                  <span>Arama: &ldquo;{filters.q}&rdquo;</span>
                  <span className="text-slate-400">✕</span>
                </button>
              )}

              {selectedBrands.map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => handleToggleBrand(b)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-50 border border-sky-200 text-sky-800 text-xs font-semibold hover:bg-sky-100"
                >
                  <span>Marka: {b}</span>
                  <span className="text-sky-500">✕</span>
                </button>
              ))}

              {(filters?.minPrice !== undefined || filters?.maxPrice !== undefined) && (
                <button
                  type="button"
                  onClick={() => handlePricePreset(undefined, undefined)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:border-slate-300"
                >
                  <span>
                    Fiyat: {filters?.minPrice ?? 0} ₺ -{" "}
                    {filters?.maxPrice !== undefined ? `${filters.maxPrice} ₺` : "Üzeri"}
                  </span>
                  <span className="text-slate-400">✕</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleClearAllFilters}
                className="ml-auto text-xs font-semibold text-rose-600 hover:text-rose-700 hover:underline px-2 py-0.5"
              >
                Tümünü Temizle
              </button>
            </div>
          )}

          <div
            className={
              isPending
                ? "opacity-60 transition-opacity duration-150"
                : "transition-opacity duration-150"
            }
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}
