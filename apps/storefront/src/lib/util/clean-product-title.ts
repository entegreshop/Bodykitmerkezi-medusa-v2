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

const WORD_REPLACEMENTS: Record<string, string> = {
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

function capitalizeTurkishWord(word: string): string {
  if (!word) return word
  const lower = word.toLocaleLowerCase("tr-TR")
  if (WORD_REPLACEMENTS[lower]) {
    return WORD_REPLACEMENTS[lower]
  }
  const asciiCandidate = word.replace(/İ/g, "I").toUpperCase()
  if (PRESERVED_AUTOMOTIVE_ACRONYMS.has(asciiCandidate)) {
    return asciiCandidate
  }
  return lower.charAt(0).toLocaleUpperCase("tr-TR") + lower.slice(1)
}

function normalizeTokenPreservePunctuation(token: string): string {
  const m = token.match(/^([([{"']*)(.*?)([)\]}"',.:;]*)$/)
  if (!m) return token
  const [, prefix, core, suffix] = m
  if (!core) return token

  // Handle hyphenated words like Sağ-Sol or MK3-5F
  if (core.includes("-") && !PRESERVED_AUTOMOTIVE_ACRONYMS.has(core.toUpperCase())) {
    const subParts = core.split("-").map((sp) => normalizeSingleCoreWord(sp))
    return `${prefix}${subParts.join("-")}${suffix}`
  }

  return `${prefix}${normalizeSingleCoreWord(core)}${suffix}`
}

function normalizeSingleCoreWord(core: string): string {
  if (!core) return core
  const lower = core.toLocaleLowerCase("tr-TR")
  if (WORD_REPLACEMENTS[lower]) {
    return WORD_REPLACEMENTS[lower]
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
    return capitalizeTurkishWord(core)
  }

  return core
}

export function normalizeCompliantProductTitle(
  rawTitle: string,
  options?: { ensureCompatibilityWord?: boolean; hasVehicleBrand?: boolean }
): string {
  let cleaned = String(rawTitle || "")
    // Strip emojis, pictographs, dingbats, and decorative symbols (ES5-compatible)
    .replace(/[\uD83C-\uDBFF][\uDC00-\uDFFF]|[\u2600-\u27BF\uFE0F]/g, " ")
    // Strip SEO keyword-stuffing hyphenated tails
    .replace(/\bArka-difizör-bodykit-ek-karlık\b/gi, "")
    .replace(/\s+/g, " ")
    .trim()

  // Fix unclosed '(Plastik ' patterns like '(Plastik 1 Adet SAG'
  cleaned = cleaned.replace(/\(Plastik\s+(?=\d)/gi, "(Plastik) ")

  const normalizedWords = cleaned
    .split(/\s+/)
    .filter(Boolean)
    .map(normalizeTokenPreservePunctuation)

  let result = normalizedWords.join(" ").replace(/\s+/g, " ").trim()

  // Ensure vehicle-specific parts clearly state "Uyumlu" so Google's Vehicles policy classifier never confuses a part with a car
  if (
    options?.ensureCompatibilityWord &&
    options?.hasVehicleBrand &&
    !/\b(uyumlu|için|icin|evrensel|universal)\b/i.test(result)
  ) {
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

const KNOWN_OEM_CAR_MAKES = new Set([
  "volkswagen",
  "bmw",
  "mercedes-benz",
  "mercedes",
  "audi",
  "seat",
  "honda",
  "renault",
  "ford",
  "hyundai",
  "opel",
  "peugeot",
  "fiat",
  "skoda",
  "toyota",
  "togg",
  "tesla",
  "cupra",
  "dacia",
  "kia",
  "nissan",
  "citroen",
  "citroën",
  "volvo",
  "mini",
  "mitsubishi",
  "mazda",
  "alfa romeo",
  "alfa",
  "porsche",
  "range rover",
  "land rover",
  "chevrolet",
  "suzuki",
  "subaru",
  "jeep",
  "chery",
  "byd",
  "mg",
  "focus",
])

const KNOWN_AFTERMARKET_BRANDS: Array<{ name: string; rx: RegExp }> = [
  { name: "AutoGP", rx: /\bautogp\b/i },
  { name: "Tiger Marketing", rx: /\btiger\s+marketing\b/i },
  { name: "Duka", rx: /\bduka\b/i },
]

const NON_BRAND_PLACEHOLDERS =
  /^(marka seçilmedi|tümü|varsayılan|xoox|universal|üniversal|belirtilmemiş|genel)$/i

export function resolveCompliantPartBrand(product: {
  title?: string | null
  metadata?: Record<string, any> | null
}): string {
  const meta = (product?.metadata || {}) as Record<string, any>
  const metaCandidates = [meta.manufacturer, meta.part_brand, meta.brand]
  for (const raw of metaCandidates) {
    const val = String(raw || "").trim()
    if (
      val &&
      !NON_BRAND_PLACEHOLDERS.test(val) &&
      !KNOWN_OEM_CAR_MAKES.has(val.toLocaleLowerCase("tr-TR"))
    ) {
      return val
    }
  }

  const title = String(product?.title || "")
  for (const ab of KNOWN_AFTERMARKET_BRANDS) {
    if (ab.rx.test(title)) {
      return ab.name
    }
  }

  return "BodyKit Merkezi"
}
