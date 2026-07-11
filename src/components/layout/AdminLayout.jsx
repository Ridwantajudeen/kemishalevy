import { Link, NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { Footer } from './Footer'

export function AdminLayout() {
  const { session, signOut } = useAuth()

  const onLogout = async () => {
    const { error } = await signOut()
    if (error) {
      console.error('Admin logout failed')
    }

    window.location.replace('/admin/login')
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(191,155,78,0.16),_transparent_30%),linear-gradient(180deg,#faf6ef_0%,#f3ede4_100%)] text-[#1c1612]">
      <header className="site-nav sticky top-0 z-30">
        <div className="nav-inner">
          <Link to="/" className="nav-brand">
            Kemisha <span>Levy</span>
          </Link>

          <div className="nav-actions gap-3">
            <NavLink
              to="/admin/dashboard"
              className={({ isActive }) =>
                `rounded-full border px-4 py-2 text-sm font-medium transition ${
                  isActive
                    ? 'border-[#2a1a3e] bg-[#2a1a3e] text-white shadow-[0_12px_28px_rgba(42,26,62,0.18)]'
                    : 'border-[#ede5dc] bg-white/90 text-[#5c5248] hover:border-[#d7c9ba] hover:text-[#1c1612]'
                }`
              }
            >
              Bookings
            </NavLink>
            <NavLink
              to="/admin/analytics"
              className={({ isActive }) =>
                `rounded-full border px-4 py-2 text-sm font-medium transition ${
                  isActive
                    ? 'border-[#c4788e] bg-[#c4788e] text-white shadow-[0_12px_28px_rgba(196,120,142,0.2)]'
                    : 'border-[#ede5dc] bg-white/90 text-[#5c5248] hover:border-[#d7c9ba] hover:text-[#1c1612]'
                }`
              }
            >
              Analytics
            </NavLink>
            {session ? (
              <button
                type="button"
                onClick={onLogout}
                className="rounded-full bg-[#1c1612] px-4 py-2 text-sm font-medium text-white shadow-[0_12px_28px_rgba(10,22,40,0.14)] transition hover:bg-[#2a1a3e]"
              >
                Logout
              </button>
            ) : (
              <Link
                to="/admin/login"
                className="rounded-full bg-[#c4788e] px-4 py-2 text-sm font-medium text-white shadow-[0_12px_28px_rgba(196,120,142,0.2)]"
              >
                Admin login
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <Outlet />
      </main>

      <Footer />
    </div>
  )
}
