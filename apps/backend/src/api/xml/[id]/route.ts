import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { Modules, QueryContext } from "@medusajs/framework/utils"
import { getXmlFeeds, XmlFeedConfig } from "../../admin/xml-export/route"
import { readCatalogState, BrandItem, ProductTagItem } from "../../admin/catalog-operations/route"

const KNOWN_CAR_BRANDS = [
  "Volkswagen",
  "BMW",
  "Mercedes-Benz",
  "Mercedes",
  "Audi",
  "Seat",
  "Honda",
  "Renault",
  "Ford",
  "Hyundai",
  "Opel",
  "Peugeot",
  "Fiat",
  "Skoda",
  "Toyota",
  "Togg",
  "Tesla",
  "Cupra",
  "Dacia",
  "Kia",
  "Nissan",
  "Citroen",
  "Volvo",
  "Mini",
  "Mitsubishi",
  "Mazda",
  "Alfa Romeo",
  "Porsche",
  "Range Rover",
  "Land Rover",
  "Chevrolet",
  "Suzuki",
  "Subaru",
  "Jeep",
  "Chery",
  "MG",
]

function toTurkishTitleCase(input: string): string {
  return String(input || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => {
      const lower = word.toLocaleLowerCase("tr-TR")
      return lower.charAt(0).toLocaleUpperCase("tr-TR") + lower.slice(1)
    })
    .join(" ")
}

function inferBrandFromProduct(
  product: any,
  catalogBrands: BrandItem[],
  feedBrand?: string
): string {
  const placeholderSet = new Set([
    "",
    "tüm kaynaklar",
    "tum kaynaklar",
    "hiçbiri seçilmedi",
    "hicbiri secilmedi",
    "marka seçilmedi",
    "marka secilmedi",
    "varsayılan",
    "varsayilan",
    "tümü",
    "tumu",
    "xoox",
    "universal",
  ])

  if (product?.id && Array.isArray(catalogBrands)) {
    const matchedCatalogBrand = catalogBrands.find(
      (b) =>
        b.active !== false &&
        Array.isArray(b.product_ids) &&
        b.product_ids.includes(product.id) &&
        !placeholderSet.has(String(b.name || "").trim().toLocaleLowerCase("tr-TR"))
    )
    if (matchedCatalogBrand?.name) {
      return matchedCatalogBrand.name.trim()
    }
  }

  const metaBrand = String(product?.metadata?.brand || "").trim()
  if (metaBrand && !placeholderSet.has(metaBrand.toLocaleLowerCase("tr-TR"))) {
    return metaBrand === "Mercedes" ? "Mercedes-Benz" : metaBrand
  }

  const titleLower = String(product?.title || "").toLocaleLowerCase("tr-TR")
  for (const b of KNOWN_CAR_BRANDS) {
    if (titleLower.includes(b.toLocaleLowerCase("tr-TR"))) {
      return b === "Mercedes" ? "Mercedes-Benz" : b
    }
  }

  if (feedBrand && !placeholderSet.has(feedBrand.trim().toLocaleLowerCase("tr-TR"))) {
    return feedBrand.trim()
  }

  return "BodyKit Merkezi"
}

function inferCompatibleVehicleLabel(product: any, brand: string): string {
  const metaCompat = String(
    product?.metadata?.compatible_vehicle ||
      product?.metadata?.vehicle ||
      product?.metadata?.car_model ||
      ""
  ).trim()
  if (metaCompat) return metaCompat.slice(0, 90)

  const title = String(product?.title || "").trim()
  const yearMatch = title.match(/\b((?:19|20)\d{2}\s*[-–/]\s*(?:19|20)?\d{2,4}|(?:19|20)\d{2}\+)\b/)
  const words = title.split(/\s+/).slice(0, 4).join(" ")
  if (yearMatch) {
    return `${words} (${yearMatch[1]})`.slice(0, 90)
  }
  if (brand && brand !== "BodyKit Merkezi") {
    return `${brand} Uyumlu Özel Kalıp`
  }
  return "Araca Özel Birebir Uyum"
}

function generateValidEan13(seed: string): string {
  let hash = 2166136261
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  const nineDigits = String(Math.abs(hash) % 1000000000).padStart(9, "0")
  const base12 = `869${nineDigits}`

  let sum = 0
  for (let i = 0; i < 12; i++) {
    const digit = Number(base12[i])
    sum += i % 2 === 0 ? digit : digit * 3
  }
  const checkDigit = (10 - (sum % 10)) % 10
  return `${base12}${checkDigit}`
}

