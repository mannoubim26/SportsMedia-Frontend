import { Routes, Route } from 'react-router-dom'
import { AppLayout } from './components/app-layout'
import { AuthLayout } from './components/auth-layout'
import { ProtectedRoute } from './components/ProtectedRoute'
import NotMatch from './pages/NotMatch'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import PostDetail from './pages/PostDetail'
import CreatePost from './pages/CreatePost'
import EditPost from './pages/EditPost'
import Profile from './pages/Profile'
import EditProfile from './pages/EditProfile'
import Search from './pages/Search'
import PublicProfile from './pages/PublicProfile'
import PrivacyPolicy from './pages/PrivacyPolicy'
import TermsOfService from './pages/TermsOfService'
import Contact from './pages/Contact'

export default function Router() {
    return (
        <Routes>
            {/* Auth pages — full-page centered layout */}
            <Route element={<AuthLayout />}>
                <Route path="login" element={<Login />} />
                <Route path="register" element={<Register />} />
            </Route>

            {/* Main app — with header & footer */}
            <Route element={<AppLayout />}>
                <Route path="" element={<Home />} />
                <Route path="search" element={<Search />} />
                <Route path="post/:id" element={<PostDetail />} />
                <Route path="user/:userId" element={<PublicProfile />} />
                <Route path="privacy" element={<PrivacyPolicy />} />
                <Route path="terms" element={<TermsOfService />} />
                <Route path="contact" element={<Contact />} />
                <Route
                    path="create-post"
                    element={<ProtectedRoute><CreatePost /></ProtectedRoute>}
                />
                <Route
                    path="edit-post/:id"
                    element={<ProtectedRoute><EditPost /></ProtectedRoute>}
                />
                <Route
                    path="profile"
                    element={<ProtectedRoute><Profile /></ProtectedRoute>}
                />
                <Route
                    path="profile/edit"
                    element={<ProtectedRoute><EditProfile /></ProtectedRoute>}
                />
                <Route path="*" element={<NotMatch />} />
            </Route>
        </Routes>
    )
}
