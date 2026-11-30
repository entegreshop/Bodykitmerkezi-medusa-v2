import { HttpTypes } from "@medusajs/types"

export type SortOptions =
  | "created_at"
  | "bestsellers"
  | "price_asc"
  | "price_desc"
  | "title_asc"

export const SORT_OPTIONS_LIST: Array<{ value: SortOptions; label: string; shortLabel: string }> = [
  { value: "created_at", label: "En Yeniler", shortLabel: "En Yeniler" },
  { value: "bestsellers", label: "Çok Satanlar", shortLabel: "Çok Satanlar" },
  { value: "price_asc", label: "Fiyat: Düşükten Yükseğe", shortLabel: "En Düşük Fiyat" },
  { value: "price_desc", label: "Fiyat: Yüksekten Düşüğe", shortLabel: "En Yüksek Fiyat" },
  { value: "title_asc", label: "İsme Göre (A - Z)", shortLabel: "A - Z" },
]

export const PRICE_PRESETS: Array<{
  id: string
  label: string
  min?: number
  max?: number
}> = [
  { id: "all", label: "Tüm Fiyatlar" },
  { id: "0-2000", label: "0 ₺ - 2.000 ₺", min: 0, max: 2000 },
  { id: "2000-4000", label: "2.000 ₺ - 4.000 ₺", min: 2000, max: 4000 },
  { id: "4000-7500", label: "4.000 ₺ - 7.500 ₺", min: 4000, max: 7500 },
  { id: "7500+", label: "7.500 ₺ ve Üzeri", min: 7500 },
]

export type ProductFilterParams = {
  brands?: string[]
  minPrice?: number
  maxPrice?: number
  q?: string
}

export type BrandFacet = {
  name: string
  slug: string
  count: number
}

export type ProductFacets = {
  brands: BrandFacet[]
  minAvailablePrice: number
  maxAvailablePrice: number
  totalUnfilteredCount: number
}

export function normalizeTrSearch(input?: string | null): string {
  return String(input || "")
    .replace(/İ/g, "i")
    .replace(/I/g, "i")
    .toLowerCase()
    .replace(/\u0307/g, "")
    .replace(/ı/g, "i")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .trim()
}

export function slugifyBrand(name: string): string {
  return normalizeTrSearch(name).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
}

