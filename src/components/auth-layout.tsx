import { Outlet } from 'react-router-dom'

export function AuthLayout() {
    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 relative overflow-hidden">
            {/* Background decorative shapes */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-20 -left-20 w-72 h-72 bg-blue-600/10 rounded-full" />
                <div className="absolute top-1/3 -right-20 w-96 h-96 bg-green-500/10 rounded-full" />
                <div className="absolute bottom-10 left-1/4 w-48 h-48 bg-blue-400/10 rounded-full" />
                <svg
                    className="absolute bottom-0 left-0 right-0 w-full opacity-5"
                    viewBox="0 0 1440 200"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <path
                        fill="#2563EB"
                        d="M0,100 C360,200 1080,0 1440,100 L1440,200 L0,200 Z"
                    />
                </svg>
                {/* Sports silhouettes */}
                <svg className="absolute top-8 right-8 w-16 h-16 text-blue-600/20 fill-current" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5" fill="none" />
                    <path d="M12 2C12 2 8 6 8 12C8 18 12 22 12 22" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M12 2C12 2 16 6 16 12C16 18 12 22 12 22" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M2 12H22" stroke="currentColor" strokeWidth="1.5" />
                </svg>
                <svg className="absolute bottom-16 right-16 w-12 h-12 text-green-500/20 fill-current" viewBox="0 0 24 24">
                    <path d="M12 2L13.09 8.26L19 6L15.45 11L21 13.27L14.82 14.05L15 20L12 15.6L9 20L9.18 14.05L3 13.27L8.55 11L5 6L10.91 8.26L12 2Z" />
                </svg>
            </div>

            <div className="relative z-10 w-full max-w-md">
                <Outlet />
            </div>
        </div>
    )
}
