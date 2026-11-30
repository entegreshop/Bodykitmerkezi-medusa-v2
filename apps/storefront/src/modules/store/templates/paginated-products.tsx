import { listProductsWithSort } from "@lib/data/products"
import { listCategories } from "@lib/data/categories"
import { getRegion } from "@lib/data/regions"
import { ProductFilterParams, SortOptions } from "@lib/util/product-filters"
import InfiniteProducts from "@modules/store/components/infinite-products"
import CatalogFilterLayout, {
  CategoryLinkItem,
} from "@modules/store/components/catalog-filter-bar"

type PaginatedProductsParams = {
  limit: number
  collection_id?: string[]
  category_id?: string[]
  id?: string[]
  order?: string
}

export default async function PaginatedProducts({
  sortBy,
  page,
  collectionId,
  categoryId,
  productsIds,
  countryCode,
  filters,
  title = "Tüm Ürünler",
  description,
  breadcrumbs = [],
  activeCategoryHandle,
}: {
  sortBy?: SortOptions
  page: number
  collectionId?: string
  categoryId?: string | string[]
  productsIds?: string[]
  countryCode: string
  filters?: ProductFilterParams
  title?: string
  description?: string | null
  breadcrumbs?: Array<{ label: string; href?: string }>
  activeCategoryHandle?: string
}) {
  const queryParams: PaginatedProductsParams = {
    limit: 12,
  }

  if (collectionId) {
    queryParams["collection_id"] = [collectionId]
  }

  if (categoryId) {
    queryParams["category_id"] = Array.isArray(categoryId) ? categoryId : [categoryId]
  }

  if (productsIds) {
    queryParams["id"] = productsIds
  }

  const [region, allCategories] = await Promise.all([
    getRegion(countryCode),
    listCategories().catch(() => []),
  ])

  if (!region) {
    return null
  }

  const topCategories: CategoryLinkItem[] = (allCategories || [])
    .filter((c: any) => !c.parent_category && c.handle && c.name)
    .map((c: any) => ({
      id: c.id,
      name: c.name,
      handle: c.handle,
    }))

  const {
    response: { products, count },
    facets,
  } = await listProductsWithSort({
    page: Math.max(page || 1, 1),
    queryParams,
    sortBy: sortBy || "created_at",
    filters,
    countryCode,
  })

  return (
    <CatalogFilterLayout
      title={title}
      description={description}
      breadcrumbs={breadcrumbs}
      categories={topCategories}
      activeCategoryHandle={activeCategoryHandle}
      facets={facets}
      totalCount={count}
      sortBy={sortBy || "created_at"}
      filters={filters}
    >
      <InfiniteProducts
        initialProducts={products}
        count={count}
        region={region}
        countryCode={countryCode}
        categoryId={categoryId}
        collectionId={collectionId}
        productsIds={productsIds}
        sortBy={sortBy || "created_at"}
        filters={filters}
      />
    </CatalogFilterLayout>
  )
}
