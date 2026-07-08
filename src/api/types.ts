// Shared API/domain types that mirror the backend REST responses.

export interface AuthUser {
  userId: number
  name: string
  email: string
}

export interface AuthResponse {
  token: string
  userId: number
  email: string
  name: string
}

export interface Category {
  category_id: number
  name: string
}

export interface Post {
  post_id: number
  title: string
  description: string | null
  image_url: string | null
  created_at: string
  author_id: number
  author_name: string
  author_picture: string | null
  category_id: number | null
  category_name: string | null
  total_likes: number
  total_comments: number
  total_shares: number
  has_liked: boolean
  has_shared: boolean
  hashtags: string[]
}

export interface Feed {
  posts: Post[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface Comment {
  comment_id: number
  text: string
  created_at: string
  author_id: number
  author_name: string
  author_picture: string | null
}

export interface Profile {
  profile_id: number
  user_id: number
  name: string
  age: number | null
  bio: string | null
  profile_picture: string | null
  email: string
  created_at: string
}

export interface LikeResult {
  liked: boolean
  totalLikes: number
}

export interface ShareResult {
  shared: boolean
  totalShares: number
}

export interface UploadResult {
  url: string
}
