import { HttpTypes } from "@medusajs/types"
import { extractProductVehicleBrand, normalizeTrSearch, slugifyBrand } from "./product-filters"

export type VehicleChassisOption = {
  id: string
  label: string
  queryToken: string
  count: number
}

export type VehicleModelOption = {
  id: string
  name: string
  queryToken: string
  count: number
  chassisList: VehicleChassisOption[]
}

export type VehicleBrandOption = {
  id: string
  name: string
  slug: string
  count: number
  models: VehicleModelOption[]
}

export type VehicleFinderTree = {
  brands: VehicleBrandOption[]
  totalBrands: number
  totalModels: number
  totalParts: number
}

type VehicleModelRule = {
  brand: string
  model: string
  modelToken: string
  pattern: RegExp
  chassisRules?: Array<{
    label: string
    token: string
    pattern: RegExp
  }>
}

const MODEL_EXTRACTION_RULES: VehicleModelRule[] = [
  // VOLKSWAGEN
  {
    brand: "Volkswagen",
    model: "Golf",
    modelToken: "Golf",
    pattern: /\bgolf\b/i,
    chassisRules: [
      { label: "Golf 8 (2020-2025)", token: "Golf 8", pattern: /golf\s*8\b/i },
      { label: "Golf 7.5 Makyajlı (2017-2020)", token: "Golf 7.5", pattern: /golf\s*7[.,]5\b/i },
      { label: "Golf 7 MK7 (2012-2017)", token: "Golf 7", pattern: /golf\s*7\b/i },
      { label: "Golf 6 MK6 (2008-2012)", token: "Golf 6", pattern: /golf\s*6\b/i },
      { label: "Golf 5 MK5 (2003-2008)", token: "Golf 5", pattern: /golf\s*5\b/i },
      { label: "Golf 4 MK4 (1998-2003)", token: "Golf 4", pattern: /golf\s*4\b/i },
    ],
  },
  {
    brand: "Volkswagen",
    model: "Passat",
    modelToken: "Passat",
    pattern: /\bpassat\b/i,
    chassisRules: [
      { label: "Passat B8.5 (2019-2023)", token: "Passat B8.5", pattern: /b8[.,]5\b/i },
      { label: "Passat B8 (2014-2019)", token: "Passat B8", pattern: /\bb8\b/i },
      { label: "Passat B7 (2010-2014)", token: "Passat B7", pattern: /\bb7\b/i },
      { label: "Passat B6 (2005-2010)", token: "Passat B6", pattern: /\bb6\b/i },
      { label: "Passat CC (2008-2016)", token: "Passat CC", pattern: /\bcc\b/i },
    ],
  },
  {
    brand: "Volkswagen",
    model: "Polo",
    modelToken: "Polo",
    pattern: /\bpolo\b/i,
    chassisRules: [
      { label: "Polo AW (2017-2024)", token: "Polo AW", pattern: /\baw\b|2018|2019|2020|2021/i },
      { label: "Polo 6R / 6C (2009-2017)", token: "Polo 6R", pattern: /\b6r\b|\b6c\b|2009|2010|2011|2012|2013|2014|2015/i },
    ],
  },
  { brand: "Volkswagen", model: "Scirocco", modelToken: "Scirocco", pattern: /\bscirocco\b/i },
  {
    brand: "Volkswagen",
    model: "Jetta",
    modelToken: "Jetta",
    pattern: /\bjetta\b/i,
    chassisRules: [
      { label: "Jetta MK6 (2011-2018)", token: "Jetta MK6", pattern: /mk6|2011|2012|2013|2014|2015/i },
      { label: "Jetta MK5 (2005-2010)", token: "Jetta MK5", pattern: /mk5|2005|2006|2007|2008|2009/i },
    ],
  },
  { brand: "Volkswagen", model: "Tiguan", modelToken: "Tiguan", pattern: /\btiguan\b/i },
  { brand: "Volkswagen", model: "Caddy", modelToken: "Caddy", pattern: /\bcaddy\b/i },
  { brand: "Volkswagen", model: "Transporter", modelToken: "Transporter", pattern: /\btransporter\b|\bcaravelle\b/i },
  { brand: "Volkswagen", model: "Arteon", modelToken: "Arteon", pattern: /\barteon\b/i },

  // OPEL
  {
    brand: "Opel",
    model: "Astra",
    modelToken: "Astra",
    pattern: /\bastra\b/i,
    chassisRules: [
      { label: "Astra L (2022-2026)", token: "Astra L", pattern: /astra\s*l\b/i },
      { label: "Astra K (2015-2021)", token: "Astra K", pattern: /astra\s*k\b/i },
      { label: "Astra J Makyajlı (2012-2015)", token: "Astra J Makyajlı", pattern: /astra\s*j\b.*makyajl[ıi]/i },
      { label: "Astra J Makyajsız (2009-2012)", token: "Astra J Makyajsız", pattern: /astra\s*j\b.*makyajs[ıi]z/i },
      { label: "Astra J (2009-2015)", token: "Astra J", pattern: /astra\s*j\b/i },
      { label: "Astra H (2004-2009)", token: "Astra H", pattern: /astra\s*h\b/i },
      { label: "Astra G (1998-2004)", token: "Astra G", pattern: /astra\s*g\b/i },
    ],
  },
  {
    brand: "Opel",
    model: "Corsa",
    modelToken: "Corsa",
    pattern: /\bcorsa\b/i,
    chassisRules: [
      { label: "Corsa F (2019-2024)", token: "Corsa F", pattern: /corsa\s*f\b/i },
      { label: "Corsa E (2014-2019)", token: "Corsa E", pattern: /corsa\s*e\b/i },
      { label: "Corsa D (2006-2014)", token: "Corsa D", pattern: /corsa\s*d\b/i },
      { label: "Corsa C (2000-2006)", token: "Corsa C", pattern: /corsa\s*c\b/i },
    ],
  },
  { brand: "Opel", model: "Insignia", modelToken: "Insignia", pattern: /\binsignia\b/i },
  { brand: "Opel", model: "Vectra", modelToken: "Vectra", pattern: /\bvectra\b/i },
  { brand: "Opel", model: "Mokka", modelToken: "Mokka", pattern: /\bmokka\b/i },

  // BMW
  {
    brand: "BMW",
    model: "3 Serisi",
    modelToken: "F30",
    pattern: /\b(g20|f30|e90|e92|e46|e36|3\s*serisi|m3)\b/i,
    chassisRules: [
      { label: "G20 Sedan (2019-2024)", token: "G20", pattern: /\bg20\b/i },
      { label: "F30 Sedan (2012-2018)", token: "F30", pattern: /\bf30\b/i },
      { label: "E90 / E92 (2005-2012)", token: "E90", pattern: /\be90\b|\be92\b/i },
      { label: "E46 Kasa (1998-2005)", token: "E46", pattern: /\be46\b/i },
      { label: "E36 Kasa (1991-1998)", token: "E36", pattern: /\be36\b/i },
    ],
  },
  {
    brand: "BMW",
    model: "5 Serisi",
    modelToken: "F10",
    pattern: /\b(g30|f10|e60|e39|5\s*serisi|m5)\b/i,
    chassisRules: [
      { label: "G30 Sedan (2017-2023)", token: "G30", pattern: /\bg30\b/i },
      { label: "F10 Sedan (2010-2017)", token: "F10", pattern: /\bf10\b/i },
      { label: "E60 Sedan (2003-2010)", token: "E60", pattern: /\be60\b/i },
      { label: "E39 Sedan (1996-2003)", token: "E39", pattern: /\be39\b/i },
    ],
  },
  {
    brand: "BMW",
    model: "1 Serisi",
    modelToken: "F20",
    pattern: /\b(f20|f40|1\s*serisi)\b/i,
    chassisRules: [
      { label: "F40 (2019-2024)", token: "F40", pattern: /\bf40\b/i },
      { label: "F20 (2011-2019)", token: "F20", pattern: /\bf20\b/i },
    ],
  },
  {
    brand: "BMW",
    model: "4 Serisi",
    modelToken: "F32",
    pattern: /\b(f32|f36|g22|g26|4\s*serisi|m4)\b/i,
  },

  // HONDA
  {
    brand: "Honda",
    model: "Civic",
    modelToken: "Civic",
    pattern: /\b(civic|fe1|fc5|fb7|fd6|ies|vtec)\b/i,
    chassisRules: [
      { label: "Civic FE1 (2021-2025)", token: "FE1", pattern: /\bfe1\b/i },
      { label: "Civic FC5 (2016-2021)", token: "FC5", pattern: /\bfc5\b/i },
      { label: "Civic FB7 (2012-2016)", token: "FB7", pattern: /\bfb7\b/i },
      { label: "Civic FD6 (2006-2011)", token: "FD6", pattern: /\bfd6\b/i },
      { label: "Civic IES / VTEC2 (1998-2006)", token: "IES", pattern: /\bies\b|\bvtec\b/i },
    ],
  },
  { brand: "Honda", model: "Accord", modelToken: "Accord", pattern: /\baccord\b/i },

  // MERCEDES-BENZ
  {
    brand: "Mercedes-Benz",
    model: "C Serisi",
    modelToken: "W205",
    pattern: /\b(w206|w205|w204|c180|c200|c\s*serisi)\b/i,
    chassisRules: [
      { label: "W206 (2021-2025)", token: "W206", pattern: /\bw206\b/i },
      { label: "W205 (2014-2021)", token: "W205", pattern: /\bw205\b/i },
      { label: "W204 (2007-2014)", token: "W204", pattern: /\bw204\b/i },
    ],
  },
  {
    brand: "Mercedes-Benz",
    model: "A Serisi",
    modelToken: "W176",
    pattern: /\b(w177|w176|a180|a200|a\s*serisi)\b/i,
    chassisRules: [
      { label: "W177 (2018-2024)", token: "W177", pattern: /\bw177\b/i },
      { label: "W176 (2012-2018)", token: "W176", pattern: /\bw176\b/i },
    ],
  },
  {
    brand: "Mercedes-Benz",
    model: "E Serisi",
    modelToken: "W213",
    pattern: /\b(w213|w212|w211|e180|e200|e250|e\s*serisi)\b/i,
    chassisRules: [
      { label: "W213 (2016-2023)", token: "W213", pattern: /\bw213\b/i },
      { label: "W212 (2009-2016)", token: "W212", pattern: /\bw212\b/i },
    ],
  },
  { brand: "Mercedes-Benz", model: "CLA Serisi", modelToken: "CLA", pattern: /\b(cla|c117|c118)\b/i },
  { brand: "Mercedes-Benz", model: "Vito", modelToken: "Vito", pattern: /\b(vito|w447)\b/i },

  // RENAULT
  {
    brand: "Renault",
    model: "Megane",
    modelToken: "Megane",
    pattern: /\bmegane\b/i,
    chassisRules: [
      { label: "Megane 4 (2016-2024)", token: "Megane 4", pattern: /megane\s*4\b/i },
      { label: "Megane 3 (2009-2016)", token: "Megane 3", pattern: /megane\s*3\b/i },
      { label: "Megane 2 (2002-2009)", token: "Megane 2", pattern: /megane\s*2\b/i },
    ],
  },
  {
    brand: "Renault",
    model: "Clio",
    modelToken: "Clio",
    pattern: /\bclio\b/i,
    chassisRules: [
      { label: "Clio 5 (2019-2025)", token: "Clio 5", pattern: /clio\s*5\b/i },
      { label: "Clio 4 (2012-2019)", token: "Clio 4", pattern: /clio\s*4\b/i },
      { label: "Clio 3 (2005-2012)", token: "Clio 3", pattern: /clio\s*3\b/i },
    ],
  },
  { brand: "Renault", model: "Fluence", modelToken: "Fluence", pattern: /\bfluence\b/i },
  { brand: "Renault", model: "Symbol / Taliant", modelToken: "Symbol", pattern: /\b(symbol|taliant)\b/i },
  { brand: "Renault", model: "Austral / Kadjar", modelToken: "Austral", pattern: /\b(austral|kadjar|captur)\b/i },

  // FORD
  {
    brand: "Ford",
    model: "Focus",
    modelToken: "Focus",
    pattern: /\bfocus\b/i,
    chassisRules: [
      { label: "Focus 4 MK4 (2018-2024)", token: "Focus 4", pattern: /focus\s*4\b|mk4/i },
      { label: "Focus 3.5 Makyajlı (2014-2018)", token: "Focus 3.5", pattern: /3[.,]5\b/i },
      { label: "Focus 3 MK3 (2011-2014)", token: "Focus 3", pattern: /focus\s*3\b|mk3/i },
      { label: "Focus 2 / 2.5 (2005-2011)", token: "Focus 2", pattern: /focus\s*2/i },
    ],
  },
  { brand: "Ford", model: "Fiesta", modelToken: "Fiesta", pattern: /\bfiesta\b/i },
  { brand: "Ford", model: "Courier / Connect", modelToken: "Courier", pattern: /\b(courier|connect|custom|transit)\b/i },
  { brand: "Ford", model: "Mondeo / Kuga", modelToken: "Mondeo", pattern: /\b(mondeo|kuga|puma)\b/i },

  // SEAT
  {
    brand: "Seat",
    model: "Leon",
    modelToken: "Leon",
    pattern: /\bleon\b/i,
    chassisRules: [
      { label: "Leon MK4 (2020-2025)", token: "Leon MK4", pattern: /mk4|2020|2021|2022/i },
      { label: "Leon MK3 / 5F FR (2012-2020)", token: "Leon MK3", pattern: /mk3|5f|2013|2014|2015|2016|2017/i },
      { label: "Leon MK2 (2005-2012)", token: "Leon MK2", pattern: /mk2|1p|2006|2007|2008|2009/i },
    ],
  },
  { brand: "Seat", model: "Ibiza", modelToken: "Ibiza", pattern: /\bibiza\b/i },
  { brand: "Seat", model: "Ateca / Arona", modelToken: "Ateca", pattern: /\b(ateca|arona)\b/i },

  // AUDI
  {
    brand: "Audi",
    model: "A3",
    modelToken: "A3",
    pattern: /\ba3\b|\bs3\b|\brs3\b/i,
    chassisRules: [
      { label: "A3 8Y (2020-2025)", token: "A3 8Y", pattern: /\b8y\b|2020|2021|2022/i },
      { label: "A3 8V (2012-2020)", token: "A3 8V", pattern: /\b8v\b|2013|2014|2015|2016|2017/i },
      { label: "A3 8P (2004-2012)", token: "A3 8P", pattern: /\b8p\b|2005|2006|2007|2008|2009/i },
    ],
  },
  { brand: "Audi", model: "A4", modelToken: "A4", pattern: /\ba4\b|\bs4\b|\brs4\b/i },
  { brand: "Audi", model: "A5 / A6", modelToken: "A5", pattern: /\b(a5|a6|rs5|rs6)\b/i },

  // FIAT
  {
    brand: "Fiat",
    model: "Egea",
    modelToken: "Egea",
    pattern: /\begea\b/i,
    chassisRules: [
      { label: "Egea Cross (2021-2025)", token: "Egea Cross", pattern: /cross/i },
      { label: "Egea Sedan / HB (2015-2025)", token: "Egea", pattern: /sedan|hb|hatchback|2015|2016|2017|2018|2019|2020/i },
    ],
  },
  { brand: "Fiat", model: "Linea", modelToken: "Linea", pattern: /\blinea\b/i },
  { brand: "Fiat", model: "Punto / Bravo", modelToken: "Punto", pattern: /\b(punto|bravo)\b/i },
  { brand: "Fiat", model: "Doblo / Fiorino", modelToken: "Fiorino", pattern: /\b(doblo|fiorino)\b/i },

  // HYUNDAI
  { brand: "Hyundai", model: "i20", modelToken: "i20", pattern: /\bi20\b/i },
  { brand: "Hyundai", model: "i30", modelToken: "i30", pattern: /\bi30\b/i },
  {
    brand: "Hyundai",
    model: "Accent",
    modelToken: "Accent",
    pattern: /\b(accent|era|blue|admire)\b/i,
    chassisRules: [
      { label: "Accent Blue (2011-2018)", token: "Accent Blue", pattern: /\bblue\b/i },
      { label: "Accent Era (2006-2012)", token: "Accent Era", pattern: /\bera\b/i },
      { label: "Accent Admire (2000-2006)", token: "Admire", pattern: /\badmire\b/i },
    ],
  },
  { brand: "Hyundai", model: "Elantra / Tucson", modelToken: "Elantra", pattern: /\b(elantra|tucson|bayon|ix35)\b/i },

  // PEUGEOT
  { brand: "Peugeot", model: "206 / 207 / 208", modelToken: "208", pattern: /\b(206|207|208)\b/i },
  { brand: "Peugeot", model: "301 / 308", modelToken: "301", pattern: /\b(301|307|308)\b/i },
  { brand: "Peugeot", model: "408 / 508", modelToken: "508", pattern: /\b(408|508)\b/i },
  { brand: "Peugeot", model: "2008 / 3008 / Rifter", modelToken: "3008", pattern: /\b(2008|3008|5008|rifter|partner)\b/i },

  // TOYOTA
  { brand: "Toyota", model: "Corolla", modelToken: "Corolla", pattern: /\bcorolla\b/i },
  { brand: "Toyota", model: "Auris / Yaris / C-HR", modelToken: "Auris", pattern: /\b(auris|yaris|c-hr|chr|hilux|rav4)\b/i },

  // SKODA
  { brand: "Skoda", model: "Octavia", modelToken: "Octavia", pattern: /\boctavia\b/i },
  { brand: "Skoda", model: "Superb / Scala", modelToken: "Superb", pattern: /\b(superb|scala|fabia|kamiq|kodiaq)\b/i },

  // CITROEN, KIA, DACIA, NISSAN, CHEVROLET, OTHERS
  { brand: "Citroen", model: "C-Elysee / C4 / C3", modelToken: "C-Elysee", pattern: /\b(c-elysee|c\s*elysee|c3|c4|c5|berlingo)\b/i },
  { brand: "Kia", model: "Ceed / Cerato / Sportage", modelToken: "Cerato", pattern: /\b(ceed|cerato|sportage|rio|picanto)\b/i },
  { brand: "Dacia", model: "Duster / Sandero", modelToken: "Duster", pattern: /\b(duster|sandero|stepway|lodgy|dokker|logan)\b/i },
  { brand: "Nissan", model: "Qashqai / Juke", modelToken: "Qashqai", pattern: /\b(qashqai|juke|micra|navara|x-trail)\b/i },
  { brand: "Chevrolet", model: "Cruze / Aveo", modelToken: "Cruze", pattern: /\b(cruze|aveo|captiva)\b/i },
  { brand: "Cupra", model: "Formentor / Leon", modelToken: "Formentor", pattern: /\b(formentor|cupra)\b/i },
  { brand: "Mitsubishi", model: "Lancer / L200", modelToken: "Lancer", pattern: /\b(lancer|l200|asx)\b/i },
  { brand: "Chery", model: "Omoda 5 / Tiggo", modelToken: "Omoda", pattern: /\b(omoda|tiggo)\b/i },
  { brand: "Tesla", model: "Model Y / Model 3", modelToken: "Model Y", pattern: /\b(model\s*y|model\s*3)\b/i },
  { brand: "Togg", model: "T10X", modelToken: "T10X", pattern: /\b(t10x|togg)\b/i },
]

