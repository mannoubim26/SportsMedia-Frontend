import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Calendar, MapPin } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { PostCard } from '@/components/PostCard'
import { EmptyState } from '@/components/EmptyState'
import { SkeletonCard, SkeletonProfile } from '@/components/SkeletonCard'
import { useToast } from '@/contexts/ToastContext'
import * as profileApi from '@/api/profile'
import * as postsApi from '@/api/posts'
import type { Profile, Post } from '@/api/types'
import { getInitials, mediaUrl } from '@/lib/utils'

const FEED_LIMIT = 100

export default function PublicProfile() {
    const { userId } = useParams<{ userId: string }>()
    const { addToast } = useToast()

    const [profile, setProfile] = useState<Profile | null>(null)
    const [posts, setPosts] = useState<Post[]>([])
    const [loading, setLoading] = useState(true)
    const [notFound, setNotFound] = useState(false)

    useEffect(() => {
        if (!userId) return
        let active = true
        setLoading(true)
        setNotFound(false)
        Promise.all([
            profileApi.getPublicProfile(userId),
            postsApi.getFeed(1, FEED_LIMIT),
        ])
            .then(([prof, feed]) => {
                if (!active) return
                setProfile(prof)
                setPosts(feed.posts.filter((p) => p.author_id === prof.user_id))
            })
            .catch((err) => {
                if (!active) return
                const msg = err instanceof Error ? err.message : 'Failed to load profile'
                if (msg.includes('404') || msg.includes('not found')) {
                    setNotFound(true)
                } else {
                    addToast(msg, 'error')
                    setNotFound(true)
                }
            })
            .finally(() => {
                if (active) setLoading(false)
            })
        return () => {
            active = false
        }
    }, [userId, addToast])

    if (loading) {
        return (
            <div className="max-w-2xl mx-auto space-y-6">
                <SkeletonProfile />
                <SkeletonCard />
            </div>
        )
    }

    if (notFound || !profile) {
        return (
            <div className="max-w-2xl mx-auto text-center py-20">
                <p className="text-gray-500 text-lg font-medium">User not found</p>
                <Link to="/" className="mt-4 inline-block text-blue-600 hover:underline text-sm">
                    ← Back to feed
                </Link>
            </div>
        )
    }

    const avatar = mediaUrl(profile.profile_picture)
    const totalLikes = posts.reduce((sum, p) => sum + p.total_likes, 0)

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            {/* Profile header */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="h-24 bg-gradient-to-r from-blue-600 to-green-500" />

                <div className="px-6 pb-6">
                    <div className="flex items-end justify-between -mt-12 mb-4">
                        <Avatar className="w-24 h-24 border-4 border-white shadow-md">
                            {avatar && <AvatarImage src={avatar} alt={profile.name} className="object-cover" />}
                            <AvatarFallback className="bg-blue-600 text-white text-3xl font-bold">
                                {getInitials(profile.name)}
                            </AvatarFallback>
                        </Avatar>
                    </div>

                    <div>
                        <h1 className="text-xl font-bold text-gray-900">{profile.name}</h1>
                        <div className="flex items-center gap-3 mt-1 text-sm text-gray-400">
                            {profile.age != null && (
                                <span className="flex items-center gap-1">
                                    <Calendar className="w-3.5 h-3.5" aria-hidden="true" /> Age {profile.age}
                                </span>
                            )}
                            <span className="flex items-center gap-1">
                                <MapPin className="w-3.5 h-3.5" aria-hidden="true" /> Sports Community
                            </span>
                        </div>
                        {profile.bio && (
                            <p className="mt-3 text-gray-600 text-sm leading-relaxed">{profile.bio}</p>
                        )}
                        <div className="flex gap-6 mt-4 pt-4 border-t border-gray-100">
                            <div className="text-center">
                                <p className="text-lg font-bold text-gray-900">{posts.length}</p>
                                <p className="text-xs text-gray-400">Posts</p>
                            </div>
                            <div className="text-center">
                                <p className="text-lg font-bold text-gray-900">{totalLikes}</p>
                                <p className="text-xs text-gray-400">Total Likes</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Posts */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="px-5 py-3.5 border-b border-gray-100">
                    <h2 className="font-semibold text-gray-900">Posts by {profile.name}</h2>
                </div>
            </div>

            {posts.length === 0 ? (
                <EmptyState
                    title="No posts yet"
                    message={`${profile.name} hasn't posted anything yet.`}
                    showCreateButton={false}
                />
            ) : (
                <div className="space-y-4">
                    {posts.map((post) => (
                        <PostCard key={post.post_id} post={post} />
                    ))}
                </div>
            )}
        </div>
    )
}
