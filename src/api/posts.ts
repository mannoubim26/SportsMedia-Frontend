import { api } from './client'
import type { Feed, Post, LikeResult, ShareResult } from './types'

export interface PostInput {
  title: string
  description?: string
  category_id?: number | null
  hashtags?: string // comma-separated, e.g. "football,fun"
  image?: File | null
}

function toFormData(input: PostInput): FormData {
  const fd = new FormData()
  fd.append('title', input.title)
  if (input.description !== undefined) fd.append('description', input.description)
  if (input.category_id !== undefined && input.category_id !== null) {
    fd.append('category_id', String(input.category_id))
  }
  if (input.hashtags !== undefined) fd.append('hashtags', input.hashtags)
  if (input.image) fd.append('image', input.image)
  return fd
}

export function getFeed(page = 1, limit = 10): Promise<Feed> {
  return api.get<Feed>(`/posts?page=${page}&limit=${limit}`)
}

export function getByHashtag(hashtag: string, page = 1, limit = 10): Promise<Feed> {
  return api.get<Feed>(`/posts?page=${page}&limit=${limit}&hashtag=${encodeURIComponent(hashtag)}`)
}

export function getPost(id: number | string): Promise<Post> {
  return api.get<Post>(`/posts/${id}`)
}

export function createPost(input: PostInput): Promise<Post> {
  return api.post<Post>('/posts', toFormData(input))
}

export function updatePost(id: number | string, input: PostInput): Promise<Post> {
  return api.put<Post>(`/posts/${id}`, toFormData(input))
}

export function deletePost(id: number | string): Promise<unknown> {
  return api.delete(`/posts/${id}`)
}

export function toggleLike(id: number | string): Promise<LikeResult> {
  return api.post<LikeResult>(`/posts/${id}/like`)
}

export function toggleShare(id: number | string): Promise<ShareResult> {
  return api.post<ShareResult>(`/posts/${id}/share`)
}
