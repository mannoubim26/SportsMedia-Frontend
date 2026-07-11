import { Link } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'

function SidebarLink({ to, label }: { to: string; label: string }) {
    return (
        <Link
            to={to}
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-blue-600 transition-colors"
        >
            {label}
        </Link>
    )
}

export function AppQuickLinks() {
    const { isAuthenticated } = useAuth()

    return (
        <aside className="hidden lg:flex flex-col gap-3 w-56 shrink-0">
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 space-y-1 sticky top-24">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Quick Links</p>
                <SidebarLink to="/" label="🏠 Home Feed" />
                {isAuthenticated && <SidebarLink to="/create-post" label="✏️ Create Post" />}
                {isAuthenticated && <SidebarLink to="/profile" label="👤 My Profile" />}
                {!isAuthenticated && (
                    <div className="pt-3 space-y-2 border-t border-gray-100 mt-3">
                        <Link
                            to="/login"
                            className="block text-center text-sm font-medium text-gray-700 border border-gray-200 rounded-full py-2 hover:border-blue-300 hover:text-blue-600 transition-colors"
                        >
                            Login
                        </Link>
                        <Link
                            to="/register"
                            className="block text-center text-sm font-medium bg-blue-600 text-white rounded-full py-2 hover:bg-blue-700 transition-colors"
                        >
                            Sign Up
                        </Link>
                    </div>
                )}
            </div>
        </aside>
    )
}
