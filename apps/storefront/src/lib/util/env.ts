export const getBaseURL = () => {
  const raw = (process.env.NEXT_PUBLIC_BASE_URL || "").trim()
  if (
    !raw ||
    (process.env.NODE_ENV === "production" &&
      /localhost|127\.0\.0\.1|0\.0\.0\.0/i.test(raw))
  ) {
    return "https://bodykitmerkezi.com"
  }
  return raw.replace(/\/+$/, "")
}
