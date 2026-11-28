export interface AuthResponse {
  userId: string;
  fullName: string;
  email: string;
  token: string;
  expiresAt: string;
}

export interface NoteInput {
  title: string;
  content: string;
  color: string;
  categoryId: number | null;
}

export interface Note extends NoteInput {
  id: number;
  isPinned: boolean;
  isArchived: boolean;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string | null;
  deletedAt: string | null;
  categoryName: string | null;
}

export interface Category {
  id: number;
  name: string;
}

export type NoteStatus =
  'active' | 'pinned' | 'archived' | 'trash';