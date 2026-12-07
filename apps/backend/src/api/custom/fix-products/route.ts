import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  return res.status(403).json({
    success: false,
    error: "Forbidden: bulk product mutation requires authenticated /admin access.",
  })
}
