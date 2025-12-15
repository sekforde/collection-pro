import Link from 'next/link'
import { Role, type Role as RoleType } from '@/src/generated/enums'

type NavItem = {
  href: string
  label: string
  roles?: RoleType[]
}

const NAV_ITEMS: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard' },
  {
    href: '/themes',
    label: 'Themes',
    roles: [Role.WEA_ADMIN, Role.WEA_CURATOR],
  },
  {
    href: '/artists',
    label: 'Artists',
    roles: [Role.WEA_ADMIN, Role.WEA_CURATOR],
  },
  {
    href: '/pipeline',
    label: 'Artwork Pipeline',
  },
  {
    href: '/rooms',
    label: 'Rooms & Floors',
    roles: [Role.WEA_ADMIN, Role.WEA_CURATOR, Role.WEA_OPS],
  },
  {
    href: '/shortlists',
    label: 'Shortlists',
    roles: [Role.WEA_ADMIN, Role.WEA_CURATOR],
  },
  {
    href: '/acquisitions',
    label: 'Acquisitions',
    roles: [Role.WEA_ADMIN, Role.CLIENT_FINANCE],
  },
  {
    href: '/logistics',
    label: 'Logistics',
    roles: [Role.WEA_ADMIN, Role.WEA_OPS],
  },
  {
    href: '/reports',
    label: 'Reports',
  },
]

export function Sidebar({ role }: { role: RoleType }) {
  const items = NAV_ITEMS.filter((item) => {
    if (!item.roles) return true
    return item.roles.includes(role)
  })

  return (
    <aside className="flex h-full w-64 flex-col border-r bg-white/80 px-4 py-6 backdrop-blur">
      <div className="mb-6">
        <div className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
          Collection Management
        </div>
        <div className="text-lg font-semibold text-zinc-900">Evercore UK HQ</div>
      </div>
      <nav className="flex-1 space-y-1">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex items-center rounded-lg px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900"
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  )
}


