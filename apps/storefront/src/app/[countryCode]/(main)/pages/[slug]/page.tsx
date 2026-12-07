import { notFound } from "next/navigation"
import { Metadata } from "next"
import { DEFAULT_LEGAL_PAGES, PageData } from "@lib/data/legal-pages"

export const dynamic = "force-dynamic"
export const revalidate = 60

const BACKEND_URL =
  process.env.MEDUSA_BACKEND_URL ||
  process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL ||
  "https://api.bodykitmerkezi.com"
const PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY

async function getPagesData(): Promise<Record<string, PageData>> {
  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    }
    if (PUBLISHABLE_KEY) {
      headers["x-publishable-api-key"] = PUBLISHABLE_KEY
    }

    const res = await fetch(`${BACKEND_URL}/store/pages`, {
      next: { revalidate: 60 },
      headers,
    })

    if (res.ok) {
      const data = await res.json()
      if (data?.pages && Object.keys(data.pages).length > 0) {
        const merged: Record<string, PageData> = { ...DEFAULT_LEGAL_PAGES }
        for (const [k, val] of Object.entries(data.pages as Record<string, PageData>)) {
          if (val && val.content) {
            merged[k] = {
              ...DEFAULT_LEGAL_PAGES[k],
              ...val,
            }
          }
        }
        return merged
      }
    }
  } catch (error) {
    // Fallback gracefully to DEFAULT_LEGAL_PAGES
  }
  return DEFAULT_LEGAL_PAGES
}

const LEGAL_SLUG_ALIASES: Record<string, string> = {
  "gizlilik-politikasi": "gizlilik-sozlesmesi",
  "kvkk-aydinlatma-metni": "kvkk",
  "mesafeli-satis-sozlesmesi": "mesafeli-satis",
  "iptal-ve-iade-kosullari": "iade-ve-degisim",
  "teslimat-ve-kargo": "teslimat-kargo",
  "kullanim-kosullari": "kullanici-sozlesmesi",
}

function resolveLegalSlug(slug: string): string {
  return LEGAL_SLUG_ALIASES[slug] || slug
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; countryCode: string }> | { slug: string; countryCode: string }
}): Promise<Metadata> {
  const resolved = await Promise.resolve(params)
  const { slug, countryCode } = resolved
  const canonicalSlug = resolveLegalSlug(slug)
  const pagesContent = await getPagesData()
  const pageData = pagesContent[canonicalSlug] || DEFAULT_LEGAL_PAGES[canonicalSlug]

  if (!pageData) {
    return { title: "Kurumsal Bilgi Sayfası | BodyKit Merkezi" }
  }

  return {
    title: `${pageData.title} | BodyKit Merkezi`,
    description: `${pageData.title} - BodyKit Merkezi resmi kurumsal bilgi, sözleşme ve müşteri hakları sayfası. Güvenli alışveriş ve şeffaf hizmet ilkeleri.`,
    alternates: {
      canonical: `https://bodykitmerkezi.com/${countryCode || "tr"}/pages/${slug}`,
    },
  }
}

export default async function StaticPage({
  params,
}: {
  params: Promise<{ slug: string; countryCode: string }> | { slug: string; countryCode: string }
}) {
  const resolved = await Promise.resolve(params)
  const { slug } = resolved
  const canonicalSlug = resolveLegalSlug(slug)

  const pagesContent = await getPagesData()
  const pageData = pagesContent[canonicalSlug] || DEFAULT_LEGAL_PAGES[canonicalSlug]

  if (!pageData) {
    notFound()
  }

  return (
    <div className="content-container py-12 flex flex-col gap-8 min-h-[60vh] max-w-4xl mx-auto">
      <div className="border-b border-gray-200 pb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight">
          {pageData.title}
        </h1>
        {pageData.subtitle && (
          <p className="text-sm md:text-base text-gray-500 mt-2">
            {pageData.subtitle}
          </p>
        )}
        <div className="flex items-center gap-4 mt-3 text-xs text-gray-400">
          <span>BodyKit Merkezi Kurumsal</span>
          <span>•</span>
          <span>Son Güncelleme: {pageData.updatedAt || "29.11.2026"}</span>
        </div>
      </div>

      <div className="prose prose-zinc max-w-none text-gray-700 whitespace-pre-line leading-relaxed text-sm md:text-base">
        {pageData.content}
      </div>

      <div className="mt-8 pt-6 border-t border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs text-gray-500 bg-gray-50 p-4 rounded-lg">
        <div>
          <span className="font-semibold text-gray-700">Resmi İletişim: </span>
          <span>info@bodykitmerkezi.com | 0532 337 00 81</span>
        </div>
        <div>
          <span>ÖZSE MODA TEKSTİL KAFE GIDA İNŞAAT SANAYİ TİCARET LİMİTED ŞİRKETİ</span>
        </div>
      </div>
    </div>
  )
}
