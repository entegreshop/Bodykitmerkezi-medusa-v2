import React from "react"
import { HttpTypes } from "@medusajs/types"
import { extractVehicleCompatibility } from "@modules/products/components/product-actions/vehicle-compatibility"
import { getProductPrice } from "@lib/util/get-product-price"
import {
  normalizeCompliantProductTitle,
  resolveCompliantPartBrand,
} from "@lib/util/clean-product-title"

type ProductJsonLdProps = {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  countryCode?: string
}

function normalizeCleanImageUrl(url?: string | null): string {
  if (!url) return ""
  if (
    url.includes("media.kitgaraj.com") &&
    (url.includes("/plus/") || url.includes("/temiz/") || url.includes("-showroom."))
  ) {
    return `https://bodykitmerkezi.com/api/clean-image?url=${encodeURIComponent(url)}`
  }
  return url
}

function isValidRealGtin(code: string): boolean {
  if (!/^\d{8}$|^\d{12,14}$/.test(code)) return false
  const digits = code.split("").map(Number)
  const check = digits.pop()!
  let sum = 0
  const reversed = digits.reverse()
  for (let i = 0; i < reversed.length; i++) {
    sum += reversed[i] * (i % 2 === 0 ? 3 : 1)
  }
  return check === (10 - (sum % 10)) % 10
}

function resolveSchemaProductCategory(title: string): string {
  const t = (title || "").toLocaleLowerCase("tr-TR")
  if (t.includes("egzoz")) {
    return "Vehicles & Parts > Vehicle Parts & Accessories > Motor Vehicle Parts > Motor Vehicle Exhaust"
  }
  if (t.includes("bagaj havuzu") || t.includes("paspas")) {
    return "Vehicles & Parts > Vehicle Parts & Accessories > Motor Vehicle Parts > Motor Vehicle Carpet & Upholstery"
  }
  if (t.includes("ayna kapağı") || t.includes("ayna kapagi") || t.includes("yarasa ayna")) {
    return "Vehicles & Parts > Vehicle Parts & Accessories > Motor Vehicle Parts > Motor Vehicle Mirrors"
  }
  if (t.includes("vizör") || t.includes("vizor") || t.includes("rüzgarlık") || t.includes("moonvisor")) {
    return "Vehicles & Parts > Vehicle Parts & Accessories > Motor Vehicle Parts > Motor Vehicle Window Parts & Accessories"
  }
  if (t.includes("far") || t.includes("stop") || t.includes("sis") || t.includes("led")) {
    return "Vehicles & Parts > Vehicle Parts & Accessories > Motor Vehicle Parts > Motor Vehicle Lighting"
  }
  return "Vehicles & Parts > Vehicle Parts & Accessories > Motor Vehicle Parts > Motor Vehicle Frame & Body Parts"
}

