// Deploy करताना VITE_API_URL=https://your-backend.onrender.com ठेव. Local मध्ये रिकामा = proxy वापरतो.
const BASE = import.meta.env.VITE_API_URL || ''
const get = async (path, params = {}) => {
  const qs = new URLSearchParams(params).toString()
  const r = await fetch(`${BASE}${path}${qs ? '?' + qs : ''}`)
  if (!r.ok) throw new Error(`API error ${r.status}`)
  return r.json()
}
export const getMeta = () => get('/api/meta')
export const getProfit = (p) => get('/api/profit', p)
export const getForecast = (p) => get('/api/forecast', p)
