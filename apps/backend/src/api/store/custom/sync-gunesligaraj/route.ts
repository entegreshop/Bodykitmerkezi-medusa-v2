import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  return res.status(403).json({
    status: "error",
    message: "Forbidden: use authenticated /admin/sync-gunesligaraj endpoint.",
  })
}

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  return res.status(403).json({
    status: "error",
    message: "Forbidden: use authenticated /admin/sync-gunesligaraj endpoint.",
  })
}