function extractDynamicYearRangeLabel(title: string): { label: string; token: string } | null {
  const rangeMatch = title.match(/\b(199\d|20[0-2]\d)\s*[-–/]\s*(199\d|20[0-2]\d)\b/)
  if (rangeMatch) {
    const y1 = rangeMatch[1]
    const y2 = rangeMatch[2]
    const suffix = /makyajl[ıi]/i.test(title)
      ? " Makyajlı"
      : /makyajs[ıi]z/i.test(title)
      ? " Makyajsız"
      : ""
    return {
      label: `${y1}-${y2}${suffix}`,
      token: `${y1}`,
    }
  }
  const plusMatch = title.match(/\b(20[0-2]\d)\s*\+/)
  if (plusMatch) {
    return {
      label: `${plusMatch[1]}+ Kasa`,
      token: plusMatch[1],
    }
  }
  return null
}

function extractDynamicModelFallback(title: string, brand: string): { name: string; token: string } {
  const brandWords = normalizeTrSearch(brand).split(/\s+/).filter(Boolean)
  const stopWords = new Set([
    ...brandWords,
    "uyumlu",
    "body",
    "kit",
    "bodykit",
    "on",
    "arka",
    "yan",
    "ek",
    "eki",
    "lip",
    "difuzor",
    "marspiyel",
    "spoiler",
    "spoyler",
    "tampon",
    "plastik",
    "piano",
    "black",
    "parlak",
    "siyah",
    "boyali",
    "boyasiz",
    "seti",
    "takimi",
    "bagaj",
    "havuzu",
    "panjur",
    "ayna",
    "kapagi",
  ])

  const rawTokens = (title || "").split(/[\s\-()/]+/).filter(Boolean)
  for (const raw of rawTokens) {
    const norm = normalizeTrSearch(raw)
    if (!norm || norm.length < 2) continue
    if (/^(199\d|20[0-2]\d)$/.test(norm)) continue
    if (stopWords.has(norm)) continue
    const cleanDisplay = raw.length <= 3 ? raw.toUpperCase() : raw[0].toUpperCase() + raw.slice(1).toLowerCase()
    return { name: cleanDisplay, token: raw }
  }

  return { name: "Tüm Modeller", token: "" }
}

