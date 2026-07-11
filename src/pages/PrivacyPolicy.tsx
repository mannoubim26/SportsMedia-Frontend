export default function PrivacyPolicy() {
    return (
        <div className="max-w-3xl mx-auto">
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm px-8 py-10 space-y-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Privacy Policy</h1>
                    <p className="text-gray-500 text-sm mt-1">Last updated: July 2026</p>
                </div>

                <section className="space-y-3">
                    <h2 className="text-xl font-semibold text-gray-800">1. Information We Collect</h2>
                    <p className="text-gray-600 leading-relaxed">
                        We collect information you provide directly to us, such as your name, email address, age, and
                        profile picture when you register for an account. We also collect content you post, comments you
                        make, and interactions you have on the platform (likes, shares).
                    </p>
                </section>

                <section className="space-y-3">
                    <h2 className="text-xl font-semibold text-gray-800">2. How We Use Your Information</h2>
                    <p className="text-gray-600 leading-relaxed">
                        We use the information we collect to operate and improve SportsMedia, personalize your
                        experience, communicate with you about your account, and ensure the safety and security of our
                        platform. We do not sell your personal data to third parties.
                    </p>
                </section>

                <section className="space-y-3">
                    <h2 className="text-xl font-semibold text-gray-800">3. Data Storage and Security</h2>
                    <p className="text-gray-600 leading-relaxed">
                        Your data is stored on secure servers. Passwords are hashed and never stored in plain text. We
                        implement industry-standard security measures to protect your information from unauthorized
                        access, disclosure, or misuse.
                    </p>
                </section>

                <section className="space-y-3">
                    <h2 className="text-xl font-semibold text-gray-800">4. Cookies</h2>
                    <p className="text-gray-600 leading-relaxed">
                        We use authentication tokens (stored in your browser's local storage) to keep you logged in. We
                        do not use advertising or tracking cookies.
                    </p>
                </section>

                <section className="space-y-3">
                    <h2 className="text-xl font-semibold text-gray-800">5. Your Rights</h2>
                    <p className="text-gray-600 leading-relaxed">
                        You may access, correct, or delete your personal data at any time through your profile settings.
                        Deleting your account will permanently remove all associated data from our systems.
                    </p>
                </section>

                <section className="space-y-3">
                    <h2 className="text-xl font-semibold text-gray-800">6. Changes to This Policy</h2>
                    <p className="text-gray-600 leading-relaxed">
                        We may update this Privacy Policy from time to time. We will notify you of significant changes
                        by posting the new policy on this page with an updated effective date.
                    </p>
                </section>

                <section className="space-y-3">
                    <h2 className="text-xl font-semibold text-gray-800">7. Contact</h2>
                    <p className="text-gray-600 leading-relaxed">
                        If you have questions about this Privacy Policy, please reach out via our{' '}
                        <a href="/contact" className="text-blue-600 hover:underline">Contact page</a>.
                    </p>
                </section>
            </div>
        </div>
    )
}
