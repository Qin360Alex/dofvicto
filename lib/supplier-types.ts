export type SupplierRow = {
  id: number
  name: string
  farmName: string | null
  location: string | null
  phone: string
  email: string | null
  productsSupplied: string | null
  rating: string | null
  notes: string | null
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}
