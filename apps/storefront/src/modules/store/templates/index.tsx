import { Suspense } from "react"

import SkeletonProductGrid from "@modules/skeletons/templates/skeleton-product-grid"
import { ProductFilterParams, SortOptions } from "@lib/util/product-filters"
import PaginatedProducts from "./paginated-products"

const StoreTemplate = ({
  sortBy,
  page,
  filters,
  countryCode,
}: {
  sortBy?: SortOptions
  page?: string
  filters?: ProductFilterParams
  countryCode: string
}) => {
  const pageNumber = page ? parseInt(page) : 1
  const sort = sortBy || "created_at"

  return (
    <Suspense
      fallback={
        <div className="content-container py-8">
          <SkeletonProductGrid />
        </div>
      }
    >
      <PaginatedProducts
        sortBy={sort}
        page={pageNumber}
        countryCode={countryCode}
        filters={filters}
        title={filters?.q ? `"${filters.q}" Arama Sonuçları` : "Tüm Ürünler"}
        breadcrumbs={[{ label: "Mağaza" }]}
      />
    </Suspense>
  )
}

export default StoreTemplate
