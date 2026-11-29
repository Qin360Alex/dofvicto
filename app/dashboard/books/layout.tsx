import { BooksSubnav } from '@/components/dashboard/books-subnav'
import { requireRole } from '@/lib/rbac'

export default async function BooksLayout({ children }: { children: React.ReactNode }) {
  const session = await requireRole(['super_admin', 'sales', 'procurement', 'inventory'])

  return (
    <div className="mx-auto max-w-6xl space-y-5 sm:space-y-6">
      <BooksSubnav role={session.role} />
      {children}
    </div>
  )
}
