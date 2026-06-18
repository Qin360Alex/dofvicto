'use client'

import { createContext, useContext } from 'react'

export type BrandContextValue = {
  logoUrl: string
  logoCacheKey: string
  companyName: string
}

const BrandContext = createContext<BrandContextValue>({
  logoUrl: '/brand/logo.png',
  logoCacheKey: 'default',
  companyName: 'DOFVICTO',
})

export function BrandProvider({
  value,
  children,
}: {
  value: BrandContextValue
  children: React.ReactNode
}) {
  return <BrandContext.Provider value={value}>{children}</BrandContext.Provider>
}

export function useBrand() {
  return useContext(BrandContext)
}