export function buildVehicleFinderTree(products: HttpTypes.StoreProduct[]): VehicleFinderTree {
  const brandAccum = new Map<
    string,
    {
      name: string
      slug: string
      count: number
      models: Map<
        string,
        {
          name: string
          queryToken: string
          count: number
          chassis: Map<string, { label: string; queryToken: string; count: number }>
        }
      >
    }
  >()

  let matchedPartsCount = 0

  for (const product of products || []) {
    const title = product?.title || ""
    const brand = extractProductVehicleBrand(product)
    if (!brand || brand === "Universal") continue

    matchedPartsCount += 1
    const bSlug = slugifyBrand(brand)
    if (!brandAccum.has(bSlug)) {
      brandAccum.set(bSlug, {
        name: brand,
        slug: bSlug,
        count: 0,
        models: new Map(),
      })
    }
    const brandEntry = brandAccum.get(bSlug)!
    brandEntry.count += 1

    // Find matching model rule for this brand
    const matchingRule = MODEL_EXTRACTION_RULES.find(
      (r) => r.brand === brand && r.pattern.test(title)
    )

    let modelName = ""
    let modelToken = ""
    let chassisLabel = ""
    let chassisToken = ""

    if (matchingRule) {
      modelName = matchingRule.model
      modelToken = matchingRule.modelToken
      if (matchingRule.chassisRules) {
        const cHit = matchingRule.chassisRules.find((cr) => cr.pattern.test(title))
        if (cHit) {
          chassisLabel = cHit.label
          chassisToken = cHit.token
        }
      }
      if (!chassisLabel) {
        const dynYear = extractDynamicYearRangeLabel(title)
        if (dynYear) {
          chassisLabel = `${modelName} (${dynYear.label})`
          chassisToken = `${modelToken} ${dynYear.token}`.trim()
        }
      }
    } else {
      const fb = extractDynamicModelFallback(title, brand)
      modelName = fb.name
      modelToken = fb.token
      const dynYear = extractDynamicYearRangeLabel(title)
      if (dynYear && modelToken) {
        chassisLabel = `${modelName} (${dynYear.label})`
        chassisToken = `${modelToken} ${dynYear.token}`.trim()
      }
    }

    const mKey = slugifyBrand(modelName || "genel")
    if (!brandEntry.models.has(mKey)) {
      brandEntry.models.set(mKey, {
        name: modelName,
        queryToken: modelToken,
        count: 0,
        chassis: new Map(),
      })
    }
    const modelEntry = brandEntry.models.get(mKey)!
    modelEntry.count += 1

    if (chassisLabel) {
      const cKey = slugifyBrand(chassisLabel)
      if (!modelEntry.chassis.has(cKey)) {
        modelEntry.chassis.set(cKey, {
          label: chassisLabel,
          queryToken: chassisToken,
          count: 0,
        })
      }
      modelEntry.chassis.get(cKey)!.count += 1
    }
  }

  let totalModels = 0
  const brands: VehicleBrandOption[] = Array.from(brandAccum.values())
    .sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count
      return a.name.localeCompare(b.name, "tr-TR")
    })
    .map((b) => {
      const models: VehicleModelOption[] = Array.from(b.models.entries())
        .sort(([, ma], [, mb]) => {
          if (mb.count !== ma.count) return mb.count - ma.count
          return ma.name.localeCompare(mb.name, "tr-TR")
        })
        .map(([mId, m]) => {
          const chassisList: VehicleChassisOption[] = Array.from(m.chassis.entries())
            .sort(([, ca], [, cb]) => cb.count - ca.count)
            .map(([cId, c]) => ({
              id: cId,
              label: c.label,
              queryToken: c.queryToken,
              count: c.count,
            }))

          return {
            id: mId,
            name: m.name,
            queryToken: m.queryToken,
            count: m.count,
            chassisList,
          }
        })

      totalModels += models.length
      return {
        id: b.slug,
        name: b.name,
        slug: b.slug,
        count: b.count,
        models,
      }
    })

  return {
    brands,
    totalBrands: brands.length,
    totalModels,
    totalParts: products.length || matchedPartsCount,
  }
}

