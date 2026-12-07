import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { Modules, QueryContext } from "@medusajs/framework/utils"
import { getXmlFeeds, XmlFeedConfig } from "../../admin/xml-export/route"
import { readCatalogState, ProductTagItem } from "../../admin/catalog-operations/route"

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
  "Citroën",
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
  "BYD",
  "MG",
]

const CAR_BRAND_MODEL_HINTS: Array<{ brand: string; rx: RegExp }> = [
  { brand: "Volkswagen", rx: /\b(volkswagen|vw|golf|passat|jetta|scirocco|polo|tiguan|arteon|caddy|transporter|caravelle|amarok|touareg|bora)\b/i },
  { brand: "BMW", rx: /\b(bmw|f10|f20|f22|f30|f32|f36|f40|f80|e36|e39|e46|e60|e90|e92|g20|g30|m3|m4|m5)\b/i },
  { brand: "Mercedes-Benz", rx: /\b(mercedes|amg|w176|w177|w204|w205|w206|w211|w212|w213|w447|c180|c200|e180|e200|e250|cla|vito|sprinter)\b/i },
  { brand: "Honda", rx: /\b(honda|civic|fc5|fb7|fd6|fe1|fk2|fk8|ies|vtec|vtec2|accord|cr-v|crv|jazz)\b/i },
  { brand: "Ford", rx: /\b(ford|focus|fiesta|mondeo|kuga|ranger|courier|tourneo|connect|custom|transit|mustang|puma)\b/i },
  { brand: "Hyundai", rx: /\b(hyundai|hyundaı|accent|admire|era|blue|i10|ı10|i20|ı20|i30|ı30|elantra|tucson|ix35|bayon|kona|getz)\b/i },
  { brand: "Opel", rx: /\b(opel|astra|insignia|corsa|vectra|mokka|grandland|crossland)\b/i },
  { brand: "Renault", rx: /\b(renault|megane|clio|fluence|symbol|taliant|talisman|captur|kadjar|austral|kangoo|trafic|laguna)\b/i },
  { brand: "Peugeot", rx: /\b(peugeot|106|206|207|208|301|307|308|407|408|508|2008|3008|5008|rifter|partner)\b/i },
  { brand: "Seat", rx: /\b(seat|leon|ibiza|toledo|ateca|arona)\b/i },
  { brand: "Audi", rx: /\b(audi|a1|a3|a4|a5|a6|a7|q2|q3|q5|q7|rs3|rs4|rs5|rs6|s3|s4)\b/i },
  { brand: "Fiat", rx: /\b(fiat|egea|linea|punto|bravo|doblo|fiorino|tipo|tempra)\b/i },
  { brand: "Toyota", rx: /\b(toyota|corolla|auris|yaris|c-hr|chr|hilux|rav4|avensis)\b/i },
  { brand: "Skoda", rx: /\b(skoda|octavia|superb|fabia|scala|kamiq|karoq|kodiaq|rapid)\b/i },
  { brand: "Dacia", rx: /\b(dacia|duster|sandero|stepway|lodgy|dokker|logan|jogger)\b/i },
  { brand: "Kia", rx: /\b(kia|cerato|ceed|sportage|rio|picanto|stonic|sorento)\b/i },
  { brand: "Citroen", rx: /\b(citroen|citroën|c-elysee|c\s*elysee|c3|c4|c5|berlingo)\b/i },
  { brand: "Nissan", rx: /\b(nissan|qashqai|juke|micra|navara|x-trail|pulsar)\b/i },
  { brand: "Cupra", rx: /\b(cupra|formentor)\b/i },
  { brand: "Chevrolet", rx: /\b(chevrolet|cruze|aveo|captiva|camaro)\b/i },
  { brand: "Mitsubishi", rx: /\b(mitsubishi|lancer|l200|asx|outlander)\b/i },
  { brand: "Volvo", rx: /\b(volvo|s40|s60|s80|s90|v40|xc60|xc90)\b/i },
  { brand: "Mini", rx: /\b(mini\s*cooper|cooper\s*s|countryman)\b/i },
  { brand: "Mazda", rx: /\b(mazda|cx-5)\b/i },
  { brand: "Porsche", rx: /\b(porsche|cayenne|macan|panamera|taycan)\b/i },
  { brand: "Range Rover", rx: /\b(range\s*rover|land\s*rover|evoque|velar)\b/i },
  { brand: "Alfa Romeo", rx: /\b(alfa\s*romeo|giulietta|giulia|159|mito)\b/i },
  { brand: "Jeep", rx: /\b(jeep|renegade|compass|wrangler|cherokee)\b/i },
  { brand: "Chery", rx: /\b(chery|omoda|tiggo)\b/i },
  { brand: "Tesla", rx: /\b(tesla|model\s*y|model\s*3)\b/i },
  { brand: "Togg", rx: /\b(togg|t10x)\b/i },
  { brand: "BYD", rx: /\b(byd|seal\s*u)\b/i },
  { brand: "MG", rx: /\b(mg4|mg\s*hs)\b/i },
]

