import { sdk } from "@lib/config"
import { HttpTypes } from "@medusajs/types"

export const dynamic = "force-dynamic"

let cachedSitemap: { xml: string; expiresAt: number } | null = null

function escapeXml(unsafe: string): string {
  return (unsafe || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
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

export async function GET() {
  if (cachedSitemap && Date.now() < cachedSitemap.expiresAt) {
    return new Response(cachedSitemap.xml, {
      status: 200,
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "public, max-age=600, s-maxage=3600, stale-while-revalidate=86400",
      },
    })
  }

  const baseUrl = "https://bodykitmerkezi.com"
  const nowIso = new Date().toISOString().split("T")[0]

  const staticPages = [
    { loc: `${baseUrl}/tr`, priority: "1.0", changefreq: "daily", lastmod: nowIso },
    { loc: `${baseUrl}/tr/store`, priority: "0.9", changefreq: "daily", lastmod: nowIso },
    { loc: `${baseUrl}/tr/pages/hakkimizda`, priority: "0.6", changefreq: "monthly", lastmod: nowIso },
    { loc: `${baseUrl}/tr/pages/iletisim`, priority: "0.7", changefreq: "monthly", lastmod: nowIso },
    { loc: `${baseUrl}/tr/pages/teslimat-kargo`, priority: "0.6", changefreq: "monthly", lastmod: nowIso },
    { loc: `${baseUrl}/tr/pages/iade-ve-degisim`, priority: "0.6", changefreq: "monthly", lastmod: nowIso },
    { loc: `${baseUrl}/tr/pages/mesafeli-satis`, priority: "0.5", changefreq: "monthly", lastmod: nowIso },
    { loc: `${baseUrl}/tr/pages/on-bilgilendirme-formu`, priority: "0.5", changefreq: "monthly", lastmod: nowIso },
    { loc: `${baseUrl}/tr/pages/kvkk`, priority: "0.5", changefreq: "monthly", lastmod: nowIso },
    { loc: `${baseUrl}/tr/pages/gizlilik-sozlesmesi`, priority: "0.5", changefreq: "monthly", lastmod: nowIso },
    { loc: `${baseUrl}/tr/pages/kullanici-sozlesmesi`, priority: "0.5", changefreq: "monthly", lastmod: nowIso },
  ]

  let products: Array<{
    id: string
    handle: string
    title?: string
    thumbnail?: string
    updated_at?: string
  }> = []

  try {
    const batchSize = 250
    const firstBatch = await sdk.client.fetch<{ products: HttpTypes.StoreProduct[]; count: number }>(
      "/store/products",
      {
        method: "GET",
        query: {
          limit: batchSize,
          offset: 0,
          fields: "id,handle,title,thumbnail,updated_at",
        },
      }
    )

    products = [...((firstBatch?.products as any) || [])]
    const totalCount = Math.min(firstBatch?.count || products.length, 3000)

    if (totalCount > batchSize) {
      const offsets: number[] = []
      for (let off = batchSize; off < totalCount; off += batchSize) {
        offsets.push(off)
      }
      const batches = await Promise.all(
        offsets.map((offset) =>
          sdk.client
            .fetch<{ products: HttpTypes.StoreProduct[] }>("/store/products", {
              method: "GET",
              query: {
                limit: batchSize,
                offset,
                fields: "id,handle,title,thumbnail,updated_at",
              },
            })
            .then((r) => (r?.products as any) || [])
            .catch(() => [])
        )
      )
      for (const b of batches) {
        products.push(...b)
      }
    }
  } catch (err) {
    console.error("Failed to fetch products for sitemap:", err)
  }

  const xmlUrls: string[] = []

  for (const page of staticPages) {
    xmlUrls.push(`  <url>
    <loc>${escapeXml(page.loc)}</loc>
    <lastmod>${page.lastmod}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`)
  }

  for (const prod of products) {
    if (!prod.handle) continue
    const prodUrl = `${baseUrl}/tr/products/${prod.handle}`
    const lastmod = prod.updated_at
      ? new Date(prod.updated_at).toISOString().split("T")[0]
      : nowIso

    const cleanImg = normalizeCleanImageUrl(prod.thumbnail)
    let imageXml = ""
    if (cleanImg) {
      imageXml = `
    <image:image>
      <image:loc>${escapeXml(cleanImg)}</image:loc>
      <image:title>${escapeXml(prod.title || "BodyKit Parçası")}</image:title>
    </image:image>`
    }

    xmlUrls.push(`  <url>
    <loc>${escapeXml(prodUrl)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>${imageXml}
  </url>`)
  }

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${xmlUrls.join("\n")}
</urlset>`

  if (products.length > 0) {
    cachedSitemap = {
      xml: sitemapXml,
      expiresAt: Date.now() + 10 * 60 * 1000,
    }
  }

  return new Response(sitemapXml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=600, s-maxage=3600, stale-while-revalidate=86400",
    },
  })
}