export type BrandCategoryTabItem = {
  handle: string
  name: string
  count: number
}

const PART_CATEGORY_RULES: Array<{ handle: string; name: string; test: (t: string, h: string) => boolean }> = [
  {
    handle: "body-kit",
    name: "Body Kit",
    test: (t, h) =>
      t.includes("body kit") ||
      t.includes("bodykit") ||
      t.includes("boykit") ||
      h.includes("body-kit") ||
      h.includes("bodykit"),
  },
  {
    handle: "on-ek-lip",
    name: "Ön Ek & Lip",
    test: (t, h) =>
      t.includes("on ek") ||
      t.includes("on lip") ||
      t.includes("on tampon ek") ||
      t.includes("splitter") ||
      h.includes("on-ek") ||
      h.includes("on-lip"),
  },
  {
    handle: "difuzor",
    name: "Difüzör & Arka Ek",
    test: (t, h) =>
      t.includes("difuzor") ||
      t.includes("arka ek") ||
      t.includes("arka tampon ek") ||
      h.includes("difuzor") ||
      h.includes("arka-ek"),
  },
  {
    handle: "marspiyel",
    name: "Marşpiyel",
    test: (t, h) =>
      t.includes("marspiyel") ||
      t.includes("marsiyel") ||
      t.includes("marsbiyel") ||
      h.includes("marspiyel"),
  },
  {
    handle: "spoiler",
    name: "Spoiler",
    test: (t, h) => t.includes("spoiler") || t.includes("spoyler") || h.includes("spoiler"),
  },
  {
    handle: "tampon",
    name: "Tampon",
    test: (t, h) =>
      (t.includes("tampon") || h.includes("tampon")) &&
      !t.includes("on ek") &&
      !t.includes("arka ek") &&
      !t.includes("difuzor"),
  },
  {
    handle: "panjur",
    name: "Ön Panjur",
    test: (t, h) => t.includes("panjur") || t.includes("bobrek") || h.includes("panjur"),
  },
  {
    handle: "egzoz-uclari",
    name: "Egzoz Uçları",
    test: (t, h) => t.includes("egzoz") || h.includes("egzoz"),
  },
  {
    handle: "bagaj-havuzu",
    name: "Bagaj Havuzu",
    test: (t, h) => t.includes("bagaj havuzu") || h.includes("bagaj-havuzu"),
  },
  {
    handle: "aydinlatma",
    name: "Aydınlatma",
    test: (t, h) =>
      t.includes("stop") || t.includes("far") || t.includes("sis cerceve") || t.includes("led"),
  },
  {
    handle: "cam-vizor-flap",
    name: "Vizör & Flap",
    test: (t, h) =>
      t.includes("vizor") ||
      t.includes("ruzgarlik") ||
      t.includes("flap") ||
      t.includes("panjur cam") ||
      t.includes("kelebek") ||
      t.includes("moonvisor") ||
      t.includes("dodik"),
  },
  {
    handle: "aksesuar",
    name: "Aksesuar",
    test: (t) => t.includes("ayna") || t.includes("yarasa") || t.includes("aksesuar"),
  },
]

export function detectProductPartCategoryHandles(product: HttpTypes.StoreProduct): string[] {
  const t = normalizeTrSearch(product?.title || "")
  const h = normalizeTrSearch(product?.handle || "")
  const matched: string[] = []

  for (const rule of PART_CATEGORY_RULES) {
    if (rule.test(t, h)) {
      matched.push(rule.handle)
    }
  }

  if (matched.length === 0) {
    matched.push("aksesuar")
  }

  return matched
}

export function buildBrandCategoryTabs(products: HttpTypes.StoreProduct[]): BrandCategoryTabItem[] {
  const counts = new Map<string, number>()
  for (const p of products) {
    const handles = detectProductPartCategoryHandles(p)
    for (const h of handles) {
      counts.set(h, (counts.get(h) || 0) + 1)
    }
  }

  const dynamicTabs: BrandCategoryTabItem[] = PART_CATEGORY_RULES.filter(
    (r) => (counts.get(r.handle) || 0) > 0
  ).map((r) => ({
    handle: r.handle,
    name: r.name,
    count: counts.get(r.handle) || 0,
  }))

  return [
    {
      handle: "tumu",
      name: "Tüm Ürünler",
      count: products.length,
    },
    ...dynamicTabs,
  ]
}