function isRedCoverTemplateUrl(url?: string | null): boolean {
  if (!url) return true
  const fname = (url.split("/").pop() || "").split("?")[0].toLowerCase()
  if (
    fname.includes("1web") ||
    fname === "web.jpg" ||
    fname === "1-web.jpg" ||
    fname.includes("kapak")
  ) {
    return true
  }
  if (fname.startsWith("gg-") || fname.startsWith("gg_")) {
    if (/^gg[-_][a-z0-9]+-\d+\./.test(fname)) return false
    if (url.includes("revision=178199")) return false
    return true
  }
  return false
}

function resolveGoogleProductCategory(catName: string, title: string): string {
  const text = `${catName || ""} ${title || ""}`.toLocaleLowerCase("tr-TR")
  if (text.includes("egzoz")) {
    return "Vehicles & Parts > Vehicle Parts & Accessories > Motor Vehicle Parts > Motor Vehicle Exhaust"
  }
  if (text.includes("bagaj havuzu") || text.includes("paspas")) {
    return "Vehicles & Parts > Vehicle Parts & Accessories > Motor Vehicle Parts > Motor Vehicle Interior Fittings"
  }
  if (
    text.includes("sis") ||
    text.includes("far") ||
    text.includes("stop") ||
    text.includes("led") ||
    text.includes("aydınlatma") ||
    text.includes("reflektör")
  ) {
    return "Vehicles & Parts > Vehicle Parts & Accessories > Motor Vehicle Electronics > Motor Vehicle Lighting"
  }
  return "Vehicles & Parts > Vehicle Parts & Accessories > Motor Vehicle Parts > Motor Vehicle Frame & Body Parts"
}

function resolveFacebookProductCategory(catName: string, title: string): string {
  const text = `${catName || ""} ${title || ""}`.toLocaleLowerCase("tr-TR")
  if (text.includes("aydınlatma") || text.includes("far") || text.includes("stop") || text.includes("led")) {
    return "vehicles & parts > vehicle parts & accessories > motor vehicle electronics > motor vehicle lighting"
  }
  if (text.includes("bagaj havuzu") || text.includes("paspas")) {
    return "vehicles & parts > vehicle parts & accessories > motor vehicle interior"
  }
  return "vehicles & parts > vehicle parts & accessories > motor vehicle exterior"
}

function inferSpecificSubType(catName: string, title: string): string {
  const t = `${title || ""}`.toLocaleLowerCase("tr-TR")
  if (t.includes("komple body kit") || t.includes("body kit") || t.includes("bodykit")) {
    return "Komple Body Kit Seti"
  }
  if (t.includes("ön tampon") || t.includes("on tampon")) return "Ön Tampon & Ek Parçaları"
  if (t.includes("arka tampon")) return "Arka Tampon & Difüzör"
  if (t.includes("ön ek") || t.includes("on ek") || t.includes("ön lip") || t.includes("lip") || t.includes("splitter")) {
    return "Ön Ek (Lip) & Splitter"
  }
  if (t.includes("difüzör") || t.includes("difuzor") || t.includes("difizör")) {
    return "Arka Tampon Difüzör"
  }
  if (t.includes("marşpiyel") || t.includes("marspiyel")) return "Yan Marşpiyel Takımı"
  if (t.includes("spoiler") || t.includes("spoyler") || t.includes("bagaj üstü")) {
    return "Spoiler & Bagaj Üstü Kanat"
  }
  if (t.includes("panjur") || t.includes("böbrek")) return "Ön Panjur & Izgara"
  if (t.includes("ayna kapağı") || t.includes("ayna kapagi") || t.includes("yarasa ayna")) {
    return "Yarasa & Spor Ayna Kapağı"
  }
  if (t.includes("cam rüzgarlığı") || t.includes("rüzgarlık") || t.includes("ruzgarlik")) {
    return "Cam & Kaput Rüzgarlığı"
  }
  if (t.includes("bagaj havuzu")) return "3D Araca Özel Bagaj Havuzu"
  if (t.includes("egzoz")) return "Spor Egzoz Ucu & Çıkışı"
  if (t.includes("far") || t.includes("stop") || t.includes("sis")) return "Oto Far & Stop Aydınlatma"
  if (t.includes("dodik") || t.includes("çamurluk")) return "Çamurluk Dodik & Kabartma"
  if (catName && catName !== "Araç Body Kit & Oto Aksesuar") return toTurkishTitleCase(catName)
  return "Oto Dış Modifiye & Body Kit"
}

function buildRichProductType(product: any, catLabel: string, subType: string): string {
  const segments: string[] = ["Oto Modifiye & Body Kit"]
  const parentCatName = product?.categories?.[0]?.parent_category?.name
  if (
    parentCatName &&
    !segments.some((s) => s.toLocaleLowerCase("tr-TR") === String(parentCatName).toLocaleLowerCase("tr-TR"))
  ) {
    segments.push(toTurkishTitleCase(parentCatName))
  }
  if (
    catLabel &&
    catLabel !== "Araç Body Kit & Oto Aksesuar" &&
    !segments.some((s) => s.toLocaleLowerCase("tr-TR") === catLabel.toLocaleLowerCase("tr-TR"))
  ) {
    segments.push(toTurkishTitleCase(catLabel))
  }
  if (
    subType &&
    !segments.some((s) => s.toLocaleLowerCase("tr-TR") === subType.toLocaleLowerCase("tr-TR"))
  ) {
    segments.push(subType)
  }
  return segments.join(" > ")
}