export default function ProductJsonLd({
  product,
  region,
  countryCode = "tr",
}: ProductJsonLdProps) {
  if (!product || !product.id) return null

  const compat = extractVehicleCompatibility(
    product.title || "",
    product.description,
    product.metadata as Record<string, any>
  )

  const compliantName = normalizeCompliantProductTitle(product.title || "", {
    ensureCompatibilityWord: true,
    hasVehicleBrand: !compat.isUniversalOrAccessory,
  })

  const priceObj = getProductPrice({ product })
  const cheapest = priceObj.cheapestPrice || priceObj.variantPrice
  const basePriceNum =
    cheapest?.calculated_price_number ||
    (product.variants?.[0] as any)?.calculated_price?.calculated_amount ||
    0
  const origPriceNum =
    cheapest?.original_price_number ||
    (product.variants?.[0] as any)?.calculated_price?.original_amount ||
    basePriceNum

  const finalPrice = basePriceNum > 0 ? basePriceNum / 100 : 0
  const finalOriginalPrice = Math.max(finalPrice, origPriceNum > 0 ? origPriceNum / 100 : 0)
  const hasSaleDiscount =
    finalOriginalPrice > 0 && finalPrice > 0 && finalOriginalPrice > finalPrice + 0.009
  const priceInTl = finalPrice > 0 ? finalPrice.toFixed(2) : "0.00"
  const currencyCode = (
    cheapest?.currency_code ||
    region.currency_code ||
    "TRY"
  ).toUpperCase()

  const canonicalUrl = `https://bodykitmerkezi.com/${countryCode}/products/${product.handle}`

  const rawImages = [
    ...(product.images?.map((img) => img?.url) || []),
    product.thumbnail,
  ].filter(Boolean) as string[]

  const distinctImages: string[] = []
  for (const imgUrl of rawImages) {
    const clean = normalizeCleanImageUrl(imgUrl)
    if (clean && !distinctImages.includes(clean)) {
      distinctImages.push(clean)
    }
  }

  const storedSku = String(
    (product.metadata as any)?.sku || product.variants?.[0]?.sku || ""
  ).trim()
  const sku = storedSku || `BKM-${product.id.slice(-8).toUpperCase()}`
  const rawMetaMpn = String(
    (product.metadata as any)?.mpn ||
      (product.metadata as any)?.manufacturer_part_number ||
      ""
  ).trim()
  const genuineMpn =
    rawMetaMpn &&
    !/^(BKM|KIT|GG|TYB)[-_A-Z0-9]*/i.test(rawMetaMpn) &&
    rawMetaMpn.length <= 35 &&
    !/\s/.test(rawMetaMpn)
      ? rawMetaMpn
      : ""
  const partBrand = resolveCompliantPartBrand(product)

  const existingBarcode = String(
    (product.variants?.[0] as any)?.barcode ||
      (product.variants?.[0] as any)?.ean ||
      (product.variants?.[0] as any)?.upc ||
      ""
  ).replace(/[^0-9]/g, "")
  const realGtin = isValidRealGtin(existingBarcode) ? existingBarcode : undefined

  const variants = Array.isArray(product.variants) ? product.variants : []
  const isAvailable =
    variants.length === 0 ||
    variants.some(
      (v: any) =>
        !v?.manage_inventory ||
        Boolean(v?.allow_backorder) ||
        Number(v?.inventory_quantity ?? 1) > 0
    )

  const surfaceCondition = compat.isPrePaintedPianoBlack
    ? "Parlak Siyah (Piano Black) boyalı yüzey"
    : compat.isTrunkMat
    ? "Kalıba özel kullanıma hazır"
    : "Boyasız (ham yüzey)"

  const richDescription =
    product.description?.trim() ||
    `${compat.brandAndModel} (${compat.startYear}-${compat.endYear}) ${compat.chassisLabel} ile uyumlu oto dış gövde aksesuar parçası (${compliantName}). Komple motorlu taşıt değildir; 1. sınıf esnek ABS plastik malzeme, ${surfaceCondition}. BodyKit Merkezi güvencesiyle ücretsiz standart kargo ve 14 gün iade garantisi.`

  // 1. PRODUCT SCHEMA (Strict GMC & Google Structured Data Compliance: zero synthetic reviews, zero fake GTINs, accurate aftermarket brand)
  const productSchema: Record<string, any> = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${canonicalUrl}#product`,
    name: compliantName,
    url: canonicalUrl,
    description: richDescription,
    image: distinctImages.length > 0 ? distinctImages : undefined,
    sku: sku,
    ...(genuineMpn ? { mpn: genuineMpn } : {}),
    ...(realGtin ? { gtin13: realGtin } : {}),
    brand: {
      "@type": "Brand",
      name: partBrand,
    },
    manufacturer: {
      "@type": "Organization",
      name: "ÖZSE MODA TEKSTİL KAFE GIDA İNŞAAT SANAYİ TİCARET LİMİTED ŞİRKETİ",
      alternateName: "BodyKit Merkezi",
      url: "https://bodykitmerkezi.com",
    },
    category: resolveSchemaProductCategory(compliantName),
    additionalProperty: [
      {
        "@type": "PropertyValue",
        name: "Ürün Türü",
        value: "Oto Dış Gövde Aksesuar Parçası (Motorlu Taşıt Değildir)",
      },
      {
        "@type": "PropertyValue",
        name: "Uyumlu Araç",
        value: `${compat.brandAndModel} (${compat.startYear}-${compat.endYear})`,
      },
    ],
    itemCondition: "https://schema.org/NewCondition",
    offers: {
      "@type": "Offer",
      url: canonicalUrl,
      priceCurrency: currencyCode,
      price: priceInTl,
      ...(hasSaleDiscount
        ? {
            priceSpecification: [
              {
                "@type": "UnitPriceSpecification",
                priceType: "https://schema.org/SalePrice",
                price: finalPrice.toFixed(2),
                priceCurrency: currencyCode,
              },
              {
                "@type": "UnitPriceSpecification",
                priceType: "https://schema.org/ListPrice",
                price: finalOriginalPrice.toFixed(2),
                priceCurrency: currencyCode,
              },
            ],
          }
        : {}),
      priceValidUntil: "2027-12-31",
      itemCondition: "https://schema.org/NewCondition",
      availability: isAvailable ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      seller: {
        "@type": "Organization",
        name: "ÖZSE MODA TEKSTİL KAFE GIDA İNŞAAT SANAYİ TİCARET LİMİTED ŞİRKETİ",
        alternateName: "BodyKit Merkezi",
        url: "https://bodykitmerkezi.com",
      },
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingRate: {
          "@type": "MonetaryAmount",
          value: "0.00",
          currency: currencyCode,
        },
        shippingDestination: {
          "@type": "DefinedRegion",
          addressCountry: "TR",
        },
        deliveryTime: {
          "@type": "ShippingDeliveryTime",
          handlingTime: {
            "@type": "QuantitativeValue",
            minValue: 0,
            maxValue: 1,
            unitCode: "DAY",
          },
          transitTime: {
            "@type": "QuantitativeValue",
            minValue: 1,
            maxValue: 3,
            unitCode: "DAY",
          },
        },
      },
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: "TR",
        returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
        merchantReturnDays: 14,
        returnMethod: "https://schema.org/ReturnByMail",
        returnFees: "https://schema.org/ReturnFeesCustomerResponsibility",
        returnLabelSource: "https://schema.org/ReturnLabelCustomerResponsibility",
        refundType: "https://schema.org/FullRefund",
        restockingFee: {
          "@type": "MonetaryAmount",
          value: "0.00",
          currency: currencyCode,
        },
        merchantReturnLink: "https://bodykitmerkezi.com/tr/pages/iade-ve-degisim",
      },
    },
  }

  // 2. BREADCRUMBLIST SCHEMA
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Anasayfa",
        item: `https://bodykitmerkezi.com/${countryCode}`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Mağaza",
        item: `https://bodykitmerkezi.com/${countryCode}/store`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: compat.brandAndModel || "Body Kit",
        item: `https://bodykitmerkezi.com/${countryCode}/store?q=${encodeURIComponent(
          compat.brandAndModel || ""
        )}`,
      },
      {
        "@type": "ListItem",
        position: 4,
        name: compliantName,
        item: canonicalUrl,
      },
    ],
  }

  // 3. FAQPAGE SCHEMA
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: `${compliantName} aracıma uyumlu mu?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: `Ruhsatınızdaki model yılı ${compat.startYear} ile ${compat.endYear} arasındaysa ${compat.brandAndModel} (${compat.chassisLabel}) aracınızla birebir uyumlu oto aksesuar parçasıdır.`,
        },
      },
      {
        "@type": "Question",
        name: "Ürün boyalı mı, boyasız mı gönderilir?",
        acceptedAnswer: {
          "@type": "Answer",
          text: compat.isPrePaintedPianoBlack
            ? "Bu ürün fabrikasyon parlak siyah (Piano Black) boyalı yüzey olarak gönderilir, ek boya gerektirmez."
            : compat.isTrunkMat
            ? "Bu ürün araca özel birebir kalıpta kullanıma hazır olarak gönderilmektedir."
            : "Standart olarak boyasız (ham yüzey) gönderilir. Dilerseniz sipariş verirken profesyonel fırın boya hizmetimizi ekleyerek aracınızın orijinal renk kodunda boyalı olarak teslim alabilirsiniz.",
        },
      },
      {
        "@type": "Question",
        name: "Kargoda hasar görürse değişim yapılıyor mu?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Evet. BodyKit Merkezi güvencesiyle kargoda oluşabilecek her türlü hasarda kargo görevlisiyle birlikte tutanak tutulduğu takdirde birebir ücretsiz değişim yapılmaktadır. Kargo ücreti tarafımıza aittir.",
        },
      },
      {
        "@type": "Question",
        name: "Sipariş ne zaman kargolanır ve iade hakkı var mı?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Stoktaki ürünlerimiz ücretsiz standart kargo ile 1–3 iş günü içerisinde özenle paketlenerek kargoya verilir. Mesafeli satış mevzuatı kapsamında kullanılmamış ve montajı yapılmamış ürünlerde 14 gün cayma ve iade hakkınız mevcuttur.",
        },
      },
    ],
  }

  const allSchemas = [productSchema, breadcrumbSchema, faqSchema]

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(allSchemas) }}
    />
  )
}