const PRESERVED_AUTOMOTIVE_ACRONYMS = new Set([
  "BMW",
  "VW",
  "AMG",
  "GTI",
  "GTD",
  "GTE",
  "GLI",
  "RS",
  "RS3",
  "RS4",
  "RS5",
  "RS6",
  "RS7",
  "S3",
  "S4",
  "S5",
  "S6",
  "S8",
  "A1",
  "A3",
  "A4",
  "A5",
  "A6",
  "A7",
  "A8",
  "Q2",
  "Q3",
  "Q5",
  "Q7",
  "Q8",
  "8P",
  "8V",
  "8Y",
  "B5",
  "B6",
  "B7",
  "B8",
  "B8.5",
  "B9",
  "MK1",
  "MK2",
  "MK2.5",
  "MK3",
  "MK3.5",
  "MK4",
  "MK5",
  "MK6",
  "MK7",
  "MK7.5",
  "MK8",
  "F10",
  "F20",
  "F22",
  "F30",
  "F32",
  "F36",
  "F40",
  "F80",
  "F82",
  "F90",
  "G20",
  "G22",
  "G26",
  "G30",
  "G80",
  "G82",
  "E30",
  "E36",
  "E39",
  "E46",
  "E60",
  "E90",
  "E92",
  "E93",
  "LCI",
  "M3",
  "M4",
  "M5",
  "X1",
  "X3",
  "X5",
  "X6",
  "X7",
  "W176",
  "W177",
  "W204",
  "W205",
  "W206",
  "W211",
  "W212",
  "W213",
  "W447",
  "C117",
  "C118",
  "CLA",
  "CLS",
  "GLA",
  "GLC",
  "GLE",
  "C180",
  "C200",
  "E180",
  "E200",
  "E250",
  "FC5",
  "FB7",
  "FD6",
  "FE1",
  "FE",
  "FK2",
  "FK8",
  "IES",
  "VTEC",
  "VTEC2",
  "ES7",
  "CRV",
  "CR-V",
  "CS",
  "GC400",
  "R20",
  "R400",
  "RR",
  "TT",
  "FR",
  "5F",
  "1P",
  "6J",
  "6L",
  "AW",
  "6R",
  "6C",
  "HB",
  "SUV",
  "MPV",
  "SW",
  "CC",
  "GT",
  "GTR",
  "GT-R",
  "OPC",
  "ST",
  "VRS",
  "T5",
  "T6",
  "T7",
  "T10X",
  "BYD",
  "MG",
  "MG4",
  "HS",
  "CHR",
  "C-HR",
  "RAV4",
  "IX35",
  "L200",
  "ASX",
  "ABS",
  "PP",
  "TPE",
  "3D",
  "4D",
  "5D",
  "LED",
  "SMD",
  "OEM",
  "PSM",
  "DTM",
  "CSL",
  "GTS",
  "F1",
  "ABT",
  "TDI",
  "TSI",
])

