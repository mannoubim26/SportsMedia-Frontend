import { useState, useEffect, KeyboardEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { X, ImagePlus } from 'lucide-react'
import { useToast } from '@/contexts/ToastContext'
import * as postsApi from '@/api/posts'
import * as categoriesApi from '@/api/categories'
import type { Category } from '@/api/types'

const MAX_IMAGE_BYTES = 5 * 1024 * 1024

export default function CreatePost() {
    const { addToast } = useToast()
    const navigate = useNavigate()

    const [form, setForm] = useState({
        title: '',
        description: '',
        category_id: '',
    })
    const [categories, setCategories] = useState<Category[]>([])
    const [imageFile, setImageFile] = useState<File | null>(null)
    const [imagePreview, setImagePreview] = useState<string>('')
    const [hashtags, setHashtags] = useState<string[]>([])
    const [tagInput, setTagInput] = useState('')
    const [loading, setLoading] = useState(false)
    const [errors, setErrors] = useState<Record<string, string>>({})

    useEffect(() => {
        categoriesApi
            .getCategories()
            .then(setCategories)
            .catch((err) => addToast(err instanceof Error ? err.message : 'Failed to load categories', 'error'))
    }, [addToast])

    // Revoke object URLs to avoid memory leaks.
    useEffect(() => {
        return () => {
            if (imagePreview) URL.revokeObjectURL(imagePreview)
        }
    }, [imagePreview])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
        setErrors((prev) => ({ ...prev, [e.target.name]: '' }))
    }

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return
        if (!['image/jpeg', 'image/jpg', 'image/png'].includes(file.type)) {
            setErrors((prev) => ({ ...prev, image: 'Only JPG, JPEG or PNG images are allowed.' }))
            return
        }
        if (file.size > MAX_IMAGE_BYTES) {
            setErrors((prev) => ({ ...prev, image: 'Image must be 5 MB or smaller.' }))
            return
        }
        if (imagePreview) URL.revokeObjectURL(imagePreview)
        setImageFile(file)
        setImagePreview(URL.createObjectURL(file))
        setErrors((prev) => ({ ...prev, image: '' }))
    }

    const removeImage = () => {
        if (imagePreview) URL.revokeObjectURL(imagePreview)
        setImageFile(null)
        setImagePreview('')
    }

    const handleTagKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault()
            const tag = tagInput.trim().replace(/^#/, '').toLowerCase()
            if (tag && !hashtags.includes(tag) && hashtags.length < 10) {
                setHashtags((prev) => [...prev, tag])
            }
            setTagInput('')
        }
        if (e.key === 'Backspace' && !tagInput && hashtags.length > 0) {
            setHashtags((prev) => prev.slice(0, -1))
        }
    }

    const removeTag = (tag: string) => {
        setHashtags((prev) => prev.filter((t) => t !== tag))
    }

    const validate = () => {
        const errs: Record<string, string> = {}
        if (!form.title.trim()) errs.title = 'Title is required.'
        if (!form.category_id) errs.category_id = 'Please select a category.'
        return errs
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        const errs = validate()
        if (Object.keys(errs).length > 0) {
            setErrors(errs)
            return
        }
        setLoading(true)
        try {
            const post = await postsApi.createPost({
                title: form.title.trim(),
                description: form.description.trim(),
                category_id: form.category_id ? Number(form.category_id) : null,
                hashtags: hashtags.join(','),
                image: imageFile,
            })
            addToast('Post published successfully! 🎉', 'success')
            navigate(`/post/${post.post_id}`)
        } catch (err) {
            addToast(err instanceof Error ? err.message : 'Failed to publish post', 'error')
            setLoading(false)
        }
    }

    return (
        <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="px-6 py-5 border-b border-gray-100">
                    <h1 className="text-xl font-bold text-gray-900">Create Post</h1>
                    <p className="text-sm text-gray-400 mt-0.5">Share your sports moment with the community</p>
                </div>

                <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">
                    {/* Title */}
                    <div>
                        <label htmlFor="post-title" className="block text-sm font-medium text-gray-700 mb-1.5">
                            Title <span className="text-red-500">*</span>
                        </label>
                        <input
                            id="post-title"
                            name="title"
                            type="text"
                            value={form.title}
                            onChange={handleChange}
                            placeholder="What's happening in your sports world?"
                            maxLength={120}
                            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-400 focus:bg-white transition-colors"
                        />
                        {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title}</p>}
                    </div>

                    {/* Description */}
                    <div>
                        <label htmlFor="post-description" className="block text-sm font-medium text-gray-700 mb-1.5">
                            Description <span className="text-gray-400 text-xs">(optional)</span>
                        </label>
                        <textarea
                            id="post-description"
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            placeholder="Tell your story..."
                            rows={5}
                            maxLength={2000}
                            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-400 focus:bg-white transition-colors resize-none"
                        />
                    </div>

                    {/* Category */}
                    <div>
                        <label htmlFor="post-category" className="block text-sm font-medium text-gray-700 mb-1.5">
                            Category <span className="text-red-500">*</span>
                        </label>
                        <select
                            id="post-category"
                            name="category_id"
                            value={form.category_id}
                            onChange={handleChange}
                            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-900 focus:outline-none focus:border-blue-400 focus:bg-white transition-colors"
                        >
                            <option value="">Select a sport category...</option>
                            {categories.map((cat) => (
                                <option key={cat.category_id} value={cat.category_id}>{cat.name}</option>
                            ))}
                        </select>
                        {errors.category_id && <p className="text-xs text-red-500 mt-1">{errors.category_id}</p>}
                    </div>

                    {/* Image upload */}
                    <div>
                        <label htmlFor="post-image" className="block text-sm font-medium text-gray-700 mb-1.5">
                            <ImagePlus className="inline w-4 h-4 mr-1" aria-hidden="true" />
                            Image <span className="text-gray-400 text-xs">(optional, JPG/PNG, max 5 MB)</span>
                        </label>
                        <input
                            id="post-image"
                            type="file"
                            accept="image/png,image/jpeg,image/jpg"
                            onChange={handleImageChange}
                            className="block w-full text-sm text-gray-600 file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
                        />
                        {errors.image && <p className="text-xs text-red-500 mt-1">{errors.image}</p>}
                        {imagePreview && (
                            <div className="relative mt-2">
                                <img
                                    src={imagePreview}
                                    alt="Preview"
                                    className="w-full h-40 object-cover rounded-xl border border-gray-200"
                                />
                                <button
                                    type="button"
                                    onClick={removeImage}
                                    className="absolute top-2 right-2 bg-black/50 hover:bg-black/70 text-white rounded-full p-1 transition-colors"
                                    aria-label="Remove image"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Hashtags */}
                    <div>
                        <label htmlFor="post-hashtags" className="block text-sm font-medium text-gray-700 mb-1.5">
                            Hashtags <span className="text-gray-400 text-xs">(press Enter or comma to add)</span>
                        </label>
                        <div className="flex flex-wrap gap-1.5 p-2.5 bg-gray-50 border border-gray-200 rounded-xl focus-within:border-blue-400 focus-within:bg-white transition-colors min-h-[44px]">
                            {hashtags.map((tag) => (
                                <span
                                    key={tag}
                                    className="flex items-center gap-1 bg-blue-50 text-blue-700 text-xs font-medium px-2.5 py-1 rounded-full"
                                >
                                    #{tag}
                                    <button
                                        type="button"
                                        onClick={() => removeTag(tag)}
                                        className="hover:text-red-500 transition-colors"
                                        aria-label={`Remove tag ${tag}`}
                                    >
                                        <X className="w-3 h-3" />
                                    </button>
                                </span>
                            ))}
                            <input
                                id="post-hashtags"
                                type="text"
                                value={tagInput}
                                onChange={(e) => setTagInput(e.target.value)}
                                onKeyDown={handleTagKeyDown}
                                placeholder={hashtags.length === 0 ? 'football, running, gym...' : ''}
                                className="flex-1 min-w-[120px] bg-transparent outline-none text-sm text-gray-900 placeholder-gray-400"
                            />
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3 pt-2">
                        <button
                            type="button"
                            onClick={() => navigate(-1)}
                            className="flex-1 border border-gray-200 text-gray-700 font-medium py-3 rounded-xl text-sm hover:bg-gray-50 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-3 rounded-xl text-sm transition-colors"
                        >
                            {loading ? 'Publishing...' : 'Publish Post'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
