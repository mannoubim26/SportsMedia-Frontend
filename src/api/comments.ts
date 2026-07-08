import { api } from './client'
import type { Comment } from './types'

export function getComments(postId: number | string): Promise<Comment[]> {
  return api.get<Comment[]>(`/posts/${postId}/comments`)
}

export function addComment(postId: number | string, text: string): Promise<Comment> {
  return api.post<Comment>(`/posts/${postId}/comments`, { text })
}

export function deleteComment(commentId: number | string): Promise<unknown> {
  return api.delete(`/comments/${commentId}`)
}
