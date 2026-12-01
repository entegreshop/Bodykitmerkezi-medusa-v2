"use client"

import React, { useEffect, useMemo, useRef, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { getProductPrice } from "@lib/util/get-product-price"
import { sortProducts } from "@lib/util/sort-products"
import { VehicleFinderTree, buildVehicleFinderTree } from "@lib/util/vehicle-finder"
import { selectCleanProductImage } from "@modules/home/components/category-tabs"

type VehicleFinderSectionProps = {
  products: HttpTypes.StoreProduct[]
  finderTree?: VehicleFinderTree
}

export default function VehicleFinderSection({
  products,
  finderTree: prebuiltTree,
}: VehicleFinderSectionProps) {
  const router = useRouter()
  const params = useParams()
  const countryCode = (params?.countryCode as string) || "tr"

  const tree = useMemo(
    () => prebuiltTree || buildVehicleFinderTree(products || []),
    [prebuiltTree, products]
  )

  const [selectedBrandSlug, setSelectedBrandSlug] = useState<string>("")
  const [selectedModelId, setSelectedModelId] = useState<string>("")
  const [selectedChassisId, setSelectedChassisId] = useState<string>("")

  const activeBrand = useMemo(
    () => tree.brands.find((b) => b.slug === selectedBrandSlug) || null,
    [tree.brands, selectedBrandSlug]
  )

  const activeModel = useMemo(
    () => activeBrand?.models.find((m) => m.id === selectedModelId) || null,
    [activeBrand, selectedModelId]
  )

  const activeChassis = useMemo(
    () => activeModel?.chassisList.find((c) => c.id === selectedChassisId) || null,
    [activeModel, selectedChassisId]
  )

  const matchingCount = useMemo(() => {
    if (activeChassis) return activeChassis.count
    if (activeModel) return activeModel.count
    if (activeBrand) return activeBrand.count
    return tree.totalParts
  }, [activeBrand, activeModel, activeChassis, tree.totalParts])

  const handleBrandChange = (slug: string) => {
    setSelectedBrandSlug(slug)
    setSelectedModelId("")
    setSelectedChassisId("")
  }

  const handleModelChange = (modelId: string) => {
    setSelectedModelId(modelId)
    setSelectedChassisId("")
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const qs = new URLSearchParams()
    if (activeBrand) {
      qs.set("brand", activeBrand.name)
    }
    if (activeChassis?.queryToken) {
      qs.set("q", activeChassis.queryToken)
    } else if (activeModel?.queryToken) {
      qs.set("q", activeModel.queryToken)
    }

    const queryStr = qs.toString()
    router.push(`/${countryCode}/store${queryStr ? `?${queryStr}` : ""}`)
  }

  // Bestsellers Slider Data (top 10 bestselling products with clean images)
  const bestsellerSlides = useMemo(() => {
    const sorted = sortProducts(products || [], "bestsellers")
    return sorted.slice(0, 10)
  }, [products])

  const trackRef = useRef<HTMLDivElement>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const isDraggingRef = useRef(false)
  const dragStartXRef = useRef(0)
  const dragStartScrollRef = useRef(0)

  const goToSlide = (nextIdx: number) => {
    if (bestsellerSlides.length === 0) return
    const wrapped = (nextIdx + bestsellerSlides.length) % bestsellerSlides.length
    setActiveIndex(wrapped)
    const el = trackRef.current
    if (el) {
      el.scrollTo({
        left: wrapped * el.clientWidth,
        behavior: "smooth",
      })
    }
  }

  // Auto-advance every 4 seconds unless hovered or touched
  useEffect(() => {
    if (bestsellerSlides.length <= 1 || isPaused) return
    const timer = setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % bestsellerSlides.length
        const el = trackRef.current
        if (el) {
          el.scrollTo({
            left: next * el.clientWidth,
            behavior: "smooth",
          })
        }
        return next
      })
    }, 4000)

    return () => clearInterval(timer)
  }, [bestsellerSlides.length, isPaused])

  const handleTrackScroll = () => {
    const el = trackRef.current
    if (!el || el.clientWidth === 0) return
    const idx = Math.round(el.scrollLeft / el.clientWidth)
    if (idx >= 0 && idx < bestsellerSlides.length && idx !== activeIndex) {
      setActiveIndex(idx)
    }
  }

  const activeSlideProduct = bestsellerSlides[activeIndex] || bestsellerSlides[0]

  const activeSlidePrice = useMemo(() => {
    if (!activeSlideProduct) return null
    try {
      return getProductPrice({ product: activeSlideProduct }).cheapestPrice
    } catch {
      return null
    }
  }, [activeSlideProduct])

  return (
    <section className="w-full bg-white py-8 md:py-11 border-b border-slate-200/80">
      <div className="content-container px-4 md:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* LEFT COLUMN: Vehicle Compatibility Search Engine ("Aracınızı seçin") */}
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div>
              {/* Eyebrow Badge */}
              <div className="inline-flex items-center gap-2 text-[12px] font-semibold text-slate-600 mb-3">
                <span className="w-2 h-2 rounded-full bg-[#ea580c] inline-block shrink-0" />
                <span>Doğrudan üreticiden · Birebir kalıp garantisi</span>
              </div>

              {/* Headline */}
              <h2 className="text-[26px] sm:text-[34px] md:text-[38px] font-extrabold tracking-tight text-slate-900 leading-[1.13]">
                Aracınıza özel, birebir{" "}
                <span className="block sm:inline">
                  uyumlu <span className="text-slate-500">OEM+ body kit</span>
                </span>
              </h2>

              <p className="mt-2.5 text-[13.5px] sm:text-[14.5px] text-slate-600 leading-relaxed max-w-xl">
                Esnek 1. sınıf ABS plastik kalıplarla üretilen body kit, ön lip, arka difüzör, marşpiyel ve spoiler parçalarını aracınızı seçerek anında listeleyin.
              </p>
            </div>

            {/* Search Engine Box */}
            <form
              onSubmit={handleSearchSubmit}
              className="mt-5 rounded-2xl bg-[#f4f6f9] border border-slate-200/90 p-4 sm:p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
                <div className="flex items-center gap-2">
                  <span className="text-[14px] font-bold text-slate-900">Aracınızı seçin</span>
                  {selectedBrandSlug && (
                    <button
                      type="button"
                      onClick={() => handleBrandChange("")}
                      className="text-[11px] font-semibold text-slate-500 hover:text-slate-800 underline cursor-pointer"
                    >
                      Sıfırla
                    </button>
                  )}
                </div>
                <span className="text-[11.5px] font-semibold text-sky-700">
                  {tree.totalBrands} marka · {tree.totalModels} model · {tree.totalParts} parça
                </span>
              </div>

              {/* 3 Cascading Selects */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {/* 01 Marka */}
                <div className="relative rounded-xl bg-white border border-slate-200/90 px-3.5 py-2.5 transition focus-within:border-sky-500 focus-within:ring-2 focus-within:ring-sky-100">
                  <div className="flex items-center justify-between text-[10.5px] font-semibold text-slate-400 mb-0.5">
                    <span>Marka</span>
                    <span>01</span>
                  </div>
                  <div className="relative flex items-center">
                    <select
                      aria-label="Araç Markası Seçin"
                      value={selectedBrandSlug}
                      onChange={(e) => handleBrandChange(e.target.value)}
                      className="w-full appearance-none bg-transparent pr-6 text-[13px] font-bold text-slate-900 focus:outline-none cursor-pointer truncate"
                    >
                      <option value="">Marka seçin</option>
                      {tree.brands.map((brand) => (
                        <option key={brand.slug} value={brand.slug}>
                          {brand.name} ({brand.count})
                        </option>
                      ))}
                    </select>
                    <svg
                      className="w-4 h-4 text-slate-400 pointer-events-none absolute right-0"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>

                {/* 02 Model */}
                <div
                  className={`relative rounded-xl border px-3.5 py-2.5 transition ${
                    activeBrand
                      ? "bg-white border-slate-200/90 focus-within:border-sky-500 focus-within:ring-2 focus-within:ring-sky-100"
                      : "bg-white/70 border-slate-200/70 opacity-75"
                  }`}
                >
                  <div className="flex items-center justify-between text-[10.5px] font-semibold text-slate-400 mb-0.5">
                    <span>Model</span>
                    <span>02</span>
                  </div>
                  <div className="relative flex items-center">
                    <select
                      aria-label="Araç Modeli Seçin"
                      disabled={!activeBrand}
                      value={selectedModelId}
                      onChange={(e) => handleModelChange(e.target.value)}
                      className={`w-full appearance-none bg-transparent pr-6 text-[13px] focus:outline-none truncate ${
                        activeBrand
                          ? "font-bold text-slate-900 cursor-pointer"
                          : "font-medium text-slate-400 cursor-not-allowed"
                      }`}
                    >
                      <option value="">
                        {activeBrand ? `Tüm ${activeBrand.name} Modelleri` : "Önce marka"}
                      </option>
                      {activeBrand?.models.map((model) => (
                        <option key={model.id} value={model.id}>
                          {model.name} ({model.count})
                        </option>
                      ))}
                    </select>
                    <svg
                      className="w-4 h-4 text-slate-400 pointer-events-none absolute right-0"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>

                {/* 03 Kasa / Yıl */}
                <div
                  className={`relative rounded-xl border px-3.5 py-2.5 transition ${
                    activeModel && activeModel.chassisList.length > 0
                      ? "bg-white border-slate-200/90 focus-within:border-sky-500 focus-within:ring-2 focus-within:ring-sky-100"
                      : "bg-white/70 border-slate-200/70 opacity-75"
                  }`}
                >
                  <div className="flex items-center justify-between text-[10.5px] font-semibold text-slate-400 mb-0.5">
                    <span>Kasa / yıl</span>
                    <span>03</span>
                  </div>
                  <div className="relative flex items-center">
                    <select
                      aria-label="Kasa veya Yıl Seçin"
                      disabled={!activeModel || activeModel.chassisList.length === 0}
                      value={selectedChassisId}
                      onChange={(e) => setSelectedChassisId(e.target.value)}
                      className={`w-full appearance-none bg-transparent pr-6 text-[13px] focus:outline-none truncate ${
                        activeModel && activeModel.chassisList.length > 0
                          ? "font-bold text-slate-900 cursor-pointer"
                          : "font-medium text-slate-400 cursor-not-allowed"
                      }`}
                    >
                      <option value="">
                        {!activeModel
                          ? "Önce model"
                          : activeModel.chassisList.length === 0
                          ? "Tüm Kasalar"
                          : "Tüm Kasa / Yıllar"}
                      </option>
                      {activeModel?.chassisList.map((ch) => (
                        <option key={ch.id} value={ch.id}>
                          {ch.label} ({ch.count})
                        </option>
                      ))}
                    </select>
                    <svg
                      className="w-4 h-4 text-slate-400 pointer-events-none absolute right-0"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Submit CTA Button */}
              <button
                type="submit"
                className="mt-3 w-full h-[46px] rounded-xl bg-[#ea580c] hover:bg-[#dc4c06] active:scale-[0.995] text-white font-bold text-[13.5px] tracking-wide shadow-[0_4px_14px_rgba(234,88,12,0.25)] transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>
                  {activeBrand
                    ? `${activeBrand.name}${activeModel ? ` ${activeModel.name}` : ""} · ${matchingCount} parçayı göster`
                    : `${matchingCount} parçayı göster`}
                </span>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.4}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </form>
          </div>

          {/* RIGHT COLUMN: Bestsellers Auto + Swipeable Showcase Slider */}
          <div
            className="lg:col-span-5"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onTouchStart={() => setIsPaused(true)}
            onTouchEnd={() => setIsPaused(false)}
          >
            <div className="h-full rounded-2xl border border-slate-200/90 bg-white p-3.5 sm:p-4 shadow-[0_6px_26px_rgba(15,23,42,0.05)] flex flex-col justify-between relative">
              {/* Top Mini Header */}
              <div className="flex items-center justify-between gap-2 pb-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-orange-50 border border-orange-200/80 text-[#c2410c] text-[11px] font-extrabold tracking-wide uppercase">
                  <span>🔥</span>
                  <span>Çok Satanlar</span>
                </span>

                <LocalizedClientLink
                  href="/store?sortBy=bestsellers"
                  className="text-[12px] font-semibold text-slate-500 hover:text-slate-900 inline-flex items-center gap-0.5 transition"
                >
                  <span>Tümünü Gör</span>
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </LocalizedClientLink>
              </div>

              {/* Swipeable + Auto-Advancing Product Image Viewport */}
              <div className="relative my-auto py-1">
                {bestsellerSlides.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => goToSlide(activeIndex - 1)}
                      aria-label="Önceki Çok Satan Ürün"
                      className="absolute left-1.5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 border border-slate-200 shadow-[0_3px_12px_rgba(15,23,42,0.12)] flex items-center justify-center text-slate-700 hover:text-slate-950 hover:scale-105 transition cursor-pointer"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                      </svg>
                    </button>

                    <button
                      type="button"
                      onClick={() => goToSlide(activeIndex + 1)}
                      aria-label="Sonraki Çok Satan Ürün"
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 border border-slate-200 shadow-[0_3px_12px_rgba(15,23,42,0.12)] flex items-center justify-center text-slate-700 hover:text-slate-950 hover:scale-105 transition cursor-pointer"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  </>
                )}

                <div
                  ref={trackRef}
                  onScroll={handleTrackScroll}
                  onMouseDown={(e) => {
                    if (!trackRef.current) return
                    isDraggingRef.current = true
                    dragStartXRef.current = e.pageX
                    dragStartScrollRef.current = trackRef.current.scrollLeft
                  }}
                  onMouseMove={(e) => {
                    if (!isDraggingRef.current || !trackRef.current) return
                    const dx = e.pageX - dragStartXRef.current
                    trackRef.current.scrollLeft = dragStartScrollRef.current - dx
                  }}
                  onMouseUp={() => {
                    isDraggingRef.current = false
                  }}
                  onMouseLeave={() => {
                    isDraggingRef.current = false
                  }}
                  className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar scroll-smooth select-none"
                  style={{ scrollbarWidth: "none" }}
                >
                  {bestsellerSlides.map((item) => {
                    const imgUrl = selectCleanProductImage(item)
                    return (
                      <div
                        key={item.id}
                        className="snap-center shrink-0 w-full flex items-center justify-center px-8 sm:px-10"
                      >
                        <LocalizedClientLink
                          href={`/products/${item.handle}`}
                          className="w-full aspect-[16/10] max-h-[225px] flex items-center justify-center overflow-hidden"
                        >
                          <img
                            src={imgUrl}
                            alt={item.title}
                            draggable={false}
                            className="max-h-full max-w-full object-contain transition-transform duration-500 hover:scale-105"
                          />
                        </LocalizedClientLink>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Bottom Framed Info & Dots Bar (Image 6 Style + Price) */}
              {activeSlideProduct && (
                <div className="mt-2 rounded-xl border border-slate-200/90 bg-slate-50/60 px-3.5 py-2.5 flex items-center justify-between gap-3">
                  <LocalizedClientLink
                    href={`/products/${activeSlideProduct.handle}`}
                    className="min-w-0 flex-1 group"
                  >
                    <p className="text-[12.5px] sm:text-[13px] font-semibold text-slate-800 group-hover:text-[#ea580c] transition line-clamp-2 leading-snug">
                      {activeSlideProduct.title}
                    </p>
                    {activeSlidePrice?.calculated_price && (
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[13.5px] font-extrabold text-[#15803d]">
                          {activeSlidePrice.calculated_price}
                        </span>
                        <span className="text-[10.5px] font-bold text-slate-400 uppercase">
                          · Hızlı Kargo
                        </span>
                      </div>
                    )}
                  </LocalizedClientLink>

                  {/* Pagination Dots */}
                  {bestsellerSlides.length > 1 && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      {bestsellerSlides.map((s, idx) => {
                        const isAct = idx === activeIndex
                        return (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => goToSlide(idx)}
                            aria-label={`${idx + 1}. ürüne git`}
                            className={`rounded-full transition-all cursor-pointer ${
                              isAct
                                ? "w-4 h-1.5 bg-[#ea580c]"
                                : "w-1.5 h-1.5 bg-slate-300 hover:bg-slate-400"
                            }`}
                          />
                        )
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
