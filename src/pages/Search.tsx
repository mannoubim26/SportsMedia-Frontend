import { useState, useMemo, useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search as SearchIcon, Hash } from 'lucide-react'
import { PostCard } from '@/components/PostCard'
import { EmptyState } from '@/components/EmptyState'
import { SkeletonCard } from '@/components/SkeletonCard'
import { useToast } from '@/contexts/ToastContext'
import * as postsApi from '@/api/posts'
import type { Post } from '@/api/types'

const FEED_LIMIT = 100

function isHashtagQuery(q: string) {
    return q.startsWith('#') && q.length > 1
}

export default function Search() {
    const [searchParams, setSearchParams] = useSearchParams()
    const initialQuery = searchParams.get('q') ?? ''
    const [query, setQuery] = useState(initialQuery)
    const [posts, setPosts] = useState<Post[]>([])
    const [loading, setLoading] = useState(false)
    const { addToast } = useToast()
    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

    useEffect(() => {
        setQuery(searchParams.get('q') ?? '')
    }, [searchParams])

    // Fetch posts whenever the query changes, with debounce for hashtag lookups
    useEffect(() => {
        if (debounceRef.current) clearTimeout(debounceRef.current)

        const trimmed = query.trim()
        if (!trimmed) {
            setPosts([])
            setLoading(false)
            return
        }

        setLoading(true)

        const run = () => {
            let active = true
            const fetch = isHashtagQuery(trimmed)
                ? postsApi.getByHashtag(trimmed.slice(1), 1, FEED_LIMIT)
                : postsApi.getFeed(1, FEED_LIMIT)

            fetch
                .then((feed) => { if (active) setPosts(feed.posts) })
                .catch((err) => {
                    if (active) addToast(err instanceof Error ? err.message : 'Failed to load posts', 'error')
                })
                .finally(() => { if (active) setLoading(false) })

            return () => { active = false }
        }

        // Debounce hashtag fetches slightly so typing "#fitne..." doesn't fire a request per keystroke
        debounceRef.current = setTimeout(run, isHashtagQuery(trimmed) ? 300 : 0)
        return () => {
            if (debounceRef.current) clearTimeout(debounceRef.current)
        }
    }, [query, addToast])

    const results = useMemo(() => {
        const trimmed = query.trim()
        if (!trimmed) return []
        // Hashtag results come pre-filtered from the server; text results are filtered client-side
        if (isHashtagQuery(trimmed)) return posts
        const q = trimmed.toLowerCase()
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

    const isHashtag = isHashtagQuery(query.trim())

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-1">Search Posts</h1>
                <p className="text-gray-500 text-sm">
                    Find posts by title, category, or type <span className="font-medium text-gray-700">#hashtag</span> to search by tag
                </p>
            </div>

            {/* Search input */}
            <div className="relative">
                <label htmlFor="search-query" className="sr-only">Search posts</label>
                {isHashtag ? (
                    <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-blue-500" aria-hidden="true" />
                ) : (
                    <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" aria-hidden="true" />
                )}
                <input
                    id="search-query"
                    type="text"
                    value={query}
                    onChange={handleChange}
                    placeholder="Search posts, or #hashtag..."
                    autoFocus
                    className={`w-full pl-12 pr-4 py-3 bg-white border rounded-2xl text-gray-900 placeholder-gray-400 shadow-sm focus:outline-none focus:ring-2 transition-all ${
                        isHashtag
                            ? 'border-blue-400 focus:border-blue-400 focus:ring-blue-100'
                            : 'border-gray-200 focus:border-blue-400 focus:ring-blue-100'
                    }`}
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
