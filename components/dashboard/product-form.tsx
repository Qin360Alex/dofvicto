'use client'

import { useActionState, useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Loader2, Upload, ImageIcon } from 'lucide-react'
import { toast } from 'sonner'
import {
  createProduct,
  updateProduct,
  type ProductActionState,
} from '@/app/actions/products'
import { slugify } from '@/lib/slug'
import { TAX_CODE_INFO, TAX_CODES } from '@/lib/tax'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { SELECT_CLASS } from '@/components/dashboard/form-styles'
import { FormActions } from '@/components/dashboard/form-actions'
import { BackLink } from '@/components/dashboard/back-link'

type Category = { id: number; name: string; slug: string }

type ProductFormProps = {
  categories: Category[]
  mode: 'create' | 'edit'
  productId?: number
  initial?: {
    name: string
    slug: string
    categoryId: number | null
    description: string | null
    grade: string | null
    unit: string
    unitPrice: string
    wholesalePrice: string
    reorderLevel: string
    imageUrl: string | null
    featured: boolean
    isActive: boolean
    sortOrder: number
    taxCode?: string | null
  }
}

const initialState: ProductActionState = { success: false, message: '' }

const UNITS = ['kg', 'crate', 'punnet', 'piece', 'bunch']

export function ProductForm({ categories, mode, productId, initial }: ProductFormProps) {
  const action = mode === 'create'
    ? createProduct
    : updateProduct.bind(null, productId!)

  const [state, formAction, pending] = useActionState(action, initialState)
  const [name, setName] = useState(initial?.name ?? '')
  const [slug, setSlug] = useState(initial?.slug ?? '')
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? '')
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    if (mode === 'edit' && state.success && state.message) {
      toast.success(state.message)
    }
  }, [state, mode])

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    try {
      const body = new FormData()
      body.append('file', file)
      const res = await fetch('/api/upload', { method: 'POST', body })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Upload failed')
      setImageUrl(data.url)
      toast.success('Image uploaded')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  return (
    <form action={formAction} className="mx-auto max-w-3xl space-y-6">
      <BackLink href="/dashboard/products" label="Back to products" />

      {state.message && !state.success && (
        <div
          role="alert"
          className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          {state.message}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <Card>
          <CardHeader>
            <CardTitle>Product details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name *</Label>
                <Input
                  id="name"
                  name="name"
                  required
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value)
                    if (mode === 'create') setSlug(slugify(e.target.value))
                  }}
                  disabled={pending}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="categoryId">Category</Label>
                <select
                  id="categoryId"
                  name="categoryId"
                  defaultValue={initial?.categoryId ?? ''}
                  className={SELECT_CLASS}
                  disabled={pending}
                >
                  <option value="">Uncategorised</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="grade">Grade / variety</Label>
                <Input
                  id="grade"
                  name="grade"
                  placeholder="Export Grade A"
                  defaultValue={initial?.grade ?? ''}
                  disabled={pending}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description / tagline</Label>
              <Textarea
                id="description"
                name="description"
                rows={3}
                defaultValue={initial?.description ?? ''}
                disabled={pending}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="unit">Unit</Label>
                <select
                  id="unit"
                  name="unit"
                  defaultValue={initial?.unit ?? 'kg'}
                  className={SELECT_CLASS}
                  disabled={pending}
                >
                  {UNITS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="unitPrice">Retail price (KES)</Label>
                <Input
                  id="unitPrice"
                  name="unitPrice"
                  type="number"
                  min="0"
                  step="0.01"
                  defaultValue={initial?.unitPrice ?? '0'}
                  disabled={pending}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="wholesalePrice">Wholesale (KES)</Label>
                <Input
                  id="wholesalePrice"
                  name="wholesalePrice"
                  type="number"
                  min="0"
                  step="0.01"
                  defaultValue={initial?.wholesalePrice ?? '0'}
                  disabled={pending}
                />
              </div>
            </div>

            <div className="grid gap-4">
              <div className="space-y-2">
                <Label htmlFor="reorderLevel">Reorder level</Label>
                <Input
                  id="reorderLevel"
                  name="reorderLevel"
                  type="number"
                  min="0"
                  step="0.01"
                  defaultValue={initial?.reorderLevel ?? '10'}
                  disabled={pending}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="taxCode">eTIMS tax type</Label>
              <select
                id="taxCode"
                name="taxCode"
                defaultValue={initial?.taxCode ?? ''}
                disabled={pending}
                className={SELECT_CLASS}
              >
                <option value="">Business default (set in Settings)</option>
                {TAX_CODES.map((c) => (
                  <option key={c} value={c}>
                    {TAX_CODE_INFO[c].label}
                  </option>
                ))}
              </select>
              <p className="text-xs text-muted-foreground">
                Printed on every invoice line and used when keying the invoice into eTIMS. Fresh produce is usually A (exempt).
              </p>
            </div>

            <details className="group rounded-xl border border-border bg-muted/20 px-3 py-2 open:pb-3">
              <summary className="flex min-h-9 cursor-pointer list-none items-center justify-between text-sm font-medium text-muted-foreground [&::-webkit-details-marker]:hidden">
                Advanced — website address & ordering
                <span className="transition-transform group-open:rotate-45" aria-hidden="true">+</span>
              </summary>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="slug">URL slug</Label>
                  <Input id="slug" name="slug" value={slug} onChange={(e) => setSlug(e.target.value)} disabled={pending} />
                  <p className="text-xs text-muted-foreground">Filled from the name automatically.</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sortOrder">Sort order</Label>
                  <Input id="sortOrder" name="sortOrder" type="number" defaultValue={initial?.sortOrder ?? 0} disabled={pending} />
                  <p className="text-xs text-muted-foreground">Lower numbers show first on the website.</p>
                </div>
              </div>
            </details>

            <div className="flex flex-wrap gap-6 pt-2">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  name="featured"
                  defaultChecked={initial?.featured ?? false}
                  className="h-4 w-4 rounded border-input accent-primary"
                  disabled={pending}
                />
                Featured on homepage
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  name="isActive"
                  defaultChecked={initial?.isActive ?? true}
                  className="h-4 w-4 rounded border-input accent-primary"
                  disabled={pending}
                />
                Active (visible on website)
              </label>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Product image</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative aspect-square overflow-hidden rounded-xl border border-border bg-muted/30">
              {imageUrl ? (
                <Image src={imageUrl} alt="Preview" fill className="object-cover" unoptimized />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
                  <ImageIcon className="h-10 w-10 opacity-40" aria-hidden="true" />
                  <span className="text-xs">No image yet</span>
                </div>
              )}
            </div>
            <input type="hidden" name="imageUrl" value={imageUrl} />
            <div className="space-y-2">
              <Label htmlFor="file">Upload (Cloudinary)</Label>
              <label className="flex h-9 cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-input text-sm hover:bg-muted/50">
                <Upload className="h-4 w-4" aria-hidden="true" />
                {uploading ? 'Uploading…' : 'Choose image'}
                <input
                  id="file"
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={handleImageUpload}
                  disabled={uploading || pending}
                />
              </label>
            </div>
            <div className="space-y-2">
              <Label htmlFor="imageUrlManual">Or paste image URL</Label>
              <Input
                id="imageUrlManual"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://..."
                disabled={pending}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      <FormActions className="lg:justify-end">
        <Button
          nativeButton={false}
          render={<Link href="/dashboard/products" />}
          variant="outline"
          disabled={pending}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={pending || uploading}>
          {pending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Saving…
            </>
          ) : mode === 'create' ? (
            'Create product'
          ) : (
            'Save changes'
          )}
        </Button>
      </FormActions>
    </form>
  )
}