function inferColorsFromProduct(product: any, rawTitle: string, rawDesc?: string): string {
  const colorSet: string[] = []
  const pushUnique = (val: string) => {
    const cleaned = toTurkishTitleCase(val.replace(/[_-]+/g, " "))
    if (!cleaned || cleaned.toLocaleLowerCase("tr-TR") === "standart") return
    if (!colorSet.some((x) => x.toLocaleLowerCase("tr-TR") === cleaned.toLocaleLowerCase("tr-TR"))) {
      colorSet.push(cleaned)
    }
  }

  const colorOpt = (product?.options || []).find((o: any) =>
    /^(renk|color|colour|yüzey|yuzey)$/i.test(String(o?.title || "").trim())
  )
  if (colorOpt && Array.isArray(colorOpt.values)) {
    for (const v of colorOpt.values) {
      pushUnique(String(v?.value ?? v ?? ""))
    }
  }

  if (colorSet.length === 0) {
    const t = `${rawTitle} ${rawDesc || ""}`.toLocaleLowerCase("tr-TR")
    if (t.includes("piano black") || t.includes("parlak siyah")) {
      pushUnique("Piano Black (Parlak Siyah)")
    } else if (t.includes("karbon") || t.includes("carbon")) {
      pushUnique("Karbon Görünümlü")
    } else if (t.includes("krom") || t.includes("parlak gümüş") || t.includes("nikelaj")) {
      pushUnique("Krom / Parlak Gümüş")
    } else if (t.includes("mat siyah")) {
      pushUnique("Mat Siyah")
    } else if (t.includes("boyasız") || t.includes("astarlı") || t.includes("ham")) {
      pushUnique("Boyasız (Astarlı / Boyaya Hazır)")
    } else {
      pushUnique("Siyah / Boyaya Hazır Yüzey")
    }
  }

  return colorSet.join(" / ").slice(0, 95).replace(/\s*\/\s*$/, "")
}

function inferMaterialFromProduct(product: any, title: string, desc: string): string {
  const explicit = String(product?.material || product?.metadata?.material || "").trim()
  if (explicit) return explicit

  const text = `${title || ""} ${desc || ""}`.toLocaleLowerCase("tr-TR")
  if (text.includes("bagaj havuzu") || text.includes("tpe") || text.includes("kauçuk")) {
    return "1. Sınıf Kokusuz Esnek TPE / Kauçuk"
  }
  if (text.includes("pp plastik") || text.includes("polipropilen") || text.includes("tampon")) {
    return "Yüksek Dayanımlı Esnek PP / ABS Plastik"
  }
  if (text.includes("paslanmaz") || text.includes("çelik") || text.includes("krom egzoz")) {
    return "304 Kalite Paslanmaz Krom Çelik"
  }
  if (text.includes("fiber") || text.includes("ctp")) {
    return "1. Sınıf Güçlendirilmiş Fiber / Kompozit"
  }
  return "1. Sınıf Esnek ABS Plastik"
}

function inferFeatureLabel(title: string, desc: string): string {
  const text = `${title || ""} ${desc || ""}`.toLocaleLowerCase("tr-TR")
  const features: string[] = []
  if (text.includes("piano black") || text.includes("parlak siyah")) {
    features.push("Boyalı Piano Black Yüzey")
  } else if (text.includes("astarlı") || text.includes("boyasız")) {
    features.push("Fırın Boyaya Hazır Yüzey")
  }
  if (text.includes("birebir") || text.includes("uyumlu") || text.includes("oem")) {
    features.push("OEM Kalıp Birebir Uyum")
  }
  if (text.includes("çift çıkış") || text.includes("4 çıkış")) {
    features.push("Spor Difüzör Çıkışlı")
  }
  if (features.length >= 2) return `${features[0]} & ${features[1]}`
  if (features.length === 1) return `${features[0]} & Kolay Montaj`
  return "Araca Özel Kalıp & Kolay Montaj"
}

