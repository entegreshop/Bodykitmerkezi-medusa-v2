import { notFound } from "next/navigation"
import { Suspense } from "react"

import SkeletonProductGrid from "@modules/skeletons/templates/skeleton-product-grid"
import { ProductFilterParams, SortOptions } from "@lib/util/product-filters"
import PaginatedProducts from "@modules/store/templates/paginated-products"
import { HttpTypes } from "@medusajs/types"

export default function CategoryTemplate({
  category,
  sortBy,
  page,
  filters,
  countryCode,
}: {
  category: HttpTypes.StoreProductCategory
  sortBy?: SortOptions
  page?: string
  filters?: ProductFilterParams
  countryCode: string
}) {
  const pageNumber = page ? parseInt(page) : 1
  const sort = sortBy || "created_at"

  if (!category || !countryCode) notFound()

  const parents = [] as HttpTypes.StoreProductCategory[]

  const getParents = (cat: HttpTypes.StoreProductCategory) => {
    if (cat.parent_category) {
      parents.push(cat.parent_category)
      getParents(cat.parent_category)
    }
  }

  getParents(category)

  // Ana kategoriye tıklanınca alt kategorilerdeki ürünlerin de gelmesi için tüm ID'leri topla
  const categoryIds: string[] = [category.id]
  const getChildrenIds = (cat: HttpTypes.StoreProductCategory) => {
    if (cat.category_children && cat.category_children.length > 0) {
      cat.category_children.forEach((child) => {
        categoryIds.push(child.id)
        getChildrenIds(child)
      })
    }
  }
  getChildrenIds(category)

  const breadcrumbs: Array<{ label: string; href?: string }> = [
    ...parents
      .slice()
      .reverse()
      .map((p) => ({
        label: p.name,
        href: `/categories/${p.handle}`,
      })),
    { label: category.name },
  ]

  return (
    <Suspense
      fallback={
        <div className="content-container py-8">
          <SkeletonProductGrid numberOfProducts={category.products?.length ?? 8} />
        </div>
      }
    >
      <PaginatedProducts
        sortBy={sort}
        page={pageNumber}
        categoryId={categoryIds}
        countryCode={countryCode}
        filters={filters}
        title={category.name}
        description={category.description}
        breadcrumbs={breadcrumbs}
        activeCategoryHandle={category.handle}
      />
    </Suspense>
  )
}
