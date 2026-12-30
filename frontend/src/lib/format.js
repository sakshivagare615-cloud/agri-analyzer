export const inr = (n) => '₹' + Math.round(Number(n) || 0).toLocaleString('en-IN')
export const num = (n, d = 0) => Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: d })
export const mean = (a) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0)
export const std = (a) => { const m = mean(a); return Math.sqrt(mean(a.map((x) => (x - m) ** 2))) }

// approximate road distance = straight line x 1.3 (same rule as the backend)
export function roadKm(a, b) {
  const R = 6371, rad = (x) => (x * Math.PI) / 180
  const dphi = rad(b.lat - a.lat), dl = rad(b.lon - a.lon)
  const h = Math.sin(dphi / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dl / 2) ** 2
  return Math.round(2 * R * Math.asin(Math.sqrt(h)) * 1.3)
}