function cleanProductDescription(raw: string, fallbackTitle: string, vehicleLabel: string): string {
  const base = String(raw || "")
    .replace(/src="data:image\/[^"]+"/gi, "")
    .replace(/<br\s*\/?>/gi, " | ")
    .replace(/<\/p>|<\/li>|<\/div>/gi, " | ")
    .replace(/<[^>]+>/g, " ")
    .replace(/={2,}/g, " : ")
    .replace(/-{3,}/g, " - ")
    .replace(/:{2,}/g, ": ")
    .replace(/([a-zçğıöşü)])([A-ZÇĞİÖŞÜ])/g, "$1. $2")
    .replace(/\s*\|\s*(\|\s*)+/g, " | ")
    .replace(/\s+/g, " ")
    .trim()

  if (!base || base.length < 25) {
    return `${fallbackTitle} - ${vehicleLabel} için birebir kalıpta üretilmiş 1. sınıf oto dış modifiye ve body kit parçası. BodyKit Merkezi güvencesiyle sigortalı sevkiyat ve 14 gün iade garantisi.`
  }
  return base.slice(0, 4800)
}

function buildRichHtmlDescription(
  title: string,
  cleanDesc: string,
  vehicleLabel: string,
  material: string,
  colorStr: string
): string {
  return (
    `<p><strong>${escapeXml(title)}</strong></p>` +
    `<p>${escapeXml(cleanDesc)}</p>` +
    `<ul>` +
    `<li><strong>Uyumlu Araç:</strong> ${escapeXml(vehicleLabel)}</li>` +
    `<li><strong>Malzeme Kalitesi:</strong> ${escapeXml(material)}</li>` +
    `<li><strong>Yüzey / Renk:</strong> ${escapeXml(colorStr)}</li>` +
    `<li><strong>Teslimat &amp; Güvence:</strong> Sigortalı Hızlı Kargo (1-3 İş Günü) - 14 Gün Kolay İade &amp; Değişim</li>` +
    `</ul>`
  )
}

function buildProductHighlights(
  subType: string,
  vehicleLabel: string,
  material: string,
  colorStr: string
): string[] {
  const highlights = [
    `${vehicleLabel} ile sıfıra sıfır birebir OEM kalıp uyumu`,
    `Parça Tipi: ${subType} - Darbeye dayanıklı esnek yapı`,
    `Malzeme Kalitesi: ${material} | Yüzey: ${colorStr}`,
    "Saat 15:00'e kadar verilen siparişlerde hızlı ve sigortalı kargo sevkiyatı",
    "BodyKit Merkezi güvencesiyle 14 gün içerisinde kolay iade ve değişim imkanı",
  ]
  return highlights.map((h) => h.slice(0, 150))
}

function normalizeMinorCurrencyToTry(rawAmount: number): number {
  if (!Number.isFinite(rawAmount) || rawAmount <= 0) return 0
  // Medusa V2 stores TRY amounts in minor units (kuruş: 1 TL = 100 kuruş), matching storefront convertToLocale(amount / 100)
  return Math.round((rawAmount / 100) * 100) / 100
}

