import { useLayoutEffect, useRef } from 'react'

// Czytnik ekranu podaje położenie przegrody jako procent szerokości albo wysokości okna.
export function useSplitterValue(direction) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const own = ref.current
    if (!own?.parentElement) return
    const a = own.getBoundingClientRect()
    const b = own.parentElement.getBoundingClientRect()
    const share = direction === 'x' ? (a.left - b.left) / b.width : (a.top - b.top) / b.height
    own.setAttribute('aria-valuenow', String(Math.min(100, Math.max(0, Math.round(share * 100) || 0))))
  })
  return ref
}