const VEHICLE_BRAND_RULES: Array<{ brand: string; patterns: RegExp[] }> = [
  {
    brand: "Volkswagen",
    patterns: [
      /\b(volkswagen|vw|golf|passat|jetta|scirocco|polo|tiguan|arteon|caddy|transporter|caravelle|amarok|touareg|cc|bora)\b/i,
    ],
  },
  {
    brand: "BMW",
    patterns: [
      /\b(bmw|f10|f20|f22|f30|f32|f36|e36|e39|e46|e60|e90|e92|g20|g30|x5|m3|m4|m5)\b/i,
    ],
  },
  {
    brand: "Mercedes-Benz",
    patterns: [
      /\b(mercedes|amg|w176|w177|w204|w205|w206|w211|w212|w213|c180|c200|e180|e200|e250|cla| Vito|sprinter)\b/i,
    ],
  },
  {
    brand: "Honda",
    patterns: [/\b(honda|civic|fc5|fb7|fd6|fe1|fk2|fk8|ies|vtec|accord|cr-v|crv|jazz)\b/i],
  },
  {
    brand: "Ford",
    patterns: [
      /\b(ford|focus|fiesta|mondeo|kuga|ranger|courier|tourneo|connect|custom|transit|mustang|puma)\b/i,
    ],
  },
  {
    brand: "Hyundai",
    patterns: [
      /\b(hyundai|accent|admire|era|blue|i10|i20|i30|elantra|tucson|ix35|bayon|kona|getz)\b/i,
    ],
  },
  {
    brand: "Opel",
    patterns: [/\b(opel|astra|insignia|corsa|vectra|mokka|grandland|crossland)\b/i],
  },
  {
    brand: "Renault",
    patterns: [
      /\b(renault|megane|clio|fluence|symbol|talisman|captur|kadjar|austral|kangoo|trafic|laguna)\b/i,
    ],
  },
  {
    brand: "Peugeot",
    patterns: [/\b(peugeot|pejo|106|206|207|208|301|307|308|407|508|2008|3008|5008|rifter|partner)\b/i],
  },
  {
    brand: "Seat",
    patterns: [/\b(seat|leon|ibiza|toledo|ateca|arona|fr)\b/i],
  },
  {
    brand: "Audi",
    patterns: [/\b(audi|a1|a3|a4|a5|a6|a7|q2|q3|q5|q7|rs3|rs4|rs5|rs6|s3|s4)\b/i],
  },
  {
    brand: "Fiat",
    patterns: [/\b(fiat|egea|linea|punto|grande punto|bravo|doblo|fiorino|tipo|tofas|tempra)\b/i],
  },
  {
    brand: "Toyota",
    patterns: [/\b(toyota|corolla|auris|yaris|c-hr|chr|hilux|rav4|avensis)\b/i],
  },
  {
    brand: "Skoda",
    patterns: [/\b(skoda|octavia|superb|fabia|scala|kamiq|karoq|kodiaq|rapid)\b/i],
  },
  {
    brand: "Dacia",
    patterns: [/\b(dacia|duster|sandero|stepway|lodgy|dokker|logan|jogger)\b/i],
  },
  {
    brand: "Kia",
    patterns: [/\b(kia|cerato|ceed|sportage|rio|picanto|stonic|sorento)\b/i],
  },
  {
    brand: "Citroen",
    patterns: [/\b(citroen|c-elysee|c elysee|c3|c4|c5|berlingo|ami)\b/i],
  },
  {
    brand: "Nissan",
    patterns: [/\b(nissan|qashqai|juke|micra|navara|x-trail|pulsar)\b/i],
  },
  {
    brand: "Cupra",
    patterns: [/\b(cupra|formentor)\b/i],
  },
  {
    brand: "Chevrolet",
    patterns: [/\b(chevrolet|cruze|aveo|captiva|camaro)\b/i],
  },
  {
    brand: "Mitsubishi",
    patterns: [/\b(mitsubishi|lancer|l200|asx|outlander|colt)\b/i],
  },
  {
    brand: "Volvo",
    patterns: [/\b(volvo|s40|s60|s80|s90|v40|xc60|xc90)\b/i],
  },
  {
    brand: "Mini",
    patterns: [/\b(mini cooper|cooper s|countryman)\b/i],
  },
  {
    brand: "Mazda",
    patterns: [/\b(mazda|mazda 3|mazda3|mazda 6|cx-5)\b/i],
  },
  {
    brand: "Porsche",
    patterns: [/\b(porsche|cayenne|macan|panamera|taycan)\b/i],
  },
  {
    brand: "Range Rover",
    patterns: [/\b(range rover|land rover|evoque|velar|sport)\b/i],
  },
  {
    brand: "Chery",
    patterns: [/\b(chery|omoda|tiggo)\b/i],
  },
  {
    brand: "Tesla",
    patterns: [/\b(tesla|model y|model 3)\b/i],
  },
  {
    brand: "Togg",
    patterns: [/\b(togg|t10x)\b/i],
  },
  {
    brand: "Suzuki",
    patterns: [/\b(suzuki|swift|vitara|jimny)\b/i],
  },
  {
    brand: "Subaru",
    patterns: [/\b(subaru|impreza|wrx|forester)\b/i],
  },
  {
    brand: "Alfa Romeo",
    patterns: [/\b(alfa romeo|giulietta|giulia|159|mito)\b/i],
  },
  {
    brand: "Jeep",
    patterns: [/\b(jeep|renegade|compass|wrangler|cherokee)\b/i],
  },
]

const IGNORED_META_BRANDS = new Set([
  "",
  "universal",
  "xoox",
  "bodykit merkezi",
  "body kit merkezi",
  "tümü",
  "tumu",
  "varsayilan",
  "varsayılan",
  "marka secilmedi",
  "marka seçilmedi",
])

export function extractProductVehicleBrand(product: HttpTypes.StoreProduct): string | null {
  const titleNorm = normalizeTrSearch(product?.title || "")
  for (const rule of VEHICLE_BRAND_RULES) {
    if (rule.patterns.some((rx) => rx.test(titleNorm))) {
      return rule.brand
    }
  }

  const metaBrand = String((product?.metadata as any)?.brand || "").trim()
  if (metaBrand && !IGNORED_META_BRANDS.has(normalizeTrSearch(metaBrand))) {
    if (/^mercedes/i.test(metaBrand)) return "Mercedes-Benz"
    if (/^vw$/i.test(metaBrand)) return "Volkswagen"
    return metaBrand
  }

  const handleNorm = normalizeTrSearch(product?.handle || "").replace(/-/g, " ")
  for (const rule of VEHICLE_BRAND_RULES) {
    if (rule.patterns.some((rx) => rx.test(handleNorm))) {
      return rule.brand
    }
  }

  if (/\b(universal|üniversal)\b/i.test(product?.title || "")) {
    return "Universal"
  }

  return null
}

export function getProductEffectivePriceTl(product: HttpTypes.StoreProduct): number {
  if (!product?.variants || product.variants.length === 0) return 0
  const amounts = product.variants
    .map((v: any) => Number(v?.calculated_price?.calculated_amount || 0))
    .filter((n) => n > 0)
  if (amounts.length === 0) return 0
  const minMinor = Math.min(...amounts)
  return Math.round((minMinor / 100) * 100) / 100
}

