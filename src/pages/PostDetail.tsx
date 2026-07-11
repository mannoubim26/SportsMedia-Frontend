import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Heart, Share2, Edit, Trash2, Link2 } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { CommentSection } from '@/components/CommentSection'
import { SkeletonCard } from '@/components/SkeletonCard'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/contexts/ToastContext'
import * as postsApi from '@/api/posts'
import type { Post } from '@/api/types'
import { formatDate, getInitials, cn, mediaUrl } from '@/lib/utils'

export default function PostDetail() {
    const { id } = useParams<{ id: string }>()
    const { currentUser, isAuthenticated } = useAuth()
    const { addToast } = useToast()
    const navigate = useNavigate()

    const [post, setPost] = useState<Post | null>(null)
    const [loading, setLoading] = useState(true)
    const [notFound, setNotFound] = useState(false)
    const [confirmDelete, setConfirmDelete] = useState(false)

    const [liked, setLiked] = useState(false)
    const [likes, setLikes] = useState(0)
    const [shared, setShared] = useState(false)
    const [shares, setShares] = useState(0)
    const [likeBusy, setLikeBusy] = useState(false)
    const [shareBusy, setShareBusy] = useState(false)

    useEffect(() => {
        if (!id) return
        let active = true
        setLoading(true)
        setNotFound(false)
        postsApi
            .getPost(id)
            .then((data) => {
                if (!active) return
                setPost(data)
                setLiked(data.has_liked)
                setLikes(data.total_likes)
                setShared(data.has_shared)
                setShares(data.total_shares)
            })
            .catch(() => {
                if (active) setNotFound(true)
            })
            .finally(() => {
                if (active) setLoading(false)
            })
        return () => {
            active = false
        }
    }, [id])

    const isOwner = currentUser?.userId === post?.author_id

    const handleLike = async () => {
        if (!isAuthenticated) { navigate('/login'); return }
        if (!post || likeBusy) return
        setLikeBusy(true)
        const prevLiked = liked
        const prevLikes = likes
        setLiked(!prevLiked)
        setLikes(prevLiked ? prevLikes - 1 : prevLikes + 1)
        try {
            const res = await postsApi.toggleLike(post.post_id)
            setLiked(res.liked)
            setLikes(res.totalLikes)
        } catch (err) {
            setLiked(prevLiked)
            setLikes(prevLikes)
            addToast(err instanceof Error ? err.message : 'Failed to update like', 'error')
        } finally {
            setLikeBusy(false)
        }
    }

    const handleShare = async () => {
        if (!isAuthenticated) { navigate('/login'); return }
        if (!post || shareBusy) return
        setShareBusy(true)
        try {
            const res = await postsApi.toggleShare(post.post_id)
            setShared(res.shared)
            setShares(res.totalShares)
            if (res.shared) {
                navigator.clipboard?.writeText(window.location.href).catch(() => { })
                addToast('Post shared! Link copied to clipboard.', 'success')
            } else {
                addToast('Share removed', 'info')
            }
        } catch (err) {
            addToast(err instanceof Error ? err.message : 'Failed to share', 'error')
        } finally {
            setShareBusy(false)
        }
    }

    const handleDelete = async () => {
        if (!post) return
        if (!confirmDelete) {
            setConfirmDelete(true)
            setTimeout(() => setConfirmDelete(false), 3000)
            return
        }
        try {
            await postsApi.deletePost(post.post_id)
            addToast('Post deleted', 'success')
            navigate('/')
        } catch (err) {
            addToast(err instanceof Error ? err.message : 'Failed to delete post', 'error')
        }
    }

    if (loading) {
        return (
            <div className="max-w-2xl mx-auto space-y-4">
                <SkeletonCard />
            </div>
        )
    }

    if (notFound || !post) {
        return (
            <div className="max-w-2xl mx-auto text-center py-20">
                <p className="text-gray-500 text-lg font-medium">Post not found</p>
                <Link to="/" className="mt-4 inline-block text-blue-600 hover:underline text-sm">
                    ← Back to feed
                </Link>
            </div>
        )
    }

    const authorAvatar = mediaUrl(post.author_picture)
    const postImage = mediaUrl(post.image_url)

    return (
        <div className="max-w-2xl mx-auto space-y-4">
            {/* Back button */}
            <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-blue-600 transition-colors"
            >
                <ArrowLeft className="w-4 h-4" /> Back
            </button>

            {/* Post card (full) */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                {/* Header */}
                <div className="flex items-start justify-between p-5 pb-4">
                    <div className="flex items-center gap-3">
                        <Link to={`/user/${post.author_id}`} aria-label={`View ${post.author_name}'s profile`}>
                            <Avatar className="w-11 h-11 border-2 border-gray-100">
                                {authorAvatar && <AvatarImage src={authorAvatar} alt={post.author_name} className="object-cover" />}
                                <AvatarFallback className="bg-blue-600 text-white font-semibold">
                                    {getInitials(post.author_name)}
                                </AvatarFallback>
                            </Avatar>
                        </Link>
                        <div>
                            <Link
                                to={`/user/${post.author_id}`}
                                className="font-semibold text-gray-900 hover:text-blue-600 transition-colors"
                            >
                                {post.author_name}
                            </Link>
                            <p className="text-xs text-gray-400">{formatDate(post.created_at)}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        {post.category_name && (
                            <span className="bg-blue-50 text-blue-600 text-xs font-medium px-2.5 py-1 rounded-full border border-blue-100">
                                {post.category_name}
                            </span>
                        )}
                        {isOwner && (
                            <div className="flex items-center gap-1">
                                <Link
                                    to={`/edit-post/${post.post_id}`}
                                    className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
                                    aria-label="Edit post"
                                >
                                    <Edit className="w-4 h-4" aria-hidden="true" />
                                </Link>
                                <button
                                    onClick={handleDelete}
                                    className={cn(
                                        'p-1.5 rounded-full transition-colors',
                                        confirmDelete
                                            ? 'text-white bg-red-500 hover:bg-red-600'
                                            : 'text-gray-400 hover:text-red-500 hover:bg-red-50'
                                    )}
                                    aria-label={confirmDelete ? 'Confirm delete post' : 'Delete post'}
                                >
                                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Content */}
                <div className="px-5 pb-4">
                    <h1 className="text-xl font-bold text-gray-900 mb-3 leading-snug">{post.title}</h1>
                    {post.description && (
                        <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">{post.description}</p>
                    )}
                </div>

                {/* Image */}
                {postImage && (
                    <div className="mx-5 mb-4 rounded-xl overflow-hidden">
                        <img src={postImage} alt={post.title} className="w-full max-h-96 object-cover" />
                    </div>
                )}

                {/* Hashtags */}
                {post.hashtags.length > 0 && (
                    <div className="px-5 pb-4 flex flex-wrap gap-2">
                        {post.hashtags.map((tag) => (
                            <span
                                key={tag}
                                className="bg-gray-100 text-gray-500 text-xs px-3 py-1 rounded-full"
                            >
                                #{tag}
                            </span>
                        ))}
                    </div>
                )}

                {/* Action bar */}
                <div className="px-5 py-3 border-t border-gray-100 flex items-center flex-wrap gap-2">
                    <button
                        onClick={handleLike}
                        disabled={likeBusy}
                        aria-label={liked ? 'Unlike post' : 'Like post'}
                        className={cn(
                            'flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-full transition-colors disabled:opacity-60',
                            liked
                                ? 'text-red-500 bg-red-50 hover:bg-red-100'
                                : 'text-gray-500 hover:bg-gray-100 hover:text-red-500'
                        )}
                    >
                        <Heart className={cn('w-4 h-4', liked && 'fill-red-500')} />
                        {likes} {likes === 1 ? 'Like' : 'Likes'}
                    </button>
                    <button
                        onClick={handleShare}
                        disabled={shareBusy}
                        aria-label={shared ? 'Remove share' : 'Share post'}
                        className={cn(
                            'flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-full transition-colors disabled:opacity-60',
                            shared
                                ? 'text-green-600 bg-green-50 hover:bg-green-100'
                                : 'text-gray-500 hover:bg-gray-100 hover:text-green-600'
                        )}
                    >
                        <Share2 className="w-4 h-4" />
                        {shares} {shares === 1 ? 'Share' : 'Shares'}
                    </button>

                    <div className="ml-auto flex items-center gap-1">
                        <a
                            href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent(post.title)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Share on X (Twitter)"
                            className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full text-gray-500 hover:bg-[#1D9BF0]/10 hover:text-[#1D9BF0] transition-colors"
                        >
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.26 5.632 5.905-5.632Zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                            </svg>
                            X
                        </a>
                        <a
                            href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Share on Facebook"
                            className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full text-gray-500 hover:bg-[#1877F2]/10 hover:text-[#1877F2] transition-colors"
                        >
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                            </svg>
                            Facebook
                        </a>
                        <button
                            onClick={() => {
                                navigator.clipboard?.writeText(window.location.href).catch(() => { })
                                addToast('Link copied to clipboard!', 'success')
                            }}
                            aria-label="Copy link to clipboard"
                            className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors"
                        >
                            <Link2 className="w-4 h-4" />
                            Copy Link
                        </button>
                    </div>
                </div>
            </div>

            {/* Comment section */}
            <CommentSection postId={post.post_id} />
        </div>
    )
}
