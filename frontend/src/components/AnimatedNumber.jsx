import { useEffect, useRef, useState } from 'react'

// Counts smoothly from the previous value to the new one.
export default function AnimatedNumber({ value, format = (v) => Math.round(v).toLocaleString('en-IN'), duration = 900 }) {
  const [shown, setShown] = useState(0)
  const from = useRef(0)
  useEffect(() => {
    const start = performance.now(), a = from.current
    let raf
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration), e = 1 - Math.pow(1 - p, 3)
      const v = a + (value - a) * e
      setShown(v); from.current = v
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [value, duration])
  return <span>{format(shown)}</span>
}
