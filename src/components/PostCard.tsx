import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Heart, MessageCircle, Share2, MoreVertical, Edit, Trash2, Copy } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator,
    DropdownMenuLabel,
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
        } catch (err) {
            addToast(err instanceof Error ? err.message : 'Failed to share', 'error')
        } finally {
            setShareBusy(false)
        }
    }

    const postUrl = window.location.origin + `/post/${post.post_id}`

    const handleCopyLink = () => {
        navigator.clipboard?.writeText(postUrl).catch(() => { })
        addToast('Link copied to clipboard!', 'success')
        handleShare()
    }

    const handleTwitterShare = () => {
        window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(postUrl)}&text=${encodeURIComponent(post.title)}`, '_blank', 'noopener,noreferrer')
        handleShare()
    }

    const handleFacebookShare = () => {
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(postUrl)}`, '_blank', 'noopener,noreferrer')
        handleShare()
    }

    const handleWhatsAppShare = () => {
        window.open(`https://wa.me/?text=${encodeURIComponent(post.title + ' ' + postUrl)}`, '_blank', 'noopener,noreferrer')
        handleShare()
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
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button
                            disabled={shareBusy}
                            aria-label="Share post"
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
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start">
                        <DropdownMenuLabel>Share this post</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={handleTwitterShare} className="cursor-pointer flex items-center gap-2">
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.253 5.622 5.911-5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                            Twitter / X
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={handleFacebookShare} className="cursor-pointer flex items-center gap-2">
                            <svg className="w-4 h-4 text-blue-600" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                            Facebook
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={handleWhatsAppShare} className="cursor-pointer flex items-center gap-2">
                            <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                            WhatsApp
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={handleCopyLink} className="cursor-pointer flex items-center gap-2">
                            <Copy className="w-4 h-4 text-gray-500" aria-hidden="true" /> Copy Link
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </article>
    )
}