function resolveExactProductPricing(
  product: any,
  isoCurrency: string,
  profitMarginPct: number
): {
  regularPrice: number
  effectivePrice: number
  hasDiscount: boolean
  discountPct: number
  saleEffectiveDate: string
} {
  const now = Date.now()
  const currUpper = isoCurrency.toUpperCase()
  const candidates: Array<{
    regular: number
    effective: number
    startsAt?: string | null
    endsAt?: string | null
  }> = []

  for (const variant of product?.variants || []) {
    // 1. Primary: Official Medusa V2 calculated_price (100% identical to Storefront getProductPrice)
    const cp = variant?.calculated_price
    if (cp && Number(cp.calculated_amount) > 0) {
      const calcVal = normalizeMinorCurrencyToTry(Number(cp.calculated_amount))
      const origRaw = Number(cp.original_amount ?? cp.calculated_amount)
      const origVal = Math.max(calcVal, normalizeMinorCurrencyToTry(origRaw))

      let startsAt: string | null = null
      let endsAt: string | null = null
      if (Array.isArray(variant?.prices)) {
        for (const p of variant.prices) {
          if (p?.price_list?.type === "sale" || p?.price_list_id) {
            if (p?.price_list?.starts_at) startsAt = String(p.price_list.starts_at)
            if (p?.price_list?.ends_at) endsAt = String(p.price_list.ends_at)
          }
        }
      }

      if (calcVal > 0) {
        candidates.push({ regular: origVal, effective: calcVal, startsAt, endsAt })
        continue
      }
    }

    // 2. Fallback: Inspect variant.prices + active Sale PriceList directly
    if (Array.isArray(variant?.prices) && variant.prices.length > 0) {
      const matchingPrices = variant.prices.filter((p: any) => {
        const c = String(p?.currency_code || "").toUpperCase()
        return Number(p?.amount) > 0 && (c === currUpper || c === "TRY")
      })
      const pool =
        matchingPrices.length > 0
          ? matchingPrices
          : variant.prices.filter((p: any) => Number(p?.amount) > 0)

      if (pool.length > 0) {
        const basePrices: number[] = []
        const salePrices: Array<{ amount: number; startsAt?: string; endsAt?: string }> = []

        for (const p of pool) {
          const val = normalizeMinorCurrencyToTry(Number(p.amount))
          if (val <= 0) continue
          const pl = p.price_list
          const hasPriceList = Boolean(p.price_list_id || pl)
          if (!hasPriceList) {
            basePrices.push(val)
          } else {
            const statusOk = !pl?.status || pl.status === "active"
            const startOk = !pl?.starts_at || new Date(pl.starts_at).getTime() <= now
            const endOk = !pl?.ends_at || new Date(pl.ends_at).getTime() >= now
            if (statusOk && startOk && endOk) {
              salePrices.push({
                amount: val,
                startsAt: pl?.starts_at ? String(pl.starts_at) : undefined,
                endsAt: pl?.ends_at ? String(pl.ends_at) : undefined,
              })
            }
          }
        }

        const allAmounts = pool
          .map((p: any) => normalizeMinorCurrencyToTry(Number(p.amount)))
          .filter((v: number) => v > 0)
        const regular = basePrices.length > 0 ? Math.min(...basePrices) : Math.max(...allAmounts)
        salePrices.sort((a, b) => a.amount - b.amount)
        const bestSale = salePrices.find((s) => s.amount < regular)

        if (bestSale) {
          candidates.push({
            regular,
            effective: bestSale.amount,
            startsAt: bestSale.startsAt,
            endsAt: bestSale.endsAt,
          })
        } else if (regular > 0) {
          candidates.push({ regular, effective: regular })
        }
      }
    }
  }

  // Sort by effective selling price ascending — matches Storefront cheapestPrice()
  candidates.sort((a, b) => a.effective - b.effective)
  const chosen = candidates[0]

  let regularPrice = chosen?.regular || 0
  let effectivePrice = chosen?.effective || 0

  if (profitMarginPct && Number.isFinite(profitMarginPct) && profitMarginPct !== 0) {
    const mult = 1 + profitMarginPct / 100
    regularPrice = Math.round(regularPrice * mult * 100) / 100
    effectivePrice = Math.round(effectivePrice * mult * 100) / 100
  }

  const hasDiscount = regularPrice > 0 && effectivePrice > 0 && regularPrice > effectivePrice + 0.009
  const discountPct = hasDiscount
    ? Math.max(1, Math.round(((regularPrice - effectivePrice) / regularPrice) * 100))
    : 0

  const startIso = chosen?.startsAt
    ? new Date(chosen.startsAt).toISOString()
    : "2026-01-01T00:00:00+03:00"
  const endIso = chosen?.endsAt
    ? new Date(chosen.endsAt).toISOString()
    : "2027-12-31T23:59:59+03:00"

  return {
    regularPrice,
    effectivePrice,
    hasDiscount,
    discountPct,
    saleEffectiveDate: `${startIso}/${endIso}`,
  }
}

function resolveCanonicalStorefrontUrl(): string {
  const raw =
    process.env.STOREFRONT_URL ||
    process.env.NEXT_PUBLIC_STOREFRONT_URL ||
    "https://bodykitmerkezi.com"
  if (
    !raw ||
    raw.includes("localhost") ||
    raw.includes("127.0.0.1") ||
    raw.includes("0.0.0.0") ||
    raw.includes("api.bodykitmerkezi.com")
  ) {
    return "https://bodykitmerkezi.com"
  }
  return raw.replace(/\/+$/, "").replace(/^https?:\/\/www\./i, "https://")
}

function escapeXml(str: string): string {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
}

