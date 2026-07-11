import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { X } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { SkeletonProfile } from '@/components/SkeletonCard'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/contexts/ToastContext'
import * as profileApi from '@/api/profile'
import { getInitials, mediaUrl } from '@/lib/utils'

const MAX_IMAGE_BYTES = 5 * 1024 * 1024

export default function EditProfile() {
    const { updateAuthUser } = useAuth()
    const { addToast } = useToast()
    const navigate = useNavigate()

    const [form, setForm] = useState({ name: '', age: '', bio: '' })
    const [existingPicture, setExistingPicture] = useState<string>('')
    const [pictureFile, setPictureFile] = useState<File | null>(null)
    const [picturePreview, setPicturePreview] = useState<string>('')
    const [loading, setLoading] = useState(false)
    const [fetching, setFetching] = useState(true)
    const [errors, setErrors] = useState<Record<string, string>>({})

    useEffect(() => {
        let active = true
        profileApi
            .getProfile()
            .then((prof) => {
                if (!active) return
                setForm({
                    name: prof.name ?? '',
                    age: prof.age != null ? String(prof.age) : '',
                    bio: prof.bio ?? '',
                })
                setExistingPicture(mediaUrl(prof.profile_picture) ?? '')
            })
            .catch((err) => {
                if (active) addToast(err instanceof Error ? err.message : 'Failed to load profile', 'error')
            })
            .finally(() => {
                if (active) setFetching(false)
            })
        return () => {
            active = false
        }
    }, [addToast])

    useEffect(() => {
        return () => {
            if (picturePreview) URL.revokeObjectURL(picturePreview)
        }
    }, [picturePreview])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
        setErrors((prev) => ({ ...prev, [e.target.name]: '' }))
    }

    const handlePictureChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return
        if (!['image/jpeg', 'image/jpg', 'image/png'].includes(file.type)) {
            setErrors((prev) => ({ ...prev, picture: 'Only JPG, JPEG or PNG images are allowed.' }))
            return
        }
        if (file.size > MAX_IMAGE_BYTES) {
            setErrors((prev) => ({ ...prev, picture: 'Image must be 5 MB or smaller.' }))
            return
        }
        if (picturePreview) URL.revokeObjectURL(picturePreview)
        setPictureFile(file)
        setPicturePreview(URL.createObjectURL(file))
        setErrors((prev) => ({ ...prev, picture: '' }))
    }

    const clearNewPicture = () => {
        if (picturePreview) URL.revokeObjectURL(picturePreview)
        setPictureFile(null)
        setPicturePreview('')
    }

    const validate = () => {
        const errs: Record<string, string> = {}
        if (!form.name.trim()) errs.name = 'Name is required.'
        const age = parseInt(form.age, 10)
        if (form.age && (isNaN(age) || age < 13 || age > 120)) errs.age = 'Enter a valid age (13–120).'
        return errs
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        const errs = validate()
        if (Object.keys(errs).length > 0) { setErrors(errs); return }
        setLoading(true)
        try {
            const updated = await profileApi.updateProfile({
                name: form.name.trim(),
                age: form.age ? parseInt(form.age, 10) : undefined,
                bio: form.bio.trim(),
                profile_picture: pictureFile,
            })
            // Keep the header/session in sync with the new display name.
            updateAuthUser({ name: updated.name })
            addToast('Profile updated successfully!', 'success')
            navigate('/profile')
        } catch (err) {
            addToast(err instanceof Error ? err.message : 'Failed to update profile', 'error')
            setLoading(false)
        }
    }

    if (fetching) {
        return (
            <div className="max-w-lg mx-auto">
                <SkeletonProfile />
            </div>
        )
    }

    const avatarSrc = picturePreview || existingPicture

    return (
        <div className="max-w-lg mx-auto">
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="px-6 py-5 border-b border-gray-100">
                    <h1 className="text-xl font-bold text-gray-900">Edit Profile</h1>
                    <p className="text-sm text-gray-400 mt-0.5">Update your personal information</p>
                </div>

                <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">
                    {/* Avatar preview + upload */}
                    <div className="flex flex-col items-center gap-3 pb-2">
                        <div className="relative">
                            <Avatar className="w-20 h-20 border-4 border-gray-100 shadow">
                                {avatarSrc && <AvatarImage src={avatarSrc} alt={form.name} className="object-cover" />}
                                <AvatarFallback className="bg-blue-600 text-white text-2xl font-bold">
                                    {getInitials(form.name)}
                                </AvatarFallback>
                            </Avatar>
                            {picturePreview && (
                                <button
                                    type="button"
                                    onClick={clearNewPicture}
                                    className="absolute -top-1 -right-1 bg-black/60 hover:bg-black/80 text-white rounded-full p-1 transition-colors"
                                    aria-label="Remove new picture"
                                >
                                    <X className="w-3.5 h-3.5" />
                                </button>
                            )}
                        </div>
                        <label htmlFor="edit-profile-photo" className="text-sm font-medium text-blue-600 hover:text-blue-700 cursor-pointer">
                            Change photo
                            <input
                                id="edit-profile-photo"
                                type="file"
                                accept="image/png,image/jpeg,image/jpg"
                                onChange={handlePictureChange}
                                className="hidden"
                            />
                        </label>
                        {errors.picture && <p className="text-xs text-red-500">{errors.picture}</p>}
                    </div>

                    {/* Name */}
                    <div>
                        <label htmlFor="edit-name" className="block text-sm font-medium text-gray-700 mb-1.5">
                            Full Name <span className="text-red-500">*</span>
                        </label>
                        <input
                            id="edit-name"
                            name="name"
                            type="text"
                            value={form.name}
                            onChange={handleChange}
                            placeholder="Your full name"
                            maxLength={60}
                            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-400 focus:bg-white transition-colors"
                        />
                        {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
                    </div>

                    {/* Age */}
                    <div>
                        <label htmlFor="edit-age" className="block text-sm font-medium text-gray-700 mb-1.5">Age</label>
                        <input
                            id="edit-age"
                            name="age"
                            type="number"
                            value={form.age}
                            onChange={handleChange}
                            min={13}
                            max={120}
                            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-400 focus:bg-white transition-colors"
                        />
                        {errors.age && <p className="text-xs text-red-500 mt-1">{errors.age}</p>}
                    </div>

                    {/* Bio */}
                    <div>
                        <label htmlFor="edit-bio" className="block text-sm font-medium text-gray-700 mb-1.5">
                            Bio <span className="text-gray-400 text-xs">(optional)</span>
                        </label>
                        <textarea
                            id="edit-bio"
                            name="bio"
                            value={form.bio}
                            onChange={handleChange}
                            placeholder="Tell the community about yourself and your favorite sports..."
                            rows={4}
                            maxLength={200}
                            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-400 focus:bg-white transition-colors resize-none"
                        />
                        <p className="text-xs text-gray-400 mt-1 text-right">{form.bio.length}/200</p>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3 pt-2">
                        <button
                            type="button"
                            onClick={() => navigate('/profile')}
                            className="flex-1 border border-gray-200 text-gray-700 font-medium py-3 rounded-xl text-sm hover:bg-gray-50 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-3 rounded-xl text-sm transition-colors"
                        >
                            {loading ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
