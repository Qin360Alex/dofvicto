'use client'

import { useTransition } from 'react'
import { Trash2, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { deleteProduct } from '@/app/actions/products'
import { Button } from '@/components/ui/button'

export function DeleteProductButton({ productId, productName }: { productId: number; productName: string }) {
  const [pending, startTransition] = useTransition()

  function handleDelete() {
    if (!confirm(`Delete "${productName}"? This cannot be undone.`)) return
    startTransition(async () => {
      try {
        await deleteProduct(productId)
      } catch {
        toast.error('Could not delete product.')
      }
    })
  }

  return (
    <Button type="button" variant="destructive" size="sm" onClick={handleDelete} disabled={pending}>
      {pending ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        <Trash2 className="h-4 w-4" aria-hidden="true" />
      )}
      Delete product
    </Button>
  )
}
