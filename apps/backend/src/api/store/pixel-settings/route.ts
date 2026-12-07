import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { readPixelConfigWithFallback, recordGaRealtimeHit } from "../../admin/pixel-settings/route"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const raw = await readPixelConfigWithFallback(req.scope)

  // Redact server-side API access tokens & service account private keys from public storefront responses
  const safeConfig = {
    ...raw,
    meta_pixel: raw?.meta_pixel
      ? {
          active: raw.meta_pixel.active,
          pixel_id: raw.meta_pixel.pixel_id,
          advanced_matching: raw.meta_pixel.advanced_matching,
        }
      : undefined,
    tiktok_pixel: raw?.tiktok_pixel
      ? {
          active: raw.tiktok_pixel.active,
          pixel_id: raw.tiktok_pixel.pixel_id,
        }
      : undefined,
    google_analytics: raw?.google_analytics
      ? {
          active: raw.google_analytics.active,
          measurement_id: raw.google_analytics.measurement_id,
          enhanced_ecommerce: raw.google_analytics.enhanced_ecommerce,
        }
      : undefined,
  }

  res.json({ config: safeConfig })
}

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  try {
    const body = (req.body || {}) as {
      client_id?: string
      device?: string
      path?: string
    }
    recordGaRealtimeHit(body)
    res.json({ ok: true })
  } catch {
    res.status(200).json({ ok: false })
  }
}
