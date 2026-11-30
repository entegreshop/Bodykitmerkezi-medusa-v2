import { Suspense } from "react"

import SkeletonProductGrid from "@modules/skeletons/templates/skeleton-product-grid"
import { ProductFilterParams, SortOptions } from "@lib/util/product-filters"
import PaginatedProducts from "@modules/store/templates/paginated-products"
import { HttpTypes } from "@medusajs/types"

export default function CollectionTemplate({
  sortBy,
  collection,
  page,
  filters,
  countryCode,
}: {
  sortBy?: SortOptions
  collection: HttpTypes.StoreCollection
  page?: string
  filters?: ProductFilterParams
  countryCode: string
}) {
  const pageNumber = page ? parseInt(page) : 1
  const sort = sortBy || "created_at"

  return (
    <Suspense
      fallback={
        <div className="content-container py-8">
          <SkeletonProductGrid numberOfProducts={collection.products?.length} />
        </div>
      }
    >
      <PaginatedProducts
        sortBy={sort}
        page={pageNumber}
        collectionId={collection.id}
        countryCode={countryCode}
        filters={filters}
        title={collection.title}
        breadcrumbs={[{ label: collection.title }]}
      />
    </Suspense>
  )
}
