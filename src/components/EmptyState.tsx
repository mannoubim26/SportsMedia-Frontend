import { Link } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'

interface EmptyStateProps {
    title?: string
    message?: string
    showCreateButton?: boolean
}

export function EmptyState({
    title = 'No posts yet',
    message = 'Be the first to share something amazing!',
    showCreateButton = true,
}: EmptyStateProps) {
    const { isAuthenticated } = useAuth()

    return (
        <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
            {/* Football SVG illustration */}
            <div className="mb-6 w-24 h-24 text-gray-300">
                <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
                    <circle cx="50" cy="50" r="46" fill="#F3F4F6" stroke="#D1D5DB" strokeWidth="2" />
                    <polygon points="50,20 60,35 55,50 45,50 40,35" fill="#9CA3AF" />
                    <polygon points="50,80 40,65 45,50 55,50 60,65" fill="#9CA3AF" />
                    <polygon points="22,38 36,38 40,50 30,60 18,54" fill="#9CA3AF" />
                    <polygon points="78,38 64,38 60,50 70,60 82,54" fill="#9CA3AF" />
                    <polygon points="28,72 36,62 45,65 46,78 34,82" fill="#9CA3AF" />
                    <polygon points="72,72 64,62 55,65 54,78 66,82" fill="#9CA3AF" />
                </svg>
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">{title}</h3>
            <p className="text-gray-400 text-sm max-w-xs mb-6">{message}</p>
            {showCreateButton && (
                <Link
                    to={isAuthenticated ? '/create-post' : '/login'}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-2.5 rounded-full transition-colors text-sm"
                >
                    {isAuthenticated ? 'Create your first post' : 'Login to create a post'}
                </Link>
            )}
        </div>
    )
}
