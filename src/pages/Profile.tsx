import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Edit2, Trash2, MapPin, Calendar } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { PostCard } from '@/components/PostCard'
import { EmptyState } from '@/components/EmptyState'
import { SkeletonCard, SkeletonProfile } from '@/components/SkeletonCard'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/contexts/ToastContext'
import * as profileApi from '@/api/profile'
import * as postsApi from '@/api/posts'
import type { Profile as ProfileType, Post } from '@/api/types'
import { getInitials, mediaUrl } from '@/lib/utils'

// The API has no "posts by user" endpoint, so we pull a page of the feed and
// filter client-side to populate the "My Posts" and "Liked" tabs.
const FEED_LIMIT = 100

export default function Profile() {
    const { currentUser, clearAuth } = useAuth()
    const { addToast } = useToast()
    const navigate = useNavigate()

    const [profile, setProfile] = useState<ProfileType | null>(null)
    const [myPosts, setMyPosts] = useState<Post[]>([])
    const [likedPosts, setLikedPosts] = useState<Post[]>([])
    const [loading, setLoading] = useState(true)
    const [activeTab, setActiveTab] = useState<'posts' | 'liked'>('posts')
    const [confirmDelete, setConfirmDelete] = useState(false)
    const [deleting, setDeleting] = useState(false)

    useEffect(() => {
        let active = true
        setLoading(true)
        Promise.all([profileApi.getProfile(), postsApi.getFeed(1, FEED_LIMIT)])
            .then(([prof, feed]) => {
                if (!active) return
                setProfile(prof)
                setMyPosts(feed.posts.filter((p) => p.author_id === prof.user_id))
                setLikedPosts(feed.posts.filter((p) => p.has_liked))
            })
            .catch((err) => {
                if (active) addToast(err instanceof Error ? err.message : 'Failed to load profile', 'error')
            })
            .finally(() => {
                if (active) setLoading(false)
            })
        return () => {
            active = false
        }
    }, [addToast])

    const handleDeleted = (postId: number) => {
        setMyPosts((prev) => prev.filter((p) => p.post_id !== postId))
        setLikedPosts((prev) => prev.filter((p) => p.post_id !== postId))
    }

    const handleDeleteProfile = async () => {
        if (!confirmDelete) {
            setConfirmDelete(true)
            setTimeout(() => setConfirmDelete(false), 4000)
            return
        }
        if (deleting) return
        setDeleting(true)
        try {
            await profileApi.deleteProfile()
            clearAuth()
            addToast('Account deleted. Goodbye!', 'info')
            navigate('/login', { replace: true })
        } catch (err) {
            addToast(err instanceof Error ? err.message : 'Failed to delete account', 'error')
            setDeleting(false)
        }
    }

    if (loading) {
        return (
            <div className="max-w-2xl mx-auto space-y-6">
                <SkeletonProfile />
                <SkeletonCard />
            </div>
        )
    }

    if (!profile) return null

    const activePosts = activeTab === 'posts' ? myPosts : likedPosts
    const totalLikes = myPosts.reduce((sum, p) => sum + p.total_likes, 0)
    const avatar = mediaUrl(profile.profile_picture)
    const displayName = profile.name || currentUser?.name || ''

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            {/* Profile header */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                {/* Cover gradient */}
                <div className="h-24 bg-gradient-to-r from-blue-600 to-green-500" />

                <div className="px-6 pb-6">
                    <div className="flex items-end justify-between -mt-12 mb-4">
                        <Avatar className="w-24 h-24 border-4 border-white shadow-md">
                            {avatar && <AvatarImage src={avatar} alt={displayName} className="object-cover" />}
                            <AvatarFallback className="bg-blue-600 text-white text-3xl font-bold">
                                {getInitials(displayName)}
                            </AvatarFallback>
                        </Avatar>
                        <div className="flex items-center gap-2 pb-1">
                            <Link
                                to="/profile/edit"
                                className="flex items-center gap-1.5 border border-gray-200 text-gray-700 hover:border-blue-300 hover:text-blue-600 text-sm font-medium px-4 py-2 rounded-full transition-colors"
                            >
                                <Edit2 className="w-3.5 h-3.5" /> Edit Profile
                            </Link>
                            <button
                                onClick={handleDeleteProfile}
                                disabled={deleting}
                                className={`flex items-center gap-1.5 text-sm font-medium px-4 py-2 rounded-full transition-colors border disabled:opacity-60 ${
                                    confirmDelete
                                        ? 'bg-red-500 text-white border-red-500'
                                        : 'border-gray-200 text-red-500 hover:border-red-300'
                                }`}
                            >
                                <Trash2 className="w-3.5 h-3.5" />
                                {confirmDelete ? 'Confirm?' : 'Delete'}
                            </button>
                        </div>
                    </div>

                    <div>
                        <h1 className="text-xl font-bold text-gray-900">{displayName}</h1>
                        <div className="flex items-center gap-3 mt-1 text-sm text-gray-400">
                            {profile.age != null && (
                                <span className="flex items-center gap-1">
                                    <Calendar className="w-3.5 h-3.5" /> Age {profile.age}
                                </span>
                            )}
                            <span className="flex items-center gap-1">
                                <MapPin className="w-3.5 h-3.5" /> Sports Community
                            </span>
                        </div>
                        {profile.bio && (
                            <p className="mt-3 text-gray-600 text-sm leading-relaxed">{profile.bio}</p>
                        )}
                        <div className="flex gap-6 mt-4 pt-4 border-t border-gray-100">
                            <div className="text-center">
                                <p className="text-lg font-bold text-gray-900">{myPosts.length}</p>
                                <p className="text-xs text-gray-400">Posts</p>
                            </div>
                            <div className="text-center">
                                <p className="text-lg font-bold text-gray-900">{likedPosts.length}</p>
                                <p className="text-xs text-gray-400">Liked</p>
                            </div>
                            <div className="text-center">
                                <p className="text-lg font-bold text-gray-900">{totalLikes}</p>
                                <p className="text-xs text-gray-400">Total Likes</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="flex border-b border-gray-100">
                    {(['posts', 'liked'] as const).map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`flex-1 py-3.5 text-sm font-semibold transition-colors ${
                                activeTab === tab
                                    ? 'text-blue-600 border-b-2 border-blue-600'
                                    : 'text-gray-400 hover:text-gray-600'
                            }`}
                        >
                            {tab === 'posts' ? `My Posts (${myPosts.length})` : `Liked (${likedPosts.length})`}
                        </button>
                    ))}
                </div>
            </div>

            {/* Posts */}
            {activePosts.length === 0 ? (
                <EmptyState
                    title={activeTab === 'posts' ? "You haven't posted yet" : 'No liked posts'}
                    message={
                        activeTab === 'posts'
                            ? 'Share your first sports moment with the community!'
                            : 'Like posts to see them here.'
                    }
                    showCreateButton={activeTab === 'posts'}
                />
            ) : (
                <div className="space-y-4">
                    {activePosts.map((post) => (
                        <PostCard key={post.post_id} post={post} onDeleted={handleDeleted} />
                    ))}
                </div>
            )}
        </div>
    )
}
