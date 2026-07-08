import { useState, useMemo, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { Plus, TrendingUp, Flame } from 'lucide-react'
import { PostCard } from '@/components/PostCard'
import { CategoryFilter } from '@/components/CategoryFilter'
import { SkeletonCard } from '@/components/SkeletonCard'
import { EmptyState } from '@/components/EmptyState'
import { useAuth } from '@/contexts/AuthContext'
import * as postsApi from '@/api/posts'
import type { Post } from '@/api/types'
import { CATEGORIES } from '@/lib/constants'

const PAGE_SIZE = 10

export default function Home() {
    const { isAuthenticated } = useAuth()
    const [posts, setPosts] = useState<Post[]>([])
    const [page, setPage] = useState(1)
    const [totalPages, setTotalPages] = useState(1)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [selectedCategory, setSelectedCategory] = useState('All')

    const loadFeed = useCallback(async (targetPage: number) => {
        setLoading(true)
        setError('')
        try {
            const feed = await postsApi.getFeed(targetPage, PAGE_SIZE)
            setPosts(feed.posts)
            setPage(feed.page)
            setTotalPages(Math.max(feed.totalPages, 1))
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load posts')
            setPosts([])
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        loadFeed(1)
    }, [loadFeed])

    const handleDeleted = (postId: number) => {
        setPosts((prev) => prev.filter((p) => p.post_id !== postId))
    }

    const goToPage = (target: number) => {
        if (target < 1 || target > totalPages || target === page) return
        window.scrollTo({ top: 0, behavior: 'smooth' })
        loadFeed(target)
    }

    // Category filtering is applied client-side over the currently loaded page,
    // since the feed endpoint does not expose a category query parameter.
    const filteredPosts = useMemo(() => {
        if (selectedCategory === 'All') return posts
        return posts.filter((p) => p.category_name === selectedCategory)
    }, [posts, selectedCategory])

    const trendingCategories = useMemo(() => {
        const counts: Record<string, number> = {}
        posts.forEach((p) => {
            if (p.category_name) counts[p.category_name] = (counts[p.category_name] ?? 0) + 1
        })
        return Object.entries(counts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
    }, [posts])

    return (
        <div className="flex gap-6">
            {/* Left sidebar — shortcuts (desktop only) */}
            <aside className="hidden lg:flex flex-col gap-3 w-56 shrink-0">
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 space-y-1 sticky top-24">
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Quick Links</p>
                    <SidebarLink to="/" label="🏠 Home Feed" />
                    {isAuthenticated && <SidebarLink to="/create-post" label="✏️ Create Post" />}
                    {isAuthenticated && <SidebarLink to="/profile" label="👤 My Profile" />}
                    <SidebarLink to="/search" label="🔍 Search" />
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

            {/* Main feed */}
            <div className="flex-1 min-w-0 space-y-4">
                {/* Category filter */}
                <CategoryFilter selected={selectedCategory} onChange={setSelectedCategory} />

                {/* Posts */}
                {loading ? (
                    <div className="space-y-4">
                        <SkeletonCard />
                        <SkeletonCard />
                        <SkeletonCard />
                    </div>
                ) : error ? (
                    <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-2xl px-4 py-6 text-center">
                        <p className="font-medium">{error}</p>
                        <button
                            onClick={() => loadFeed(page)}
                            className="mt-3 text-sm font-semibold text-red-700 underline hover:no-underline"
                        >
                            Try again
                        </button>
                    </div>
                ) : filteredPosts.length === 0 ? (
                    <EmptyState
                        title={selectedCategory === 'All' ? 'No posts yet' : 'No posts in this category'}
                        message={
                            selectedCategory === 'All'
                                ? 'Be the first to share something amazing!'
                                : `No ${selectedCategory} posts on this page.`
                        }
                    />
                ) : (
                    <>
                        <div className="space-y-4">
                            {filteredPosts.map((post) => (
                                <PostCard key={post.post_id} post={post} onDeleted={handleDeleted} />
                            ))}
                        </div>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="flex items-center justify-center gap-3 pt-2">
                                <button
                                    onClick={() => goToPage(page - 1)}
                                    disabled={page <= 1}
                                    className="px-4 py-2 text-sm font-medium rounded-full border border-gray-200 text-gray-700 hover:border-blue-300 hover:text-blue-600 disabled:opacity-40 disabled:hover:border-gray-200 disabled:hover:text-gray-700 transition-colors"
                                >
                                    Previous
                                </button>
                                <span className="text-sm text-gray-500">
                                    Page {page} of {totalPages}
                                </span>
                                <button
                                    onClick={() => goToPage(page + 1)}
                                    disabled={page >= totalPages}
                                    className="px-4 py-2 text-sm font-medium rounded-full border border-gray-200 text-gray-700 hover:border-blue-300 hover:text-blue-600 disabled:opacity-40 disabled:hover:border-gray-200 disabled:hover:text-gray-700 transition-colors"
                                >
                                    Next
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Right sidebar — trending (desktop only) */}
            <aside className="hidden xl:flex flex-col gap-4 w-64 shrink-0">
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 sticky top-24">
                    <div className="flex items-center gap-2 mb-4">
                        <TrendingUp className="w-4 h-4 text-green-500" />
                        <p className="text-sm font-semibold text-gray-900">Trending Categories</p>
                    </div>
                    <div className="space-y-2">
                        {trendingCategories.length === 0 ? (
                            <p className="text-xs text-gray-400">No trending categories yet.</p>
                        ) : (
                            trendingCategories.map(([cat, count], i) => (
                                <button
                                    key={cat}
                                    onClick={() => setSelectedCategory(cat)}
                                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-gray-50 transition-colors group"
                                >
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs font-bold text-gray-300">#{i + 1}</span>
                                        <span className="text-sm font-medium text-gray-700 group-hover:text-blue-600 transition-colors">
                                            {cat}
                                        </span>
                                    </div>
                                    <span className="text-xs text-gray-400">{count} posts</span>
                                </button>
                            ))
                        )}
                    </div>
                    {isAuthenticated && (
                        <div className="mt-4 pt-4 border-t border-gray-100">
                            <Link
                                to="/create-post"
                                className="flex items-center justify-center gap-2 w-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium py-2.5 rounded-xl transition-colors"
                            >
                                <Plus className="w-4 h-4" />
                                Create Post
                            </Link>
                        </div>
                    )}
                </div>

                <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl p-4 text-white">
                    <div className="flex items-center gap-2 mb-2">
                        <Flame className="w-4 h-4 text-orange-300" />
                        <p className="text-sm font-semibold">Sports Community</p>
                    </div>
                    <p className="text-xs text-blue-100 leading-relaxed">
                        Share your sports moments, connect with athletes, and inspire each other every day.
                    </p>
                    <div className="mt-3 flex gap-3">
                        {CATEGORIES.slice(1, 4).map((cat) => (
                            <span key={cat} className="text-xs bg-white/20 text-white px-2 py-0.5 rounded-full">
                                {cat}
                            </span>
                        ))}
                    </div>
                </div>
            </aside>
        </div>
    )
}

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
