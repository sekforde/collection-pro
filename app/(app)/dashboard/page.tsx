import { getAuthSession } from '@/auth'
import { db } from '@/src/lib/db'

export default async function DashboardPage() {
  const session = await getAuthSession()

  if (!session) {
    return null
  }

  const projectId = session.user.projectId

  const stats = await db.artworkCandidate.groupBy({
    by: ['status'],
    _count: true,
    where: projectId ? { projectId } : {},
  })

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
          Project Dashboard
        </h1>
        <p className="text-sm text-zinc-600">
          High-level overview of the artwork pipeline and progress.
        </p>
      </header>

      <section className="grid gap-4 md:grid-cols-3">
        {stats.map((row) => (
          <div
            key={row.status}
            className="rounded-xl border bg-white p-4 shadow-sm"
          >
            <div className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              {row.status}
            </div>
            <div className="mt-2 text-2xl font-semibold text-zinc-900">
              {row._count}
            </div>
          </div>
        ))}
      </section>
    </div>
  )
}