export function parseFilterParamsFromSearch(searchParams?: {
  brand?: string | string[]
  minPrice?: string
  maxPrice?: string
  q?: string
}): ProductFilterParams {
  if (!searchParams) return {}

  const rawBrand = Array.isArray(searchParams.brand)
    ? searchParams.brand.join(",")
    : searchParams.brand || ""
  const brands = rawBrand
    .split(",")
    .map((b) => decodeURIComponent(b).trim())
    .filter(Boolean)

  const minRaw = searchParams.minPrice ? Number(searchParams.minPrice) : undefined
  const maxRaw = searchParams.maxPrice ? Number(searchParams.maxPrice) : undefined
  const minPrice = minRaw !== undefined && Number.isFinite(minRaw) && minRaw >= 0 ? minRaw : undefined
  const maxPrice = maxRaw !== undefined && Number.isFinite(maxRaw) && maxRaw > 0 ? maxRaw : undefined
  const q = searchParams.q ? String(searchParams.q).trim() : undefined

  return {
    brands: brands.length > 0 ? brands : undefined,
    minPrice,
    maxPrice,
    q: q || undefined,
  }
}

function matchesKeywordAndPrice(
  product: HttpTypes.StoreProduct,
  filters?: ProductFilterParams
): boolean {
  if (!filters) return true

  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    const priceTl = getProductEffectivePriceTl(product)
    if (filters.minPrice !== undefined && priceTl < filters.minPrice) {
      return false
    }
    if (filters.maxPrice !== undefined && priceTl > filters.maxPrice) {
      return false
    }
  }

  if (filters.q) {
    const tokens = normalizeTrSearch(filters.q).split(/\s+/).filter(Boolean)
    if (tokens.length > 0) {
      const brand = extractProductVehicleBrand(product) || ""
      const haystack = normalizeTrSearch(
        `${product.title || ""} ${product.handle || ""} ${brand} ${product.description || ""}`
      )
      for (const tk of tokens) {
        if (!haystack.includes(tk)) return false
      }
    }
  }

  return true
}

export function applyProductFilters(
  products: HttpTypes.StoreProduct[],
  filters?: ProductFilterParams
): HttpTypes.StoreProduct[] {
  if (!filters) return products
  const hasBrands = Boolean(filters.brands && filters.brands.length > 0)
  const hasMin = filters.minPrice !== undefined
  const hasMax = filters.maxPrice !== undefined
  const hasQ = Boolean(filters.q && filters.q.trim())

  if (!hasBrands && !hasMin && !hasMax && !hasQ) {
    return products
  }

  const normalizedTargetBrands = new Set(
    (filters.brands || []).map((b) => slugifyBrand(b))
  )

  return products.filter((product) => {
    if (!matchesKeywordAndPrice(product, filters)) {
      return false
    }

    if (hasBrands) {
      const detected = extractProductVehicleBrand(product)
      const detectedSlug = detected ? slugifyBrand(detected) : ""
      if (detectedSlug && normalizedTargetBrands.has(detectedSlug)) {
        return true
      }
      // Fallback check if brand name appears directly in title
      const titleNorm = normalizeTrSearch(product.title || "")
      const directHit = (filters.brands || []).some((b) =>
        titleNorm.includes(normalizeTrSearch(b))
      )
      if (!directHit) return false
    }

    return true
  })
}

export function computeProductFacets(
  allCategoryProducts: HttpTypes.StoreProduct[],
  currentFilters?: ProductFilterParams
): ProductFacets {
  // Compute brand counts respecting active price/q filters so counts reflect available items,
  // while keeping all brands visible when toggling multiple brands.
  const priceAndKeywordMatched = allCategoryProducts.filter((p) =>
    matchesKeywordAndPrice(p, currentFilters)
  )

  const brandMap = new Map<string, { name: string; slug: string; count: number }>()
  for (const p of priceAndKeywordMatched) {
    const b = extractProductVehicleBrand(p)
    if (!b) continue
    const slug = slugifyBrand(b)
    const existing = brandMap.get(slug)
    if (existing) {
      existing.count += 1
    } else {
      brandMap.set(slug, { name: b, slug, count: 1 })
    }
  }

  // Ensure any currently selected brand with 0 matches still appears so the user can uncheck it
  if (currentFilters?.brands) {
    for (const sel of currentFilters.brands) {
      const slug = slugifyBrand(sel)
      if (!brandMap.has(slug)) {
        brandMap.set(slug, { name: sel, slug, count: 0 })
      }
    }
  }

  const brands = Array.from(brandMap.values()).sort((a, b) => {
    if (b.count !== a.count) return b.count - a.count
    return a.name.localeCompare(b.name, "tr-TR")
  })

  let minAvailablePrice = 0
  let maxAvailablePrice = 0
  const prices = allCategoryProducts
    .map(getProductEffectivePriceTl)
    .filter((p) => p > 0)

  if (prices.length > 0) {
    minAvailablePrice = Math.floor(Math.min(...prices))
    maxAvailablePrice = Math.ceil(Math.max(...prices))
  }

  return {
    brands,
    minAvailablePrice,
    maxAvailablePrice,
    totalUnfilteredCount: allCategoryProducts.length,
  }
}
