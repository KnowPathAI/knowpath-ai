import { NavLink, Outlet } from 'react-router-dom'

const links = [
  { to: '/qa', label: 'Q&A' },
  { to: '/wiki', label: 'Wiki' },
  { to: '/graph', label: 'Graph' },
  { to: '/study', label: 'Study' },
  { to: '/admin', label: 'Admin' },
  { to: '/account', label: 'Account' },
]

export function RootLayout() {
  return (
    <div className="flex min-h-screen">
      <nav className="w-48 border-r p-4">
        <ul className="space-y-2">
          {links.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                className={({ isActive }) =>
                  isActive ? 'font-semibold text-primary' : 'text-muted-foreground'
                }
              >
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  )
}
