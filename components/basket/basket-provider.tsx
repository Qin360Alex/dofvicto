'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import {
  BASKET_LIMITS,
  DEFAULT_BUYER_TYPE,
  clampQty,
  isBasketBuyerType,
  type BasketBuyerType,
  type BasketItem,
} from '@/lib/basket'

const ITEMS_KEY = 'dofvicto-basket-v1'
const BUYER_KEY = 'dofvicto-buyer-v1'

export type BuyerDetails = {
  name: string
  phone: string
  buyerType: BasketBuyerType
  area: string
}

const EMPTY_BUYER: BuyerDetails = { name: '', phone: '', buyerType: DEFAULT_BUYER_TYPE, area: '' }

type BasketContextValue = {
  items: BasketItem[]
  /** Number of distinct products in the basket. */
  count: number
  hydrated: boolean
  isOpen: boolean
  openBasket: () => void
  setOpen: (open: boolean) => void
  getQty: (slug: string) => number
  addItem: (item: Omit<BasketItem, 'qty'>, qty?: number) => void
  setQty: (slug: string, qty: number) => void
  removeItem: (slug: string) => void
  clear: () => void
  buyer: BuyerDetails
  setBuyer: (patch: Partial<BuyerDetails>) => void
}

const BasketContext = createContext<BasketContextValue | null>(null)

function readJson<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

function writeJson(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage blocked (private mode, quota) — basket still works for this visit.
  }
}

function sanitizeItems(value: unknown): BasketItem[] {
  if (!Array.isArray(value)) return []
  const seen = new Set<string>()
  const items: BasketItem[] = []
  for (const raw of value.slice(0, BASKET_LIMITS.maxLines)) {
    if (!raw || typeof raw !== 'object') continue
    const r = raw as Record<string, unknown>
    if (typeof r.slug !== 'string' || typeof r.name !== 'string' || seen.has(r.slug)) continue
    seen.add(r.slug)
    items.push({
      slug: r.slug,
      name: r.name,
      unit: typeof r.unit === 'string' && r.unit ? r.unit : 'kg',
      qty: clampQty(Number(r.qty)),
      imageUrl: typeof r.imageUrl === 'string' ? r.imageUrl : null,
    })
  }
  return items
}

function sanitizeBuyer(value: unknown): BuyerDetails {
  if (!value || typeof value !== 'object') return EMPTY_BUYER
  const r = value as Record<string, unknown>
  const str = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '')
  const buyerType = typeof r.buyerType === 'string' && isBasketBuyerType(r.buyerType) ? r.buyerType : DEFAULT_BUYER_TYPE
  return {
    name: str(r.name, BASKET_LIMITS.nameMax),
    phone: str(r.phone, BASKET_LIMITS.phoneMax),
    buyerType,
    area: str(r.area, BASKET_LIMITS.areaMax),
  }
}

export function BasketProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<BasketItem[]>([])
  const [buyer, setBuyerState] = useState<BuyerDetails>(EMPTY_BUYER)
  const [hydrated, setHydrated] = useState(false)
  const [isOpen, setOpen] = useState(false)
  const skipFirstSave = useRef(true)

  useEffect(() => {
    setItems(sanitizeItems(readJson(ITEMS_KEY)))
    setBuyerState(sanitizeBuyer(readJson(BUYER_KEY)))
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    if (skipFirstSave.current) {
      skipFirstSave.current = false
      return
    }
    writeJson(ITEMS_KEY, items)
    writeJson(BUYER_KEY, buyer)
  }, [items, buyer, hydrated])

  // Keep tabs in sync when the basket changes elsewhere.
  useEffect(() => {
    function onStorage(e: StorageEvent) {
      if (e.key === ITEMS_KEY) setItems(sanitizeItems(readJson(ITEMS_KEY)))
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const addItem = useCallback((item: Omit<BasketItem, 'qty'>, qty = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.slug === item.slug)
      if (existing) {
        return prev.map((i) => (i.slug === item.slug ? { ...i, qty: clampQty(i.qty + qty) } : i))
      }
      if (prev.length >= BASKET_LIMITS.maxLines) return prev
      return [...prev, { ...item, qty: clampQty(qty) }]
    })
  }, [])

  const setQty = useCallback((slug: string, qty: number) => {
    setItems((prev) => prev.map((i) => (i.slug === slug ? { ...i, qty: clampQty(qty) } : i)))
  }, [])

  const removeItem = useCallback((slug: string) => {
    setItems((prev) => prev.filter((i) => i.slug !== slug))
  }, [])

  const clear = useCallback(() => setItems([]), [])

  const setBuyer = useCallback((patch: Partial<BuyerDetails>) => {
    setBuyerState((prev) => ({ ...prev, ...patch }))
  }, [])

  const getQty = useCallback((slug: string) => items.find((i) => i.slug === slug)?.qty ?? 0, [items])

  const value = useMemo<BasketContextValue>(
    () => ({
      items,
      count: items.length,
      hydrated,
      isOpen,
      openBasket: () => setOpen(true),
      setOpen,
      getQty,
      addItem,
      setQty,
      removeItem,
      clear,
      buyer,
      setBuyer,
    }),
    [items, hydrated, isOpen, getQty, addItem, setQty, removeItem, clear, buyer, setBuyer],
  )

  return <BasketContext.Provider value={value}>{children}</BasketContext.Provider>
}

/** Returns null outside a BasketProvider (e.g. the customer portal), so callers can render nothing. */
export function useOptionalBasket(): BasketContextValue | null {
  return useContext(BasketContext)
}

export function useBasket(): BasketContextValue {
  const ctx = useContext(BasketContext)
  if (!ctx) throw new Error('useBasket must be used inside <BasketProvider>')
  return ctx
}
