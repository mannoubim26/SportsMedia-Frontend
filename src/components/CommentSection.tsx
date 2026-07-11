import { useEffect, useState } from 'react'
import { Send, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { SkeletonComment } from '@/components/SkeletonCard'
import type { Comment } from '@/api/types'
import * as commentsApi from '@/api/comments'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/contexts/ToastContext'
import { formatDate, getInitials, mediaUrl } from '@/lib/utils'

interface CommentSectionProps {
    postId: number
    onCountChange?: (count: number) => void
}

export function CommentSection({ postId, onCountChange }: CommentSectionProps) {
    const { currentUser, isAuthenticated } = useAuth()
    const { addToast } = useToast()
    const [comments, setComments] = useState<Comment[]>([])
    const [loading, setLoading] = useState(true)
    const [text, setText] = useState('')
    const [submitting, setSubmitting] = useState(false)

    useEffect(() => {
        let active = true
        setLoading(true)
        commentsApi
            .getComments(postId)
            .then((data) => {
                if (!active) return
                setComments(data)
                onCountChange?.(data.length)
            })
            .catch((err) => {
                if (!active) return
                addToast(err instanceof Error ? err.message : 'Failed to load comments', 'error')
            })
            .finally(() => {
                if (active) setLoading(false)
            })
        return () => {
            active = false
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [postId])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!text.trim() || submitting) return
        setSubmitting(true)
        const optimisticText = text.trim()
        try {
            const created = await commentsApi.addComment(postId, optimisticText)
            // Enrich with current user data in case the API doesn't return author fields
            const enriched = {
                ...created,
                author_name: created.author_name || currentUser?.name || 'You',
                author_picture: created.author_picture ?? null,
                text: created.text || optimisticText,
            }
            setComments((prev) => {
                const next = [...prev, enriched]
                onCountChange?.(next.length)
                return next
            })
            addToast('Comment added!', 'success')
            setText('')
        } catch (err) {
            addToast(err instanceof Error ? err.message : 'Failed to add comment', 'error')
        } finally {
            setSubmitting(false)
        }
    }

    const handleDelete = async (commentId: number) => {
        try {
            await commentsApi.deleteComment(commentId)
            setComments((prev) => {
                const next = prev.filter((c) => c.comment_id !== commentId)
                onCountChange?.(next.length)
                return next
            })
            addToast('Comment deleted', 'success')
        } catch (err) {
            addToast(err instanceof Error ? err.message : 'Failed to delete comment', 'error')
        }
    }

    return (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100">
                <h3 className="font-semibold text-gray-900">Comments ({comments.length})</h3>
            </div>

            {/* Comments list */}
            <div className="px-4 py-3 space-y-4 max-h-96 overflow-y-auto">
                {loading ? (
                    <>
                        <SkeletonComment />
                        <SkeletonComment />
                        <SkeletonComment />
                    </>
                ) : comments.length === 0 ? (
                    <p className="text-center text-gray-400 text-sm py-6">
                        No comments yet. Be the first to comment!
                    </p>
                ) : (
                    comments.map((comment) => {
                        const avatar = mediaUrl(comment.author_picture)
                        const isCommentOwner = currentUser?.userId === comment.author_id
                        return (
                            <div key={comment.comment_id} className="flex gap-3 group">
                                <Link to={`/user/${comment.author_id}`} aria-label={`View ${comment.author_name}'s profile`}>
                                    <Avatar className="w-8 h-8 shrink-0 border border-gray-100">
                                        {avatar && <AvatarImage src={avatar} alt={comment.author_name} className="object-cover" />}
                                        <AvatarFallback className="bg-green-500 text-white text-xs font-semibold">
                                            {getInitials(comment.author_name)}
                                        </AvatarFallback>
                                    </Avatar>
                                </Link>
                                <div className="flex-1 min-w-0">
                                    <div className="bg-gray-50 rounded-2xl rounded-tl-none px-3 py-2">
                                        <div className="flex items-center justify-between gap-2">
                                            <Link
                                                to={`/user/${comment.author_id}`}
                                                className="text-xs font-semibold text-gray-900 mb-0.5 hover:text-blue-600 transition-colors"
                                            >
                                                {comment.author_name}
                                            </Link>
                                            {isCommentOwner && (
                                                <button
                                                    onClick={() => handleDelete(comment.comment_id)}
                                                    className="text-gray-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                                                    aria-label="Delete comment"
                                                    title="Delete comment"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            )}
                                        </div>
                                        <p className="text-sm text-gray-600 break-words">{comment.text}</p>
                                    </div>
                                    <p className="text-xs text-gray-400 mt-1 ml-1">{formatDate(comment.created_at)}</p>
                                </div>
                            </div>
                        )
                    })
                )}
            </div>

            {/* Comment input */}
            <div className="px-4 py-3 border-t border-gray-100">
                {isAuthenticated ? (
                    <form onSubmit={handleSubmit} className="flex gap-2 items-center">
                        <Avatar className="w-8 h-8 shrink-0 border border-gray-100">
                            <AvatarFallback className="bg-blue-600 text-white text-xs font-semibold">
                                {getInitials(currentUser?.name)}
                            </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 flex gap-2">
                            <label htmlFor={`comment-input-${postId}`} className="sr-only">Write a comment</label>
                            <input
                                id={`comment-input-${postId}`}
                                type="text"
                                value={text}
                                onChange={(e) => setText(e.target.value)}
                                placeholder="Write a comment..."
                                maxLength={500}
                                className="flex-1 bg-gray-100 rounded-full px-4 py-2 text-sm text-gray-900 placeholder-gray-400 border border-transparent focus:outline-none focus:border-blue-300 focus:bg-white transition-colors"
                            />
                            <button
                                type="submit"
                                disabled={!text.trim() || submitting}
                                className="w-9 h-9 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white rounded-full flex items-center justify-center transition-colors shrink-0"
                                aria-label="Send comment"
                            >
                                <Send className="w-4 h-4" />
                            </button>
                        </div>
                    </form>
                ) : (
                    <p className="text-center text-sm text-gray-500 py-2">
                        <Link to="/login" className="text-blue-600 font-medium hover:underline">Log in</Link>
                        {' '}to join the conversation.
                    </p>
                )}
            </div>
        </div>
    )
}
