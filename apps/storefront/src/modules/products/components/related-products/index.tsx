import { fetchProductPoolForListing } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import {
  extractProductVehicleBrand,
  normalizeTrSearch,
  slugifyBrand,
} from "@lib/util/product-filters"
import { buildBrandCategoryTabs } from "@lib/util/vehicle-finder"
import { extractVehicleCompatibility } from "@modules/products/components/product-actions/vehicle-compatibility"
import { HttpTypes } from "@medusajs/types"
import BrandCategoryProducts from "./brand-category-products"

type RelatedProductsProps = {
  product: HttpTypes.StoreProduct
  countryCode: string
}

function toLightProductCard(p: HttpTypes.StoreProduct): HttpTypes.StoreProduct {
  return {
    id: p.id,
    title: p.title,
    subtitle: p.subtitle,
    handle: p.handle,
    thumbnail: p.thumbnail,
    images: Array.isArray(p.images)
      ? p.images.slice(0, 4).map((img: any) => ({ id: img.id, url: img.url } as any))
      : [],
    categories: Array.isArray(p.categories)
      ? p.categories.map((c: any) => ({ id: c.id, name: c.name, handle: c.handle } as any))
      : [],
    options: Array.isArray(p.options)
      ? p.options.map((o: any) => ({
          id: o.id,
          title: o.title,
          values: Array.isArray(o.values)
            ? o.values.map((v: any) => ({ id: v.id, value: v.value }))
            : [],
        }))
      : [],
    variants: Array.isArray(p.variants)
      ? p.variants.map((v: any) => ({
          id: v.id,
          title: v.title,
          sku: v.sku,
          manage_inventory: v.manage_inventory,
          allow_backorder: v.allow_backorder,
          inventory_quantity: v.inventory_quantity,
          options: Array.isArray(v.options)
            ? v.options.map((vo: any) => ({
                id: vo.id,
                option_id: vo.option_id,
                value: vo.value,
              }))
            : [],
          calculated_price: v.calculated_price
            ? {
                calculated_amount: v.calculated_price.calculated_amount,
                original_amount: v.calculated_price.original_amount,
                currency_code: v.calculated_price.currency_code,
                calculated_price: v.calculated_price.calculated_price
                  ? {
                      price_list_type:
                        v.calculated_price.calculated_price.price_list_type,
                    }
                  : undefined,
              }
            : undefined,
        }))
      : [],
  } as HttpTypes.StoreProduct
}

export default async function RelatedProducts({
  product,
  countryCode,
}: RelatedProductsProps) {
  const region = await getRegion(countryCode)

  if (!region) {
    return null
  }

  const currentBrand = extractProductVehicleBrand(product)
  const currentBrandSlug = currentBrand ? slugifyBrand(currentBrand) : ""

  const pool = await fetchProductPoolForListing({ countryCode }).catch(() => [])
  const otherProducts = pool.filter((p) => p.id !== product.id)

  let matchedBrandProducts: HttpTypes.StoreProduct[] = []

  if (currentBrandSlug) {
    matchedBrandProducts = otherProducts.filter((p) => {
      const pBrand = extractProductVehicleBrand(p)
      return pBrand && slugifyBrand(pBrand) === currentBrandSlug
    })
  }

  // Fallback to same category or catalog items only if universal/unbranded or 0 brand matches
  if (matchedBrandProducts.length === 0) {
    const currentCatIds = new Set((product.categories || []).map((c) => c.id))
    matchedBrandProducts = otherProducts.filter((p) =>
      (p.categories || []).some((c) => currentCatIds.has(c.id))
    )
    if (matchedBrandProducts.length === 0) {
      matchedBrandProducts = otherProducts.slice(0, 24)
    }
  } else {
    // Prioritize same-model items at the top while keeping ALL products of the brand
    const compat = extractVehicleCompatibility(
      product.title || "",
      product.description,
      product.metadata as Record<string, any>
    )
    const modelTokens = normalizeTrSearch(compat.brandAndModel)
      .split(/\s+/)
      .filter((tk) => tk.length >= 2 && tk !== normalizeTrSearch(currentBrand || ""))

    if (modelTokens.length > 0) {
      matchedBrandProducts.sort((a, b) => {
        const aTitle = normalizeTrSearch(a.title || "")
        const bTitle = normalizeTrSearch(b.title || "")
        const aHits = modelTokens.reduce((acc, tk) => acc + (aTitle.includes(tk) ? 1 : 0), 0)
        const bHits = modelTokens.reduce((acc, tk) => acc + (bTitle.includes(tk) ? 1 : 0), 0)
        return bHits - aHits
      })
    }
  }

  if (matchedBrandProducts.length === 0) {
    return null
  }

  const lightBrandProducts = matchedBrandProducts.map(toLightProductCard)
  const tabs = buildBrandCategoryTabs(lightBrandProducts)

  return (
    <div className="product-page-constraint">
      <BrandCategoryProducts
        brandName={currentBrand}
        products={lightBrandProducts}
        tabs={tabs}
        region={region}
      />
    </div>
  )
}
