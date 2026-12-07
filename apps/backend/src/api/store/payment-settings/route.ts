import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { readConfig } from "../../admin/payment-settings/route"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const raw = readConfig()
  const rawInstructions = String(raw.bank_transfer?.instructions || "")
  const safeBankInstructions = rawInstructions.includes("NUH ŞAHİN")
    ? "Havale / EFT ile ödeme seçeneğinde resmi şirket hesap bilgilerimiz (ÖZSE MODA TEKSTİL KAFE GIDA İNŞAAT SANAYİ TİCARET LİMİTED ŞİRKETİ) sipariş onay adımında tarafınıza iletilir."
    : rawInstructions

  // Never expose secret gateway credentials (merchant_key / merchant_salt) on public /store routes
  const safeConfig = {
    free_shipping_threshold: raw.free_shipping_threshold,
    paytr: {
      active: Boolean(raw.paytr?.active),
      min_total: raw.paytr?.min_total ?? 0,
      max_total: raw.paytr?.max_total ?? 100000,
      installments: Array.isArray(raw.paytr?.installments) ? raw.paytr.installments : [],
    },
    bank_transfer: {
      ...raw.bank_transfer,
      instructions: safeBankInstructions,
    },
    cash_on_delivery: raw.cash_on_delivery,
    card_on_delivery: raw.card_on_delivery,
  }

  res.json({ config: safeConfig })
}
