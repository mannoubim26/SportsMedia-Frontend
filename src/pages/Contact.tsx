import { useState } from 'react'
import { Mail, MessageSquare, Send } from 'lucide-react'
import { useToast } from '@/contexts/ToastContext'

export default function Contact() {
    const { addToast } = useToast()
    const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
    const [submitted, setSubmitted] = useState(false)

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
            addToast('Please fill in all required fields.', 'error')
            return
        }
        setSubmitted(true)
        addToast('Message sent! We\'ll get back to you shortly.', 'success')
    }

    if (submitted) {
        return (
            <div className="max-w-2xl mx-auto">
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm px-8 py-16 text-center">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Send className="w-8 h-8 text-green-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Message Sent!</h2>
                    <p className="text-gray-500">Thank you for reaching out. We'll get back to you within 2–3 business days.</p>
                </div>
            </div>
        )
    }

    return (
        <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="px-8 py-6 border-b border-gray-100">
                    <div className="flex items-center gap-3 mb-1">
                        <MessageSquare className="w-6 h-6 text-blue-600" />
                        <h1 className="text-2xl font-bold text-gray-900">Contact Us</h1>
                    </div>
                    <p className="text-gray-500 text-sm">Have a question or feedback? We'd love to hear from you.</p>
                </div>

                <div className="px-8 py-4 bg-blue-50 border-b border-blue-100 flex items-center gap-3">
                    <Mail className="w-4 h-4 text-blue-600 shrink-0" />
                    <p className="text-sm text-blue-700">You can also reach us directly at <strong>support@sportsmedia.example</strong></p>
                </div>

                <form onSubmit={handleSubmit} className="px-8 py-6 space-y-5" noValidate>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                            <label htmlFor="contact-name" className="block text-sm font-medium text-gray-700 mb-1.5">
                                Full Name <span className="text-red-500">*</span>
                            </label>
                            <input
                                id="contact-name"
                                name="name"
                                type="text"
                                value={form.name}
                                onChange={handleChange}
                                placeholder="Alex Johnson"
                                required
                                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-400 focus:bg-white transition-colors"
                            />
                        </div>
                        <div>
                            <label htmlFor="contact-email" className="block text-sm font-medium text-gray-700 mb-1.5">
                                Email <span className="text-red-500">*</span>
                            </label>
                            <input
                                id="contact-email"
                                name="email"
                                type="email"
                                value={form.email}
                                onChange={handleChange}
                                placeholder="you@example.com"
                                required
                                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-400 focus:bg-white transition-colors"
                            />
                        </div>
                    </div>

                    <div>
                        <label htmlFor="contact-subject" className="block text-sm font-medium text-gray-700 mb-1.5">Subject</label>
                        <select
                            id="contact-subject"
                            name="subject"
                            value={form.subject}
                            onChange={handleChange}
                            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-900 focus:outline-none focus:border-blue-400 focus:bg-white transition-colors"
                        >
                            <option value="">Select a subject...</option>
                            <option value="general">General Inquiry</option>
                            <option value="bug">Report a Bug</option>
                            <option value="account">Account Issue</option>
                            <option value="feedback">Feedback / Suggestion</option>
                            <option value="other">Other</option>
                        </select>
                    </div>

                    <div>
                        <label htmlFor="contact-message" className="block text-sm font-medium text-gray-700 mb-1.5">
                            Message <span className="text-red-500">*</span>
                        </label>
                        <textarea
                            id="contact-message"
                            name="message"
                            value={form.message}
                            onChange={handleChange}
                            placeholder="Tell us how we can help..."
                            rows={6}
                            maxLength={2000}
                            required
                            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-400 focus:bg-white transition-colors resize-none"
                        />
                        <p className="text-xs text-gray-400 mt-1 text-right">{form.message.length}/2000</p>
                    </div>

                    <button
                        type="submit"
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl text-sm transition-colors flex items-center justify-center gap-2"
                    >
                        <Send className="w-4 h-4" />
                        Send Message
                    </button>
                </form>
            </div>
        </div>
    )
}
