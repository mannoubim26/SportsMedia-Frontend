import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Heart, MessageCircle, Share2, MoreVertical, Edit, Trash2 } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { Post } from '@/api/types'
import * as postsApi from '@/api/posts'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/contexts/ToastContext'
import { cn, formatDate, getInitials, mediaUrl } from '@/lib/utils'

interface PostCardProps {
    post: Post
    onDeleted?: (postId: number) => void
}

export function PostCard({ post, onDeleted }: PostCardProps) {
    const { currentUser, isAuthenticated } = useAuth()
    const { addToast } = useToast()
    const navigate = useNavigate()
    const [confirmDelete, setConfirmDelete] = useState(false)

    const [liked, setLiked] = useState(post.has_liked)
    const [likes, setLikes] = useState(post.total_likes)
    const [shared, setShared] = useState(post.has_shared)
    const [shares, setShares] = useState(post.total_shares)
    const [likeBusy, setLikeBusy] = useState(false)
    const [shareBusy, setShareBusy] = useState(false)
    const [deleting, setDeleting] = useState(false)

    const isOwner = currentUser?.userId === post.author_id
    const authorAvatar = mediaUrl(post.author_picture)
    const postImage = mediaUrl(post.image_url)

    const handleLike = async () => {
        if (!isAuthenticated) { navigate('/login'); return }
        if (likeBusy) return
        setLikeBusy(true)
        const prevLiked = liked
        const prevLikes = likes
        // Optimistic update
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
        if (shareBusy) return
        setShareBusy(true)
        try {
            const res = await postsApi.toggleShare(post.post_id)
            setShared(res.shared)
            setShares(res.totalShares)
            if (res.shared) {
                navigator.clipboard?.writeText(window.location.origin + `/post/${post.post_id}`).catch(() => { })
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
        if (!confirmDelete) {
            setConfirmDelete(true)
            setTimeout(() => setConfirmDelete(false), 3000)
            return
        }
        if (deleting) return
        setDeleting(true)
        try {
            await postsApi.deletePost(post.post_id)
            addToast('Post deleted successfully', 'success')
            onDeleted?.(post.post_id)
        } catch (err) {
            addToast(err instanceof Error ? err.message : 'Failed to delete post', 'error')
            setDeleting(false)
        }
    }

    return (
        <article className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            {/* Header */}
            <div className="flex items-start justify-between p-4 pb-3">
                <div className="flex items-center gap-3">
                    <Link to={`/user/${post.author_id}`} aria-label={`View ${post.author_name}'s profile`}>
                        <Avatar className="w-10 h-10 border-2 border-gray-100">
                            {authorAvatar && <AvatarImage src={authorAvatar} alt={post.author_name} className="object-cover" />}
                            <AvatarFallback className="bg-blue-600 text-white text-sm font-semibold">
                                {getInitials(post.author_name)}
                            </AvatarFallback>
                        </Avatar>
                    </Link>
                    <div>
                        <Link
                            to={`/user/${post.author_id}`}
                            className="font-semibold text-gray-900 text-sm leading-tight hover:text-blue-600 transition-colors"
                        >
                            {post.author_name}
                        </Link>
                        <p className="text-xs text-gray-400 mt-0.5">{formatDate(post.created_at)}</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    {post.category_name && (
                        <span className="bg-blue-50 text-blue-600 text-xs font-medium px-2.5 py-1 rounded-full border border-blue-100">
                            {post.category_name}
                        </span>
                    )}
                    {isOwner && (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button
                                    className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
                                    aria-label="Post options"
                                >
                                    <MoreVertical className="w-4 h-4" aria-hidden="true" />
                                </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem asChild>
                                    <Link to={`/edit-post/${post.post_id}`} className="cursor-pointer flex items-center gap-2">
                                        <Edit className="w-4 h-4" /> Edit Post
                                    </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                    onClick={handleDelete}
                                    onSelect={(e) => { if (!confirmDelete) e.preventDefault() }}
                                    className={cn(
                                        'cursor-pointer flex items-center gap-2',
                                        confirmDelete
                                            ? 'text-red-600 focus:text-red-600 bg-red-50'
                                            : 'text-red-500 focus:text-red-500'
                                    )}
                                >
                                    <Trash2 className="w-4 h-4" />
                                    {confirmDelete ? 'Click again to confirm' : 'Delete Post'}
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    )}
                </div>
            </div>

            {/* Post content */}
            <div className="px-4 pb-3">
                <Link to={`/post/${post.post_id}`} className="group">
                    <h3 className="font-semibold text-gray-900 mb-1.5 group-hover:text-blue-600 transition-colors leading-snug">
                        {post.title}
                    </h3>
                    {post.description && (
                        <p className="text-gray-500 text-sm leading-relaxed line-clamp-3">{post.description}</p>
                    )}
                </Link>
            </div>

            {/* Image */}
            {postImage && (
                <Link to={`/post/${post.post_id}`}>
                    <div className="overflow-hidden mx-4 mb-3 rounded-xl">
                        <img
                            src={postImage}
                            alt={post.title}
                            className="w-full h-56 object-cover hover:scale-105 transition-transform duration-300"
                            loading="lazy"
                        />
                    </div>
                </Link>
            )}

            {/* Hashtags */}
            {post.hashtags.length > 0 && (
                <div className="px-4 pb-3 flex flex-wrap gap-1.5">
                    {post.hashtags.map((tag) => (
                        <span
                            key={tag}
                            className="bg-gray-100 text-gray-500 text-xs px-2.5 py-0.5 rounded-full hover:bg-blue-50 hover:text-blue-600 transition-colors cursor-pointer"
                        >
                            #{tag}
                        </span>
                    ))}
                </div>
            )}

            {/* Action bar */}
            <div className="px-4 py-3 border-t border-gray-100 flex items-center gap-1">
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
                    <Heart className={cn('w-4 h-4', liked && 'fill-red-500')} aria-hidden="true" />
                    <span>{likes}</span>
                </button>
                <Link
                    to={`/post/${post.post_id}`}
                    aria-label={`View ${post.total_comments} comment${post.total_comments !== 1 ? 's' : ''}`}
                    className="flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:bg-gray-100 hover:text-blue-600 px-3 py-1.5 rounded-full transition-colors"
                >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    <span>{post.total_comments}</span>
                </Link>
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
                    <Share2 className="w-4 h-4" aria-hidden="true" />
                    <span>{shares}</span>
                </button>
            </div>
        </article>
    )
}
