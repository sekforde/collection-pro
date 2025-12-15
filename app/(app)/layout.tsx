import type { ReactNode } from 'react'
import { redirect } from 'next/navigation'
import { getAuthSession } from '@/auth'
import { Sidebar } from '@/src/components/sidebar'

export default async function AppLayout({ children }: { children: ReactNode }) {
  const session = await getAuthSession()

  if (!session) {
    redirect('/signin')
  }

  return (
    <div className="flex min-h-screen bg-zinc-50 text-zinc-900">
      <Sidebar role={session.user.role} />
      <main className="flex-1 overflow-auto px-8 py-6">{children}</main>
    </div>
  )
}


