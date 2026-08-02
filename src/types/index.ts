import { Timestamp } from 'firebase/firestore';

export interface User {
  uid: string;
  name: string;
  email: string;
  photoURL: string;
  createdAt: Timestamp;
  lastLogin: Timestamp;
  theme: 'dark' | 'light';
  settings: UserSettings;
}

export interface UserSettings {
  defaultFolder: string | null;
  promptsPerPage: number;
  enableAnimations: boolean;
  enableKeyboardShortcuts: boolean;
}

export interface Prompt {
  id: string;
  userId: string;
  title: string;
  description: string;
  content: string;
  enhancedContent: string;
  folderId: string | null;
  favorite: boolean;
  usageCount: number;
  tags: string[];
  createdAt: Timestamp;
  updatedAt: Timestamp;
  lastUsed: Timestamp | null;
}

export interface Folder {
  id: string;
  userId: string;
  name: string;
  icon: string;
  color: string;
  createdAt: Timestamp;
}

export interface Tag {
  id: string;
  userId: string;
  name: string;
  usage: number;
}

export interface PromptFormData {
  title: string;
  description: string;
  content: string;
  folderId: string | null;
  tags: string[];
  favorite: boolean;
}

export type SortOption = 'newest' | 'oldest' | 'most-used' | 'recently-added' | 'alphabetical';

export interface FilterState {
  search: string;
  folderId: string | null;
  favorite: boolean | null;
  tags: string[];
  sort: SortOption;
}
