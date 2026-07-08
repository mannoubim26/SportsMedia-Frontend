import { Link } from 'react-router-dom'

export function AppFooter() {
    return (
        <footer className="border-t border-gray-200 bg-white mt-12">
            <div className="max-w-7xl mx-auto px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="text-sm text-gray-500">
                    © 2026 <span className="font-semibold text-gray-700">SportsSocial</span>. All rights reserved.
                </p>
                <nav className="flex items-center gap-4 text-sm text-gray-500">
                    <Link to="#" className="hover:text-blue-600 transition-colors">Privacy Policy</Link>
                    <Link to="#" className="hover:text-blue-600 transition-colors">Terms of Service</Link>
                    <Link to="#" className="hover:text-blue-600 transition-colors">Contact</Link>
                </nav>
            </div>
        </footer>
    )
}