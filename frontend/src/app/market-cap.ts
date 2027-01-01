export const marketCapDate = '2026-12-31'
const usd = new Map<string, number>([
  ['google', 3_413_797_765_120],
  ['microsoft', 3_396_072_898_560],
  ['spacex', 2_068_939_276_288],
  ['anthropic', 1_934_153_220_096],
  ['meta', 1_797_369_888_768],
  ['netflix', 255_988_367_360],
  ['shopify', 221_423_304_704],
  ['alibaba', 204_613_664_768],
  ['cloudflare', 147_087_769_600],
  ['spotify', 128_252_002_304],
  ['uber', 119_185_588_224],
  ['airbnb', 106_279_788_544],
  ['datadog', 72_472_068_096],
  ['zai', 21_199_211_263],
  ['reddit', 20_249_739_264],
  ['pinterest', 11_229_283_328],
  ['minimax', 8_193_098_724],
  ['dropbox', 7_657_876_480],
  ['figma', 7_332_833_792],
])

export function byMarketCap(a: { slug: string }, b: { slug: string }) {
  return (usd.get(b.slug) ?? 0) - (usd.get(a.slug) ?? 0)
}
