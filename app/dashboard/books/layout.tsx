import { BooksSubnav } from '@/components/dashboard/books-subnav'
import { requireStaffSession } from '@/lib/rbac'

export default async function BooksLayout({ children }: { children: React.ReactNode }) {
  const session = await requireStaffSession()

  return (
    <div className="space-y-6">
      <BooksSubnav role={session.role} />
      {children}
    </div>
  )
}