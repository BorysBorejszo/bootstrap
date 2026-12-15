import { useEffect, useState } from 'react'

// Podział podglądu i edytora wspólny dla stanowisk React, C# i MAUI, zapamiętany w przeglądarce.
const KEY = 'programming-lab-split'
export function useSplit(start, low, high) {
  const [split, setSplit] = useState(() => { try { const saved = Number(localStorage.getItem(KEY)); return saved ? Math.max(low, Math.min(high, saved)) : start } catch { return start } })
  useEffect(() => { try { if (split !== start || localStorage.getItem(KEY)) localStorage.setItem(KEY, String(Math.round(split))) } catch { /* Bez zapisu podział wraca po odświeżeniu. */ } }, [split, start])
  return [split, setSplit]
}