const TITLE_WORD_REPLACEMENTS: Record<string, string> = {
  plastık: "Plastik",
  plastik: "Plastik",
  pıanoblack: "Piano Black",
  pianoblack: "Piano Black",
  boyasız: "Boyasız",
  boyasiz: "Boyasız",
  boyalı: "Boyalı",
  boyali: "Boyalı",
  çift: "Çift",
  cift: "Çift",
  sağ: "Sağ",
  sag: "Sağ",
  sol: "Sol",
  autogp: "AutoGP",
  glı: "GLI",
  gli: "GLI",
  hyundaı: "Hyundai",
  hyundai: "Hyundai",
  i20: "i20",
  ı20: "i20",
  i30: "i30",
  ı30: "i30",
  i10: "i10",
  ı10: "i10",
  typer: "Type-R",
  bodykit: "Body Kit",
  difizör: "Difüzör",
}

const PART_BOUNDARY_REGEX =
  /(?:^|\s)(Rieger|GC400|Gc400|Mugen|Modulo|Vorsteiner|Akrapovic|Vortex|Voltex|Aero|Custom|AMG|M\s*Performance|R-Line|GT-R|OPC|RS|ABT|Abt|Body\s*Kit|Ön\s*Ek|Ön\s*Lip|Ön\s*Tampon|Arka\s*Ek|Arka\s*Tampon|Arka\s*Flap|Difüzör|Yan\s*Marşpiyel|Yan\s*Marşbiyel|Marşpiyel|Spoiler|Spoyler|Bagaj\s*Havuzu|Panjur|Ayna\s*Kapağı|Cam\s*Vizörü|Cam\s*Rüzgarlığı|Dış\s*Çıta|Dodik)(?=\s|$|[-(])/i

function toTurkishTitleCase(input: string): string {
  return String(input || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => {
      const lower = word.toLocaleLowerCase("tr-TR")
      if (TITLE_WORD_REPLACEMENTS[lower]) return TITLE_WORD_REPLACEMENTS[lower]
      const asciiUpper = word.replace(/İ/g, "I").toUpperCase()
      if (PRESERVED_AUTOMOTIVE_ACRONYMS.has(asciiUpper)) return asciiUpper
      return lower.charAt(0).toLocaleUpperCase("tr-TR") + lower.slice(1)
    })
    .join(" ")
}

function normalizeSingleCoreWord(core: string): string {
  if (!core) return core
  const lower = core.toLocaleLowerCase("tr-TR")
  if (TITLE_WORD_REPLACEMENTS[lower]) {
    return TITLE_WORD_REPLACEMENTS[lower]
  }
  const asciiUpper = core.replace(/İ/g, "I").toUpperCase()
  if (PRESERVED_AUTOMOTIVE_ACRONYMS.has(asciiUpper)) {
    return asciiUpper
  }
  const lettersOnly = core.replace(/[^A-Za-zÇĞİÖŞÜçğıöşü]/g, "")
  if (lettersOnly.length === 0) return core

  const isAllUpper =
    lettersOnly.length >= 2 &&
    lettersOnly === lettersOnly.toLocaleUpperCase("tr-TR") &&
    lettersOnly !== lettersOnly.toLocaleLowerCase("tr-TR")

  const isAllLower =
    lettersOnly.length >= 2 &&
    lettersOnly === lettersOnly.toLocaleLowerCase("tr-TR") &&
    lettersOnly !== lettersOnly.toLocaleUpperCase("tr-TR")

  if (isAllUpper || isAllLower) {
    return lower.charAt(0).toLocaleUpperCase("tr-TR") + lower.slice(1)
  }
  return core
}

function normalizeTokenPreservePunctuation(token: string): string {
  const m = token.match(/^([([{"']*)(.*?)([)\]}"',.:;]*)$/)
  if (!m) return token
  const [, prefix, core, suffix] = m
  if (!core) return token

  if (core.includes("-") && !PRESERVED_AUTOMOTIVE_ACRONYMS.has(core.toUpperCase())) {
    const subParts = core.split("-").map((sp) => normalizeSingleCoreWord(sp))
    return `${prefix}${subParts.join("-")}${suffix}`
  }

  return `${prefix}${normalizeSingleCoreWord(core)}${suffix}`
}

export function normalizeGmcProductTitle(rawTitle: string, hasVehicleBrand: boolean): string {
  let cleaned = String(rawTitle || "")
    .replace(/[\uD83C-\uDBFF][\uDC00-\uDFFF]|[\u2600-\u27BF\uFE0F]/g, " ")
    .replace(/\bArka-difizör-bodykit-ek-karlık\b/gi, "")
    .replace(/\s+/g, " ")
    .trim()

  cleaned = cleaned.replace(/\(Plastik\s+(?=\d)/gi, "(Plastik) ")

  let result = cleaned
    .split(/\s+/)
    .filter(Boolean)
    .map(normalizeTokenPreservePunctuation)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim()

  if (hasVehicleBrand && !/\b(uyumlu|için|icin|evrensel|universal)\b/i.test(result)) {
    const boundaryMatch = result.match(PART_BOUNDARY_REGEX)
    if (boundaryMatch && boundaryMatch.index && boundaryMatch.index > 3) {
      const before = result.slice(0, boundaryMatch.index).trim()
      const after = result.slice(boundaryMatch.index).trim()
      result = `${before} Uyumlu ${after}`
    } else {
      result = `${result} (Oto Aksesuar)`
    }
  }

  return result.slice(0, 150).trim()
}

function inferCompatibleCarBrand(product: any): string | null {
  const title = String(product?.title || "")
  if (/\b(evrensel|universal)\b/i.test(title)) {
    return null
  }
  for (const rule of CAR_BRAND_MODEL_HINTS) {
    if (rule.rx.test(title)) {
      return rule.brand
    }
  }
  for (const b of KNOWN_CAR_BRANDS) {
    if (title.toLocaleLowerCase("tr-TR").includes(b.toLocaleLowerCase("tr-TR"))) {
      return b === "Mercedes" ? "Mercedes-Benz" : b === "Citroën" ? "Citroen" : b
    }
  }
  return null
}

const KNOWN_AFTERMARKET_BRANDS: Array<{ name: string; rx: RegExp }> = [
  { name: "AutoGP", rx: /\bautogp\b/i },
  { name: "Tiger Marketing", rx: /\btiger\s+marketing\b/i },
  { name: "Duka", rx: /\bduka\b/i },
]

const NON_BRAND_PLACEHOLDERS = /^(marka seçilmedi|tümü|varsayılan|xoox|universal|üniversal|belirtilmemiş|genel|focus|alfa)$/i

/**
 * Google Merchant Center Brand Policy for Aftermarket Auto Parts:
 * - Preserve genuine third-party aftermarket manufacturer brands (e.g. AutoGP, Tiger Marketing, Duka, or explicit metadata.manufacturer).
 * - Do NOT submit OEM vehicle makes (Volkswagen, Honda, Togg, BMW, etc.) as <g:brand> for non-OEM aftermarket parts.
 * - Use "BodyKit Merkezi" only for private-label BodyKit Merkezi products; put vehicle compatibility in title & product_detail.
 */
function resolveCompliantPartBrand(product: any, feedSource?: string): string {
  const isCarMake = (val: string) =>
    KNOWN_CAR_BRANDS.some((cb) => cb.toLocaleLowerCase("tr-TR") === val.toLocaleLowerCase("tr-TR"))

  const metaCandidates = [
    product?.metadata?.manufacturer,
    product?.metadata?.part_brand,
    product?.metadata?.brand,
  ]
  for (const raw of metaCandidates) {
    const val = String(raw || "").trim()
    if (val && !NON_BRAND_PLACEHOLDERS.test(val) && !isCarMake(val)) {
      return val
    }
  }

  const title = String(product?.title || "")
  for (const ab of KNOWN_AFTERMARKET_BRANDS) {
    if (ab.rx.test(title)) {
      return ab.name
    }
  }

  const cleanedSource = String(feedSource || "").trim()
  if (cleanedSource && !NON_BRAND_PLACEHOLDERS.test(cleanedSource) && !isCarMake(cleanedSource)) {
    return cleanedSource
  }
  return "BodyKit Merkezi"
}

function inferCompatibleVehicleLabel(product: any, compatibleCarBrand: string | null): string {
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
  if (compatibleCarBrand) {
    return `${compatibleCarBrand} Uyumlu Özel Kalıp`
  }
  return "Araca Özel / Üniversal Oto Aksesuar"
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

/**
 * Official Google Product Taxonomy Numeric IDs (verified against taxonomy-with-ids.en-US.txt):
 * - 8227: Vehicles & Parts > Vehicle Parts & Accessories > Motor Vehicle Parts > Motor Vehicle Frame & Body Parts
 * - 908:  Vehicles & Parts > Vehicle Parts & Accessories > Motor Vehicle Parts > Motor Vehicle Exhaust
 * - 8232: Vehicles & Parts > Vehicle Parts & Accessories > Motor Vehicle Parts > Motor Vehicle Carpet & Upholstery
 * - 3318: Vehicles & Parts > Vehicle Parts & Accessories > Motor Vehicle Parts > Motor Vehicle Lighting
 * - 2642: Vehicles & Parts > Vehicle Parts & Accessories > Motor Vehicle Parts > Motor Vehicle Mirrors
 * - 2534: Vehicles & Parts > Vehicle Parts & Accessories > Motor Vehicle Parts > Motor Vehicle Window Parts & Accessories
 */
function resolveGoogleProductCategoryId(catName: string, title: string): string {
  const text = `${catName || ""} ${title || ""}`.toLocaleLowerCase("tr-TR")
  if (text.includes("egzoz")) {
    return "908"
  }
  if (text.includes("bagaj havuzu") || text.includes("paspas")) {
    return "8232"
  }
  if (
    text.includes("ayna kapağı") ||
    text.includes("ayna kapagi") ||
    text.includes("yarasa ayna")
  ) {
    return "2642"
  }
  if (
    text.includes("cam vizör") ||
    text.includes("cam vizor") ||
    text.includes("rüzgarlık") ||
    text.includes("ruzgarlik") ||
    text.includes("moonvisor")
  ) {
    return "2534"
  }
  if (
    text.includes("sis") ||
    text.includes("far") ||
    text.includes("stop") ||
    text.includes("led") ||
    text.includes("aydınlatma") ||
    text.includes("reflektör")
  ) {
    return "3318"
  }
  return "8227"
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
    return "Komple Body Kit Aksesuar Seti"
  }
  // Check side skirts BEFORE generic 'lip' so "Yan Marşpiyel Lip" is accurately typed as Side Skirt
  if (t.includes("marşpiyel") || t.includes("marspiyel") || t.includes("marşbiyel")) {
    return "Yan Marşpiyel & Marşpiyel Eki"
  }
  if (t.includes("ön tampon") || t.includes("on tampon")) return "Ön Tampon & Ek Parçaları"
  if (t.includes("arka tampon") && !t.includes("difüzör")) return "Arka Tampon & Ek Parçaları"
  if (t.includes("ön ek") || t.includes("on ek") || t.includes("ön lip") || t.includes("lip") || t.includes("splitter")) {
    return "Ön Tampon Eki (Lip) & Splitter"
  }
  if (t.includes("difüzör") || t.includes("difuzor") || t.includes("difizör")) {
    return "Arka Tampon Difüzörü"
  }
  if (t.includes("spoiler") || t.includes("spoyler") || t.includes("bagaj üstü")) {
    return "Bagaj Üstü & Tavan Spoiler"
  }
  if (t.includes("panjur") || t.includes("böbrek")) return "Ön Panjur & Izgara"
  if (t.includes("ayna kapağı") || t.includes("ayna kapagi") || t.includes("yarasa ayna")) {
    return "Yarasa & Spor Ayna Kapağı"
  }
  if (t.includes("cam rüzgarlığı") || t.includes("rüzgarlık") || t.includes("ruzgarlik") || t.includes("vizör")) {
    return "Cam Vizörü & Rüzgarlık"
  }
  if (t.includes("bagaj havuzu")) return "3D Araca Özel Bagaj Havuzu"
  if (t.includes("egzoz")) return "Spor Egzoz Ucu Aksesuarı"
  if (t.includes("far") || t.includes("stop") || t.includes("sis")) return "Oto Far & Stop Aydınlatma"
  if (t.includes("dodik") || t.includes("çamurluk")) return "Çamurluk Dodik & Kabartma"
  if (t.includes("flap")) return "Tampon & Bagaj Flap Aksesuarı"
  if (catName && catName !== "Araç Body Kit & Oto Aksesuar") return toTurkishTitleCase(catName)
  return "Oto Dış Gövde Modifiye Aksesuarı"
}

function buildRichProductType(product: any, catLabel: string, subType: string): string {
  const segments: string[] = ["Oto Yedek Parça & Dış Modifiye Aksesuarları"]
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
    features.push("Birebir Kalıp Uyumlu Aksesuar")
  }
  if (text.includes("çift çıkış") || text.includes("4 çıkış")) {
    features.push("Spor Difüzör Çıkışlı")
  }
  if (features.length >= 2) return `${features[0]} & ${features[1]}`
  if (features.length === 1) return `${features[0]} & Kolay Montaj`
  return "Araca Özel Kalıp Oto Aksesuar"
}

function cleanProductDescription(
  raw: string,
  cleanTitle: string,
  vehicleLabel: string,
  subType: string
): string {
  const base = String(raw || "")
    .replace(/src="data:image\/[^"]+"/gi, "")
    .replace(/[\uD83C-\uDBFF][\uDC00-\uDFFF]|[\u2600-\u27BF\uFE0F]/g, " ")
    .replace(/<br\s*\/?>/gi, " | ")
    .replace(/<\/p>|<\/li>|<\/div>/gi, " | ")
    .replace(/<[^>]+>/g, " ")
    .replace(/={2,}/g, " : ")
    .replace(/-{3,}/g, " - ")
    .replace(/:{2,}/g, ": ")
    // Protect BodyKit brand name before splitting concatenated sentences
    .replace(/Body\.\s*Kit/gi, "BodyKit")
    .replace(/\s*\|\s*(\|\s*)+/g, " | ")
    .replace(/\s+/g, " ")
    .trim()

  const accessoryDisambiguator = `Ürün Türü: ${subType} (Komple motorlu taşıt satışı değildir; yalnızca ${vehicleLabel} için üretilmiş oto dış gövde aksesuar parçasıdır).`

  if (!base || base.length < 25) {
    return `${cleanTitle} - ${accessoryDisambiguator} BodyKit Merkezi güvencesiyle ücretsiz standart kargo ve 14 gün iade garantisi.`
  }
  if (!/komple motorlu taşıt|oto dış gövde aksesuar/i.test(base)) {
    return `${base} | ${accessoryDisambiguator}`.slice(0, 4800)
  }
  return base.slice(0, 4800)
}

function buildRichHtmlDescription(
  title: string,
  cleanDesc: string,
  vehicleLabel: string,
  subType: string,
  material: string,
  colorStr: string
): string {
  return (
    `<p><strong>${escapeXml(title)}</strong></p>` +
    `<p>${escapeXml(cleanDesc)}</p>` +
    `<ul>` +
    `<li><strong>Ürün Kategorisi:</strong> ${escapeXml(subType)} (Oto Yedek Parça / Gövde Aksesuarı)</li>` +
    `<li><strong>Uyumlu Araç Modeli:</strong> ${escapeXml(vehicleLabel)}</li>` +
    `<li><strong>Malzeme Yapısı:</strong> ${escapeXml(material)}</li>` +
    `<li><strong>Yüzey / Renk:</strong> ${escapeXml(colorStr)}</li>` +
    `<li><strong>Kargo &amp; İade:</strong> Ücretsiz Standart Kargo (1-3 İş Günü) - 14 Gün Cayma ve İade Hakkı</li>` +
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
    `Ürün Tipi: ${subType} - Araca uyumlu oto dış modifiye aksesuar parçası`,
    `Uyumlu Araç: ${vehicleLabel} şasi ve tampon kavislerine birebir kalıp uyumu`,
    `Malzeme Kalitesi: ${material} | Yüzey: ${colorStr}`,
    "Ücretsiz standart kargo ile 1-3 iş gününde sigortalı sevkiyat",
    "6502 sayılı Kanun kapsamında 14 gün içerisinde cayma ve iade hakkı",
  ]
  return highlights.map((h) => h.slice(0, 150))
}

function resolveProductAvailability(product: any): "in stock" | "out of stock" {
  const variants = Array.isArray(product?.variants) ? product.variants : []
  if (variants.length === 0) return "in stock"
  const anyInStock = variants.some(
    (v: any) =>
      !v?.manage_inventory ||
      Boolean(v?.allow_backorder) ||
      Number(v?.inventory_quantity ?? 1) > 0
  )
  return anyInStock ? "in stock" : "out of stock"
}

function normalizeMinorCurrencyToTry(rawAmount: number): number {
  if (!Number.isFinite(rawAmount) || rawAmount <= 0) return 0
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

function isValidRealGtin(code: string): boolean {
  if (!/^\d{8}$|^\d{12,14}$/.test(code)) return false
  // Verify GS1 Modulo-10 check digit
  const digits = code.split("").map(Number)
  const check = digits.pop()!
  let sum = 0
  const reversed = digits.reverse()
  for (let i = 0; i < reversed.length; i++) {
    sum += reversed[i] * (i % 2 === 0 ? 3 : 1)
  }
  const expected = (10 - (sum % 10)) % 10
  return check === expected
}

const XML_FEED_CACHE = new Map<string, { xml: string; expiresAt: number }>()
const XML_FEED_CACHE_TTL_MS = 120_000

function resolveGenuineManufacturerMpn(product: any): string {
  const raw = String(
    product?.metadata?.mpn || product?.metadata?.manufacturer_part_number || ""
  ).trim()
  if (!raw) return ""
  // Reject internal store / importer / marketplace SKUs and auto-generated long slugs
  if (/^(BKM|KIT|GG|TYB)[-_A-Z0-9]*/i.test(raw)) return ""
  if (raw.length > 35 || /\s/.test(raw)) return ""
  return raw
}

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  try {
    const id = req.params.id
    if (!id) {
      return res.status(400).json({ error: "Feed ID is required" })
    }

    const limitQueryKey = req.query?.limit ? String(req.query.limit) : "all"
    const cacheKey = `${id}:${limitQueryKey}`
    const bypassCache = req.query?.refresh === "1" || req.query?.nocache === "1"
    const cached = !bypassCache ? XML_FEED_CACHE.get(cacheKey) : undefined
    if (cached && cached.expiresAt > Date.now()) {
      res.setHeader("Content-Type", "application/xml; charset=utf-8")
      res.setHeader("Cache-Control", "public, max-age=120")
      return res.send(cached.xml)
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
    xml += `    <description>${escapeXml(feed.name || "BodyKit Merkezi")} Resmi Oto Aksesuar ve Body Kit Kataloğu</description>\n`

    filteredProducts.forEach((product: any) => {
      if (!product || !product.handle) return

      const pricing = resolveExactProductPricing(product, isoCurrency, profitMarginPct)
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
      const compatibleCarBrand = inferCompatibleCarBrand(product)
      const compliantTitle = normalizeGmcProductTitle(rawTitle, Boolean(compatibleCarBrand))
      const partBrand = resolveCompliantPartBrand(product, feed.product_source)
      const vehicleLabel = inferCompatibleVehicleLabel(product, compatibleCarBrand)

      let catLabel = "Araç Body Kit & Oto Aksesuar"
      if (Array.isArray(product.categories) && product.categories.length > 0) {
        catLabel = product.categories[0].name || catLabel
      }

      const subType = inferSpecificSubType(catLabel, compliantTitle)
      const cleanDesc = cleanProductDescription(
        product.description || "",
        compliantTitle,
        vehicleLabel,
        subType
      )

      const firstVariant = product.variants?.[0]
      const itemId = String(product.id)
      const genuineMpn = resolveGenuineManufacturerMpn(product)
      const hasRealMpn = genuineMpn.length > 0
      const itemGroupId = String(product.handle || product.metadata?.sku || product.id).slice(0, 50)

      // Never fabricate synthetic GS1 869 barcodes or emit internal store/importer SKUs (BKM-*, KIT-*, GG-*) as manufacturer MPN
      const existingBarcode = String(
        firstVariant?.barcode || firstVariant?.ean || firstVariant?.upc || ""
      ).replace(/[^0-9]/g, "")
      const hasRealGtin = isValidRealGtin(existingBarcode)
      const hasRealIdentifier = hasRealGtin || hasRealMpn

      const richProductType = buildRichProductType(product, catLabel, subType)
      const googleCategoryId = resolveGoogleProductCategoryId(catLabel, compliantTitle)
      const fbCategory = resolveFacebookProductCategory(catLabel, compliantTitle)
      const feedColor = inferColorsFromProduct(product, compliantTitle, cleanDesc)
      const material = inferMaterialFromProduct(product, compliantTitle, cleanDesc)
      const featureLabel = inferFeatureLabel(compliantTitle, cleanDesc)
      const availability = resolveProductAvailability(product)

      const customLabel0 = subType
      const customLabel1 = compatibleCarBrand ? `${compatibleCarBrand} Uyumlu` : "Üniversal Uyum"
      const customLabel2 = pricing.hasDiscount
        ? `İndirimli (%${pricing.discountPct}) | Ücretsiz Kargo`
        : "Ücretsiz Standart Kargo"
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
        compliantTitle,
        cleanDesc,
        vehicleLabel,
        subType,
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
      xml += `      <title>${safeCdata(compliantTitle)}</title>\n`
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
      xml += `      <g:availability>${availability}</g:availability>\n`
      xml += `      <g:condition>new</g:condition>\n`
      xml += `      <g:price>${priceString}</g:price>\n`
      if (pricing.hasDiscount) {
        xml += `      <g:sale_price>${salePriceString}</g:sale_price>\n`
        xml += `      <g:sale_price_effective_date>${escapeXml(pricing.saleEffectiveDate)}</g:sale_price_effective_date>\n`
      }
      xml += `      <g:brand>${escapeXml(partBrand)}</g:brand>\n`
      if (hasRealGtin) {
        xml += `      <g:gtin>${escapeXml(existingBarcode)}</g:gtin>\n`
      }
      if (hasRealMpn) {
        xml += `      <g:mpn>${escapeXml(genuineMpn)}</g:mpn>\n`
      }
      xml += `      <g:identifier_exists>${hasRealIdentifier ? "yes" : "no"}</g:identifier_exists>\n`
      xml += `      <g:google_product_category>${googleCategoryId}</g:google_product_category>\n`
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
      xml += `        <g:attribute_name>Ürün Türü</g:attribute_name>\n`
      xml += `        <g:attribute_value>${escapeXml(`${subType} (Oto Gövde Aksesuarı)`)}</g:attribute_value>\n`
      xml += `      </g:product_detail>\n`
      xml += `      <g:product_detail>\n`
      xml += `        <g:section_name>Araç ve Parça Özellikleri</g:section_name>\n`
      xml += `        <g:attribute_name>Uyumlu Araç</g:attribute_name>\n`
      xml += `        <g:attribute_value>${escapeXml(vehicleLabel)}</g:attribute_value>\n`
      xml += `      </g:product_detail>\n`
      xml += `      <g:product_detail>\n`
      xml += `        <g:section_name>Araç ve Parça Özellikleri</g:section_name>\n`
      xml += `        <g:attribute_name>Malzeme / Yüzey</g:attribute_name>\n`
      xml += `        <g:attribute_value>${escapeXml(`${material} (${feedColor})`)}</g:attribute_value>\n`
      xml += `      </g:product_detail>\n`
      xml += `      <g:shipping>\n`
      xml += `        <g:country>TR</g:country>\n`
      xml += `        <g:service>Ücretsiz Standart Kargo</g:service>\n`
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

    XML_FEED_CACHE.set(cacheKey, { xml, expiresAt: Date.now() + XML_FEED_CACHE_TTL_MS })

    res.setHeader("Content-Type", "application/xml; charset=utf-8")
    res.setHeader("Cache-Control", "public, max-age=120")
    res.send(xml)
  } catch (error) {
    console.error("Error generating XML feed:", error)
    res.status(500).json({ error: "Internal server error" })
  }
}
