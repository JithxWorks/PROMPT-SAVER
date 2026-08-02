import {
  collection,
  doc,
  addDoc,
  deleteDoc,
  getDocs,
  query,
  where,
  orderBy,
  updateDoc,
  Timestamp,
} from 'firebase/firestore';
import { db } from '@/firebase/config';
import type { Tag } from '@/types';

const TAGS_COLLECTION = 'tags';

export const createTag = async (userId: string, name: string): Promise<string> => {
  const tagData: Omit<Tag, 'id'> = {
    userId,
    name: name.toLowerCase().trim(),
    usage: 1,
  };
  const docRef = await addDoc(collection(db, TAGS_COLLECTION), tagData);
  return docRef.id;
};

export const getTags = async (userId: string): Promise<Tag[]> => {
  const q = query(
    collection(db, TAGS_COLLECTION),
    where('userId', '==', userId),
    orderBy('usage', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() })) as Tag[];
};

export const incrementTagUsage = async (tagId: string, currentUsage: number): Promise<void> => {
  const tagRef = doc(db, TAGS_COLLECTION, tagId);
  await updateDoc(tagRef, { usage: currentUsage + 1 });
};

export const deleteTag = async (tagId: string): Promise<void> => {
  const tagRef = doc(db, TAGS_COLLECTION, tagId);
  await deleteDoc(tagRef);
};

export const ensureTags = async (userId: string, tagNames: string[]): Promise<void> => {
  const existingTags = await getTags(userId);
  const existingNames = new Set(existingTags.map((t) => t.name));

  for (const name of tagNames) {
    const normalized = name.toLowerCase().trim();
    if (normalized && !existingNames.has(normalized)) {
      await createTag(userId, normalized);
      existingNames.add(normalized);
    } else {
      const existing = existingTags.find((t) => t.name === normalized);
      if (existing) {
        await incrementTagUsage(existing.id, existing.usage);
      }
    }
  }
};

void Timestamp;
