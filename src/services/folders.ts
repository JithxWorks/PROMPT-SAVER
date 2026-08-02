import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  query,
  where,
  orderBy,
  Timestamp,
} from 'firebase/firestore';
import { db } from '@/firebase/config';
import type { Folder } from '@/types';

const FOLDERS_COLLECTION = 'folders';

const FOLDER_COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#f43f5e',
  '#f97316', '#eab308', '#22c55e', '#14b8a6',
  '#06b6d4', '#3b82f6',
];

const FOLDER_ICONS = ['📁', '📂', '📋', '📝', '💡', '🚀', '⭐', '🎯', '🔧', '💻'];

export const createFolder = async (
  userId: string,
  name: string,
  icon?: string,
  color?: string
): Promise<string> => {
  const folderData: Omit<Folder, 'id'> = {
    userId,
    name,
    icon: icon || FOLDER_ICONS[Math.floor(Math.random() * FOLDER_ICONS.length)],
    color: color || FOLDER_COLORS[Math.floor(Math.random() * FOLDER_COLORS.length)],
    createdAt: Timestamp.now(),
  };

  const docRef = await addDoc(collection(db, FOLDERS_COLLECTION), folderData);
  return docRef.id;
};

export const updateFolder = async (
  folderId: string,
  data: Partial<Folder>
): Promise<void> => {
  const folderRef = doc(db, FOLDERS_COLLECTION, folderId);
  await updateDoc(folderRef, data);
};

export const deleteFolder = async (folderId: string): Promise<void> => {
  const folderRef = doc(db, FOLDERS_COLLECTION, folderId);
  await deleteDoc(folderRef);
};

export const getFolders = async (userId: string): Promise<Folder[]> => {
  const q = query(
    collection(db, FOLDERS_COLLECTION),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() })) as Folder[];
};

export { FOLDER_COLORS, FOLDER_ICONS };
