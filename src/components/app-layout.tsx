import { Outlet } from 'react-router'
import { AppHeader } from './app-header'
import { AppFooter } from './app-footer'

export function AppLayout() {
    return (
        <div className="min-h-screen flex flex-col bg-slate-50">
            <AppHeader />
            <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-6">
                <Outlet />
            </main>
            <AppFooter />
        </div>
    )
}