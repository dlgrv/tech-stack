// USD snapshot, not private valuations or acquisition prices. Google represents Alphabet (GOOG).
// Refresh from https://companiesmarketcap.com/?download=csv using the symbols below.
export const marketCapDate = '2026-12-31'
const usd = new Map<string, number>([
  ['google', 3_413_797_765_120], // GOOG
  ['microsoft', 3_396_072_898_560], // MSFT
  ['spacex', 2_068_939_276_288], // SPCX
  ['anthropic', 1_934_153_220_096], // ANT
  ['meta', 1_797_369_888_768], // META
  ['netflix', 255_988_367_360], // NFLX
  ['shopify', 221_423_304_704], // SHOP
  ['alibaba', 204_613_664_768], // BABA
  ['cloudflare', 147_087_769_600], // NET
  ['spotify', 128_252_002_304], // SPOT
  ['uber', 119_185_588_224], // UBER
  ['airbnb', 106_279_788_544], // ABNB
  ['datadog', 72_472_068_096], // DDOG
  ['zai', 21_199_211_263], // 2513.HK
  ['reddit', 20_249_739_264], // RDDT
  ['pinterest', 11_229_283_328], // PINS
  ['minimax', 8_193_098_724], // 0100.HK
  ['dropbox', 7_657_876_480], // DBX
  ['figma', 7_332_833_792], // FIG
])

export function byMarketCap(a: { slug: string }, b: { slug: string }) {
  // A stable sort preserves the catalog order for unlisted companies and ties.
  return (usd.get(b.slug) ?? 0) - (usd.get(a.slug) ?? 0)
}
