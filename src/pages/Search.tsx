import { useState, useMemo, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search as SearchIcon } from 'lucide-react'
import { PostCard } from '@/components/PostCard'
import { EmptyState } from '@/components/EmptyState'
import { SkeletonCard } from '@/components/SkeletonCard'
import { useToast } from '@/contexts/ToastContext'
import * as postsApi from '@/api/posts'
import type { Post } from '@/api/types'

// The backend has no search endpoint, so we load a page of the feed once and
// filter it client-side by title, description, hashtags and category.
const FEED_LIMIT = 100

export default function Search() {
    const [searchParams, setSearchParams] = useSearchParams()
    const initialQuery = searchParams.get('q') ?? ''
    const [query, setQuery] = useState(initialQuery)
    const [posts, setPosts] = useState<Post[]>([])
    const [loading, setLoading] = useState(true)
    const { addToast } = useToast()

    useEffect(() => {
        let active = true
        setLoading(true)
        postsApi
            .getFeed(1, FEED_LIMIT)
            .then((feed) => {
                if (active) setPosts(feed.posts)
            })
            .catch((err) => {
                if (active) addToast(err instanceof Error ? err.message : 'Failed to load posts', 'error')
            })
            .finally(() => {
                if (active) setLoading(false)
            })
        return () => {
            active = false
        }
    }, [addToast])

    const results = useMemo(() => {
        const q = query.trim().toLowerCase().replace(/^#/, '')
        if (!q) return []
        return posts.filter(
            (p) =>
                p.title.toLowerCase().includes(q) ||
                (p.description ?? '').toLowerCase().includes(q) ||
                p.hashtags.some((h) => h.toLowerCase().includes(q)) ||
                (p.category_name ?? '').toLowerCase().includes(q)
        )
    }, [posts, query])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value
        setQuery(val)
        if (val.trim()) {
            setSearchParams({ q: val.trim() })
        } else {
            setSearchParams({})
        }
    }

    const handleDeleted = (postId: number) => {
        setPosts((prev) => prev.filter((p) => p.post_id !== postId))
    }

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-1">Search Posts</h1>
                <p className="text-gray-500 text-sm">Find posts by title, hashtag, or category</p>
            </div>

            {/* Search input */}
            <div className="relative">
                <label htmlFor="search-query" className="sr-only">Search posts</label>
                <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" aria-hidden="true" />
                <input
                    id="search-query"
                    type="text"
                    value={query}
                    onChange={handleChange}
                    placeholder="Search for football, running, gym..."
                    autoFocus
                    className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-2xl text-gray-900 placeholder-gray-400 shadow-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all"
                />
            </div>

            {/* Results */}
            {loading ? (
                <div className="space-y-4">
                    <SkeletonCard />
                    <SkeletonCard />
                </div>
            ) : query.trim() ? (
                results.length > 0 ? (
                    <div className="space-y-4">
                        <p className="text-sm text-gray-500">
                            {results.length} result{results.length !== 1 ? 's' : ''} for &ldquo;<strong>{query}</strong>&rdquo;
                        </p>
                        {results.map((post) => (
                            <PostCard key={post.post_id} post={post} onDeleted={handleDeleted} />
                        ))}
                    </div>
                ) : (
                    <EmptyState
                        title="No results found"
                        message={`No posts match "${query}". Try a different search term.`}
                        showCreateButton={false}
                    />
                )
            ) : (
                <div className="text-center py-16 text-gray-400">
                    <SearchIcon className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p className="text-sm">Start typing to search posts...</p>
                </div>
            )}
        </div>
    )
}
