import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  return res.status(410).json({
    success: false,
    error: "This debug endpoint is permanently disabled for security.",
  })
}