function safeCdata(str: string): string {
  const stripped = String(str || "")
    .replace(/\]\]>/g, "]]&gt;")
    .trim()
  return `<![CDATA[${stripped}]]>`
}

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  try {
    const id = req.params.id
    if (!id) {
      return res.status(400).json({ error: "Feed ID is required" })
    }

    let feeds = getXmlFeeds()
    if (!feeds.some((f) => f.id === id)) {
      try {
        const storeModule = req.scope.resolve(Modules.STORE)
        const stores = await storeModule.listStores({}, { select: ["id", "metadata"] })
        const dbFeeds = stores[0]?.metadata?.xml_feeds as XmlFeedConfig[] | undefined
        if (Array.isArray(dbFeeds) && dbFeeds.length > 0) {
          feeds = [...dbFeeds, ...feeds]
        }
      } catch {}
    }

    const feed: XmlFeedConfig = feeds.find((f) => f.id === id) || {
      id,
      name: "BodyKit Merkezi Resmi Katalog",
      format: "Google Merchant Katalog",
      currency: "TRY",
      language: "Varsayılan",
      product_source: "BodyKit Merkezi",
      categories: [],
      brands: "Marka Seçilmedi",
      price_type: "Varsayılan Satış Fiyatı",
      status: "Aktif Olanlar",
      stock_status: "Tümü",
      min_stock: -9999,
      add_barcode: "Eklensin",
      profit_margin: 0,
      hide_no_image: true,
    }

    const isMetaFeed = /facebook|instagram|meta/i.test(String(feed.format || ""))
    const rawCurr = (feed.currency || "TRY").trim().toUpperCase()
    const isoCurrency = rawCurr === "TL" || rawCurr === "₺" || !rawCurr ? "TRY" : rawCurr

    // Resolve Region ID so Medusa V2 QueryContext computes exact Sale Price List calculated_price
    let targetRegionId: string | undefined
    try {
      const regionModule = req.scope.resolve(Modules.REGION)
      const regions = await regionModule.listRegions({}, { select: ["id", "currency_code"] })
      const matchedRegion =
        regions.find((r: any) => String(r.currency_code || "").toUpperCase() === isoCurrency) ||
        regions.find((r: any) => String(r.currency_code || "").toUpperCase() === "TRY") ||
        regions[0]
      targetRegionId = matchedRegion?.id
    } catch {}

    const catalogState = readCatalogState()
    const catalogBrands: BrandItem[] = catalogState?.brands || []
    const catalogTags: ProductTagItem[] = catalogState?.tags || []

    const query = req.scope.resolve("query")
    const { data: products } = await query.graph({
      entity: "product",
      fields: [
        "id",
        "title",
        "subtitle",
        "description",
        "handle",
        "thumbnail",
        "status",
        "material",
        "created_at",
        "metadata",
        "tags.*",
        "categories.*",
        "categories.parent_category.*",
        "images.*",
        "options.*",
        "options.values.*",
        "variants.*",
        "variants.options.*",
        "variants.calculated_price.*",
        "variants.prices.*",
        "variants.prices.price_list.*",
      ],
      context: {
        variants: {
          calculated_price: QueryContext({
            currency_code: isoCurrency.toLowerCase(),
            ...(targetRegionId ? { region_id: targetRegionId } : {}),
          }),
        },
      },
      pagination: { skip: 0, take: 9999 },
    })

    let filteredProducts = products || []

    if (feed.status === "Aktif Olanlar") {
      filteredProducts = filteredProducts.filter((p: any) => p.status === "published")
    }

    if (feed.hide_no_image) {
      filteredProducts = filteredProducts.filter(
        (p: any) => p.thumbnail || (p.images && p.images.length > 0)
      )
    }

    if (
      Array.isArray(feed.categories) &&
      feed.categories.length > 0 &&
      !feed.categories.includes("all")
    ) {
      filteredProducts = filteredProducts.filter((p: any) => {
        if (!p.categories) return false
        return p.categories.some((cat: any) => feed.categories.includes(cat.id))
      })
    }

    if (feed.sort_by_date) {
      filteredProducts = [...filteredProducts].sort(
        (a: any, b: any) =>
          new Date(b?.created_at || 0).getTime() - new Date(a?.created_at || 0).getTime()
      )
    }

    const limitQuery = req.query?.limit ? Number(req.query.limit) : 0
    if (limitQuery > 0 && limitQuery < filteredProducts.length) {
      filteredProducts = filteredProducts.slice(0, limitQuery)
    }

    const storefrontUrl = resolveCanonicalStorefrontUrl()

    const normalizeFeedImageUrl = (url?: string | null): string => {
      if (!url) return ""
      let u = url.trim()
      if (u.startsWith("data:")) return ""
      if (u.includes("cdn.qukasoft.com") || u.includes("fametarz.com")) {
        const filename = u.split("/").pop()
        u = `${storefrontUrl}/uploads/${filename}`
      } else if (u.startsWith("/")) {
        u = `${storefrontUrl}${u}`
      }
      if (
        u.includes("media.kitgaraj.com") &&
        (u.includes("/plus/") || u.includes("/temiz/") || u.includes("-showroom."))
      ) {
        u = `${storefrontUrl}/api/clean-image?url=${encodeURIComponent(u)}`
      }
      if (u.includes("cdn.dsmcdn.com/mnresize/")) {
        u = u.replace(/\/mnresize\/\d+\/-\//, "/")
      }
      return u
    }

    const profitMarginPct = Number(feed.profit_margin || 0)

    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`
    xml += `<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">\n`
    xml += `  <channel>\n`
    xml += `    <title>${escapeXml(feed.name || "BodyKit Merkezi")}</title>\n`
    xml += `    <link>${escapeXml(storefrontUrl)}</link>\n`
    xml += `    <description>${escapeXml(feed.name || "BodyKit Merkezi")} Resmi Ürün Kataloğu</description>\n`

    filteredProducts.forEach((product: any) => {
      if (!product || !product.handle) return

      const pricing = resolveExactProductPricing(product, isoCurrency, profitMarginPct)
      // Skip products without any valid positive price rather than inventing fake prices
      if (!pricing.effectivePrice || pricing.effectivePrice <= 0) return

      const link = `${storefrontUrl}/tr/products/${encodeURIComponent(product.handle)}`

      const allCandidateUrls: string[] = []
      if (product.thumbnail) allCandidateUrls.push(product.thumbnail)
      if (Array.isArray(product.images)) {
        for (const img of product.images) {
          if (img?.url && !allCandidateUrls.includes(img.url)) {
            allCandidateUrls.push(img.url)
          }
        }
      }

      const cleanUrls = allCandidateUrls.filter((u) => !isRedCoverTemplateUrl(u))
      const finalUrls = (cleanUrls.length > 0 ? cleanUrls : allCandidateUrls)
        .map(normalizeFeedImageUrl)
        .filter(Boolean)
      if (finalUrls.length === 0) return

      const primaryImage = finalUrls[0]
      const additionalImages = finalUrls.slice(1, 11)

      const rawTitle = String(product.title || "").trim()
      const brand = inferBrandFromProduct(product, catalogBrands, feed.product_source)
      const vehicleLabel = inferCompatibleVehicleLabel(product, brand)
      const cleanDesc = cleanProductDescription(product.description || "", rawTitle, vehicleLabel)

      const firstVariant = product.variants?.[0]
      const itemId = String(product.id)
      const rawSku =
        String(product.metadata?.sku || firstVariant?.sku || "").trim() ||
        `BKM-${String(product.id).slice(-8).toUpperCase()}`
      const itemGroupId = String(product.handle || product.metadata?.sku || product.id).slice(0, 50)

      const existingBarcode = String(
        firstVariant?.barcode || firstVariant?.ean || firstVariant?.upc || ""
      ).replace(/[^0-9]/g, "")
      const gtin =
        existingBarcode.length === 12 || existingBarcode.length === 13
          ? existingBarcode
          : generateValidEan13(String(product.id || product.handle))

      let catLabel = "Araç Body Kit & Oto Aksesuar"
      if (Array.isArray(product.categories) && product.categories.length > 0) {
        catLabel = product.categories[0].name || catLabel
      }

      const subType = inferSpecificSubType(catLabel, rawTitle)
      const richProductType = buildRichProductType(product, catLabel, subType)
      const googleCategory = resolveGoogleProductCategory(catLabel, rawTitle)
      const fbCategory = resolveFacebookProductCategory(catLabel, rawTitle)
      const feedColor = inferColorsFromProduct(product, rawTitle, cleanDesc)
      const material = inferMaterialFromProduct(product, rawTitle, cleanDesc)
      const featureLabel = inferFeatureLabel(rawTitle, cleanDesc)

      const customLabel0 = subType
      const customLabel1 = vehicleLabel
      const customLabel2 = pricing.hasDiscount
        ? `İndirimli (%${pricing.discountPct}) | Hızlı Kargo`
        : "Sigortalı Hızlı Kargo"
      const customLabel3 = featureLabel

      const assignedCatalogTags = catalogTags
        .filter(
          (t) =>
            t.active !== false &&
            Array.isArray(t.product_ids) &&
            t.product_ids.includes(product.id)
        )
        .map((t) => t.name.trim())
        .filter(Boolean)
      const medusaTags = Array.isArray(product.tags)
        ? product.tags.map((t: any) => String(t?.value || "").trim()).filter(Boolean)
        : []
      const mergedProductTags = Array.from(new Set([...assignedCatalogTags, ...medusaTags]))
      const customLabel4 =
        mergedProductTags.length > 0
          ? mergedProductTags.slice(0, 2).join(" | ")
          : material

      const richHtmlDesc = buildRichHtmlDescription(
        rawTitle,
        cleanDesc,
        vehicleLabel,
        material,
        feedColor
      )
      const highlights = buildProductHighlights(subType, vehicleLabel, material, feedColor)

      const priceString = `${pricing.regularPrice.toFixed(2)} ${isoCurrency}`
      const salePriceString = `${pricing.effectivePrice.toFixed(2)} ${isoCurrency}`

      const videoUrl = String(product.metadata?.video_url || product.metadata?.video || "").trim()

      xml += `    <item>\n`
      xml += `      <g:id>${escapeXml(itemId)}</g:id>\n`
      xml += `      <g:item_group_id>${escapeXml(itemGroupId)}</g:item_group_id>\n`
      xml += `      <title>${safeCdata(rawTitle)}</title>\n`
      xml += `      <description>${safeCdata(cleanDesc)}</description>\n`
      xml += `      <g:rich_text_description>${safeCdata(richHtmlDesc)}</g:rich_text_description>\n`
      xml += `      <link>${escapeXml(link)}</link>\n`
      xml += `      <g:image_link>${escapeXml(primaryImage)}</g:image_link>\n`
      for (const addImg of additionalImages) {
        xml += `      <g:additional_image_link>${escapeXml(addImg)}</g:additional_image_link>\n`
      }
      if (videoUrl && /^https?:\/\//i.test(videoUrl)) {
        xml += `      <g:video_link>${escapeXml(videoUrl)}</g:video_link>\n`
      }
      xml += `      <g:availability>in stock</g:availability>\n`
      xml += `      <g:condition>new</g:condition>\n`
      xml += `      <g:price>${priceString}</g:price>\n`
      if (pricing.hasDiscount) {
        xml += `      <g:sale_price>${salePriceString}</g:sale_price>\n`
        xml += `      <g:sale_price_effective_date>${escapeXml(pricing.saleEffectiveDate)}</g:sale_price_effective_date>\n`
      }
      xml += `      <g:brand>${escapeXml(brand)}</g:brand>\n`
      xml += `      <g:gtin>${escapeXml(gtin)}</g:gtin>\n`
      xml += `      <g:mpn>${escapeXml(rawSku)}</g:mpn>\n`
      xml += `      <g:identifier_exists>yes</g:identifier_exists>\n`
      xml += `      <g:google_product_category>${escapeXml(googleCategory)}</g:google_product_category>\n`
      if (isMetaFeed) {
        xml += `      <g:fb_product_category>${escapeXml(fbCategory)}</g:fb_product_category>\n`
      }
      xml += `      <g:product_type>${escapeXml(richProductType)}</g:product_type>\n`
      xml += `      <g:color>${escapeXml(feedColor)}</g:color>\n`
      xml += `      <g:material>${escapeXml(material)}</g:material>\n`
      xml += `      <g:custom_label_0>${escapeXml(customLabel0)}</g:custom_label_0>\n`
      xml += `      <g:custom_label_1>${escapeXml(customLabel1)}</g:custom_label_1>\n`
      xml += `      <g:custom_label_2>${escapeXml(customLabel2)}</g:custom_label_2>\n`
      xml += `      <g:custom_label_3>${escapeXml(customLabel3)}</g:custom_label_3>\n`
      xml += `      <g:custom_label_4>${escapeXml(customLabel4)}</g:custom_label_4>\n`
      for (const hl of highlights) {
        xml += `      <g:product_highlight>${escapeXml(hl)}</g:product_highlight>\n`
      }
      xml += `      <g:product_detail>\n`
      xml += `        <g:section_name>Araç ve Parça Özellikleri</g:section_name>\n`
      xml += `        <g:attribute_name>Uyumlu Araç</g:attribute_name>\n`
      xml += `        <g:attribute_value>${escapeXml(vehicleLabel)}</g:attribute_value>\n`
      xml += `      </g:product_detail>\n`
      xml += `      <g:product_detail>\n`
      xml += `        <g:section_name>Araç ve Parça Özellikleri</g:section_name>\n`
      xml += `        <g:attribute_name>Malzeme / Kalite</g:attribute_name>\n`
      xml += `        <g:attribute_value>${escapeXml(material)}</g:attribute_value>\n`
      xml += `      </g:product_detail>\n`
      xml += `      <g:product_detail>\n`
      xml += `        <g:section_name>Araç ve Parça Özellikleri</g:section_name>\n`
      xml += `        <g:attribute_name>Parça Tipi &amp; Yüzey</g:attribute_name>\n`
      xml += `        <g:attribute_value>${escapeXml(`${subType} (${feedColor})`)}</g:attribute_value>\n`
      xml += `      </g:product_detail>\n`
      xml += `      <g:shipping>\n`
      xml += `        <g:country>TR</g:country>\n`
      xml += `        <g:service>Standart Kargo</g:service>\n`
      xml += `        <g:price>0.00 ${isoCurrency}</g:price>\n`
      xml += `        <g:min_handling_time>0</g:min_handling_time>\n`
      xml += `        <g:max_handling_time>1</g:max_handling_time>\n`
      xml += `        <g:min_transit_time>1</g:min_transit_time>\n`
      xml += `        <g:max_transit_time>3</g:max_transit_time>\n`
      xml += `      </g:shipping>\n`
      xml += `    </item>\n`
    })

    xml += `  </channel>\n`
    xml += `</rss>`

    res.setHeader("Content-Type", "application/xml; charset=utf-8")
    res.setHeader("Cache-Control", "no-store, max-age=0")
    res.send(xml)
  } catch (error) {
    console.error("Error generating XML feed:", error)
    res.status(500).json({ error: "Internal server error" })
  }
}
