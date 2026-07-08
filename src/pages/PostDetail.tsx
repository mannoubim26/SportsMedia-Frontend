import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Heart, Share2, Edit, Trash2 } from 'lucide-react'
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
                        <Avatar className="w-11 h-11 border-2 border-gray-100">
                            {authorAvatar && <AvatarImage src={authorAvatar} alt={post.author_name} className="object-cover" />}
                            <AvatarFallback className="bg-blue-600 text-white font-semibold">
                                {getInitials(post.author_name)}
                            </AvatarFallback>
                        </Avatar>
                        <div>
                            <p className="font-semibold text-gray-900">{post.author_name}</p>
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
                                    title="Edit post"
                                >
                                    <Edit className="w-4 h-4" />
                                </Link>
                                <button
                                    onClick={handleDelete}
                                    className={cn(
                                        'p-1.5 rounded-full transition-colors',
                                        confirmDelete
                                            ? 'text-white bg-red-500 hover:bg-red-600'
                                            : 'text-gray-400 hover:text-red-500 hover:bg-red-50'
                                    )}
                                    title={confirmDelete ? 'Click again to confirm' : 'Delete post'}
                                >
                                    <Trash2 className="w-4 h-4" />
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
                <div className="px-5 py-3 border-t border-gray-100 flex items-center gap-2">
                    <button
                        onClick={handleLike}
                        disabled={likeBusy}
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
                </div>
            </div>

            {/* Comment section */}
            <CommentSection postId={post.post_id} />
        </div>
    )
}
