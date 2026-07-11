import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search, Plus, LogOut, User, LogIn, Menu, X } from 'lucide-react'
import { AppLogo } from './app-logo'
import { Avatar, AvatarFallback } from './ui/avatar'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/contexts/ToastContext'
import { getInitials } from '@/lib/utils'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

export function AppHeader() {
    const { currentUser, isAuthenticated, logout } = useAuth()
    const { addToast } = useToast()
    const navigate = useNavigate()
    const [searchQuery, setSearchQuery] = useState('')
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault()
        if (searchQuery.trim()) {
            navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
            setSearchQuery('')
        }
    }

    const handleLogout = async () => {
        await logout()
        addToast('Logged out successfully', 'info')
        navigate('/')
    }

    return (
        <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-4">
                {/* Logo */}
                <Link to="/" className="shrink-0">
                    <AppLogo />
                </Link>

                {/* Search bar */}
                <form onSubmit={handleSearch} className="hidden sm:flex flex-1 max-w-lg mx-auto">
                    <div className="relative w-full">
                        <label htmlFor="header-search" className="sr-only">Search posts</label>
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" aria-hidden="true" />
                        <input
                            id="header-search"
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search posts..."
                            className="w-full pl-9 pr-4 py-2 bg-gray-100 rounded-full text-sm text-gray-900 placeholder-gray-400 border border-transparent focus:outline-none focus:border-blue-300 focus:bg-white transition-colors"
                        />
                    </div>
                </form>

                {/* Right actions */}
                <div className="ml-auto flex items-center gap-2">
                    {isAuthenticated ? (
                        <>
                            <Link
                                to="/create-post"
                                className="hidden sm:flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-3 py-1.5 rounded-full transition-colors"
                            >
                                <Plus className="w-4 h-4" />
                                <span>Post</span>
                            </Link>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <button className="flex items-center gap-2 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-300">
                                        <Avatar className="w-9 h-9 border-2 border-blue-200 cursor-pointer">
                                            <AvatarFallback className="bg-blue-600 text-white text-xs font-semibold">
                                                {getInitials(currentUser?.name)}
                                            </AvatarFallback>
                                        </Avatar>
                                    </button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-48">
                                    <div className="px-3 py-2">
                                        <p className="text-sm font-semibold text-gray-900 truncate">{currentUser?.name}</p>
                                        <p className="text-xs text-gray-500 truncate">{currentUser?.email}</p>
                                    </div>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem asChild>
                                        <Link to="/profile" className="cursor-pointer flex items-center gap-2">
                                            <User className="w-4 h-4" /> My Profile
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem asChild>
                                        <Link to="/create-post" className="cursor-pointer flex items-center gap-2">
                                            <Plus className="w-4 h-4" /> Create Post
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                        onClick={handleLogout}
                                        className="cursor-pointer text-red-600 focus:text-red-600 flex items-center gap-2"
                                    >
                                        <LogOut className="w-4 h-4" /> Log Out
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </>
                    ) : (
                        <>
                            <Link
                                to="/login"
                                className="hidden sm:flex items-center gap-1.5 text-gray-700 hover:text-blue-600 text-sm font-medium px-3 py-1.5 rounded-full border border-gray-200 hover:border-blue-300 transition-colors"
                            >
                                <LogIn className="w-4 h-4" />
                                Login
                            </Link>
                            <Link
                                to="/register"
                                className="hidden sm:flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-3 py-1.5 rounded-full transition-colors"
                            >
                                Sign Up
                            </Link>
                        </>
                    )}

                    {/* Mobile toggle */}
                    <button
                        className="sm:hidden p-2 text-gray-600 rounded-full hover:bg-gray-100"
                        onClick={() => setMobileMenuOpen((v) => !v)}
                        aria-label="Toggle menu"
                    >
                        {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                    </button>
                </div>
            </div>

            {/* Mobile menu */}
            {mobileMenuOpen && (
                <div className="sm:hidden border-t border-gray-100 bg-white px-4 py-3 space-y-3">
                    <form onSubmit={handleSearch} className="flex">
                        <div className="relative w-full">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search posts..."
                                className="w-full pl-9 pr-4 py-2 bg-gray-100 rounded-full text-sm placeholder-gray-400 border border-transparent focus:outline-none focus:border-blue-300 focus:bg-white transition-colors"
                            />
                        </div>
                    </form>
                    {isAuthenticated ? (
                        <div className="flex flex-col gap-2">
                            <Link
                                to="/create-post"
                                onClick={() => setMobileMenuOpen(false)}
                                className="flex items-center gap-2 bg-blue-600 text-white text-sm font-medium px-4 py-2 rounded-full justify-center"
                            >
                                <Plus className="w-4 h-4" /> Create Post
                            </Link>
                            <Link
                                to="/profile"
                                onClick={() => setMobileMenuOpen(false)}
                                className="flex items-center gap-2 text-gray-700 text-sm font-medium px-4 py-2 rounded-full border border-gray-200 justify-center"
                            >
                                <User className="w-4 h-4" /> My Profile
                            </Link>
                            <button
                                onClick={() => { handleLogout(); setMobileMenuOpen(false) }}
                                className="flex items-center gap-2 text-red-600 text-sm font-medium px-4 py-2 rounded-full border border-red-200 justify-center"
                            >
                                <LogOut className="w-4 h-4" /> Log Out
                            </button>
                        </div>
                    ) : (
                        <div className="flex gap-2">
                            <Link
                                to="/login"
                                onClick={() => setMobileMenuOpen(false)}
                                className="flex-1 text-center text-gray-700 text-sm font-medium px-4 py-2 rounded-full border border-gray-200"
                            >
                                Login
                            </Link>
                            <Link
                                to="/register"
                                onClick={() => setMobileMenuOpen(false)}
                                className="flex-1 text-center bg-blue-600 text-white text-sm font-medium px-4 py-2 rounded-full"
                            >
                                Sign Up
                            </Link>
                        </div>
                    )}
                </div>
            )}
        </header>
    )
}