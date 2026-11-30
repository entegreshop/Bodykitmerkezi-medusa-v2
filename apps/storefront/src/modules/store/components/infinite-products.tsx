"use client"

import { useEffect, useRef, useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import { HttpTypes } from "@medusajs/types"
import ProductPreview from "@modules/products/components/product-preview"
import { listProductsWithSort } from "@lib/data/products"
import { ProductFilterParams, SortOptions } from "@lib/util/product-filters"
import Spinner from "@modules/common/icons/spinner"

type InfiniteProductsProps = {
  initialProducts: HttpTypes.StoreProduct[]
  count: number
  region: HttpTypes.StoreRegion
  countryCode: string
  categoryId?: string | string[]
  collectionId?: string
  productsIds?: string[]
  sortBy?: SortOptions
  filters?: ProductFilterParams
  className?: string
}

export default function InfiniteProducts({
  initialProducts,
  count,
  region,
  countryCode,
  categoryId,
  collectionId,
  productsIds,
  sortBy,
  filters,
  className = "grid grid-cols-2 w-full small:grid-cols-2 medium:grid-cols-3 large:grid-cols-3 xl:grid-cols-4 gap-x-4 small:gap-x-6 gap-y-6 small:gap-y-8",
}: InfiniteProductsProps) {
  const router = useRouter()
  const pathname = usePathname()
  const [products, setProducts] = useState<HttpTypes.StoreProduct[]>(initialProducts)
  const [page, setPage] = useState<number>(1)
  const [isLoading, setIsLoading] = useState<boolean>(false)

  const limit = 12
  const totalPages = Math.ceil(count / limit)
  const [hasMore, setHasMore] = useState<boolean>(totalPages > 1)

  const observerRef = useRef<HTMLDivElement>(null)
  const categoryKey = Array.isArray(categoryId) ? categoryId.join(",") : categoryId || ""
  const filterKey = JSON.stringify(filters || {})

  useEffect(() => {
    setProducts(initialProducts)
    setPage(1)
    const newTotalPages = Math.ceil(count / limit)
    setHasMore(newTotalPages > 1)
    setIsLoading(false)
  }, [initialProducts, count, categoryKey, collectionId, sortBy, filterKey])

  useEffect(() => {
    if (!hasMore || isLoading) return

    const observer = new IntersectionObserver(
      async (entries) => {
        if (entries[0].isIntersecting) {
          setIsLoading(true)
          const nextPage = page + 1

          try {
            const queryParams: any = {
              limit,
            }
            if (categoryId) {
              const catArray = Array.isArray(categoryId) ? categoryId : [categoryId]
              if (catArray.length > 0) {
                queryParams["category_id"] = catArray
              }
            }
            if (collectionId) {
              queryParams["collection_id"] = [collectionId]
            }
            if (productsIds) {
              queryParams["id"] = productsIds
            }

            const res = await listProductsWithSort({
              page: nextPage,
              queryParams,
              sortBy,
              filters,
              countryCode,
            })

            if (res && res.response && res.response.products.length > 0) {
              setProducts((prev) => {
                const existingIds = new Set(prev.map((p) => p.id))
                const newProducts = res.response.products.filter((p) => !existingIds.has(p.id))
                return [...prev, ...newProducts]
              })
              setPage(nextPage)

              const loadedCount = products.length + res.response.products.length
              setHasMore(count > loadedCount)
            } else {
              setHasMore(false)
            }
          } catch (err) {
            console.error("Failed to load more products:", err)
          } finally {
            setIsLoading(false)
          }
        }
      },
      { threshold: 0.1 }
    )

    const currentObserverRef = observerRef.current
    if (currentObserverRef) {
      observer.observe(currentObserverRef)
    }

    return () => {
      if (currentObserverRef) {
        observer.unobserve(currentObserverRef)
      }
    }
  }, [
    page,
    hasMore,
    isLoading,
    categoryKey,
    collectionId,
    productsIds,
    sortBy,
    filterKey,
    countryCode,
    count,
    products.length,
  ])

  if (!products || products.length === 0) {
    return (
      <div className="w-full py-16 px-6 text-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 flex flex-col items-center gap-3">
        <div className="w-12 h-12 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 text-xl shadow-2xs">
          🔍
        </div>
        <h3 className="text-lg font-bold text-slate-800">
          Seçtiğiniz filtrelere uygun ürün bulunamadı
        </h3>
        <p className="text-sm text-slate-500 max-w-md">
          Farklı bir araç markası, fiyat aralığı seçebilir veya tüm filtreleri temizleyerek kategorideki tüm ürünleri inceleyebilirsiniz.
        </p>
        <button
          type="button"
          onClick={() => router.push(pathname || "/tr/store")}
          className="mt-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold tracking-wide transition-colors shadow-xs"
        >
          Filtreleri Temizle
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center w-full">
      <ul className={className} data-testid="products-list">
        {products.map((product) => (
          <li key={product.id}>
            <ProductPreview product={product} region={region} />
          </li>
        ))}
      </ul>

      {hasMore && (
        <div ref={observerRef} className="w-full flex justify-center py-10">
          <Spinner size={32} />
        </div>
      )}
    </div>
  )
}
