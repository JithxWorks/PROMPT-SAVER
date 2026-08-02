import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  Timestamp,
  writeBatch,
  DocumentSnapshot,
  QueryConstraint,
} from 'firebase/firestore';
import { db } from '@/firebase/config';
import type { Prompt, PromptFormData, SortOption } from '@/types';

const PROMPTS_COLLECTION = 'prompts';

export const createPrompt = async (
  userId: string,
  data: PromptFormData
): Promise<string> => {
  const now = Timestamp.now();
  const promptData: Omit<Prompt, 'id'> = {
    userId,
    title: data.title,
    description: data.description,
    content: data.content,
    enhancedContent: '',
    folderId: data.folderId,
    favorite: data.favorite,
    usageCount: 0,
    tags: data.tags,
    createdAt: now,
    updatedAt: now,
    lastUsed: null,
  };

  const docRef = await addDoc(collection(db, PROMPTS_COLLECTION), promptData);
  return docRef.id;
};

export const updatePrompt = async (
  promptId: string,
  data: Partial<Prompt>
): Promise<void> => {
  const promptRef = doc(db, PROMPTS_COLLECTION, promptId);
  await updateDoc(promptRef, {
    ...data,
    updatedAt: Timestamp.now(),
  });
};

export const deletePrompt = async (promptId: string): Promise<void> => {
  const promptRef = doc(db, PROMPTS_COLLECTION, promptId);
  await deleteDoc(promptRef);
};

export const getPrompt = async (promptId: string): Promise<Prompt | null> => {
  const promptRef = doc(db, PROMPTS_COLLECTION, promptId);
  const snap = await getDoc(promptRef);
  if (snap.exists()) {
    return { id: snap.id, ...snap.data() } as Prompt;
  }
  return null;
};

export const getPrompts = async (
  userId: string,
  options?: {
    folderId?: string | null;
    favorite?: boolean | null;
    sort?: SortOption;
    pageSize?: number;
    lastDoc?: DocumentSnapshot | null;
  }
): Promise<{ prompts: Prompt[]; lastDoc: DocumentSnapshot | null; hasMore: boolean }> => {
  const constraints: QueryConstraint[] = [where('userId', '==', userId)];

  if (options?.folderId) {
    constraints.push(where('folderId', '==', options.folderId));
  }

  if (options?.favorite === true) {
    constraints.push(where('favorite', '==', true));
  }

  const sortOption = options?.sort || 'newest';
  switch (sortOption) {
    case 'newest':
      constraints.push(orderBy('createdAt', 'desc'));
      break;
    case 'oldest':
      constraints.push(orderBy('createdAt', 'asc'));
      break;
    case 'most-used':
      constraints.push(orderBy('usageCount', 'desc'));
      break;
    case 'recently-added':
      constraints.push(orderBy('updatedAt', 'desc'));
      break;
    case 'alphabetical':
      constraints.push(orderBy('title', 'asc'));
      break;
  }

  const pageSize = options?.pageSize || 20;
  constraints.push(limit(pageSize + 1));

  if (options?.lastDoc) {
    constraints.push(startAfter(options.lastDoc));
  }

  const q = query(collection(db, PROMPTS_COLLECTION), ...constraints);
  const snap = await getDocs(q);

  const docs = snap.docs;
  const hasMore = docs.length > pageSize;
  const pagedDocs = hasMore ? docs.slice(0, pageSize) : docs;

  const prompts: Prompt[] = pagedDocs.map((d) => ({
    id: d.id,
    ...d.data(),
  })) as Prompt[];

  const lastDocument = pagedDocs.length > 0 ? pagedDocs[pagedDocs.length - 1] : null;

  return { prompts, lastDoc: lastDocument, hasMore };
};

export const getAllPrompts = async (userId: string): Promise<Prompt[]> => {
  const q = query(
    collection(db, PROMPTS_COLLECTION),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() })) as Prompt[];
};

export const toggleFavorite = async (promptId: string, favorite: boolean): Promise<void> => {
  await updatePrompt(promptId, { favorite });
};

export const incrementUsageCount = async (promptId: string): Promise<void> => {
  const prompt = await getPrompt(promptId);
  if (prompt) {
    await updatePrompt(promptId, {
      usageCount: prompt.usageCount + 1,
      lastUsed: Timestamp.now(),
    });
  }
};

export const duplicatePrompt = async (promptId: string): Promise<string> => {
  const prompt = await getPrompt(promptId);
  if (!prompt) throw new Error('Prompt not found');

  const now = Timestamp.now();
  const newPrompt: Omit<Prompt, 'id'> = {
    userId: prompt.userId,
    title: `${prompt.title} (Copy)`,
    description: prompt.description,
    content: prompt.content,
    enhancedContent: prompt.enhancedContent,
    folderId: prompt.folderId,
    favorite: false,
    usageCount: 0,
    tags: prompt.tags,
    createdAt: now,
    updatedAt: now,
    lastUsed: null,
  };

  const docRef = await addDoc(collection(db, PROMPTS_COLLECTION), newPrompt);
  return docRef.id;
};

export const bulkDeletePrompts = async (promptIds: string[]): Promise<void> => {
  const batch = writeBatch(db);
  promptIds.forEach((id) => {
    batch.delete(doc(db, PROMPTS_COLLECTION, id));
  });
  await batch.commit();
};

export const bulkMovePrompts = async (
  promptIds: string[],
  folderId: string | null
): Promise<void> => {
  const batch = writeBatch(db);
  promptIds.forEach((id) => {
    batch.update(doc(db, PROMPTS_COLLECTION, id), { folderId, updatedAt: Timestamp.now() });
  });
  await batch.commit();
};

export const bulkFavoritePrompts = async (
  promptIds: string[],
  favorite: boolean
): Promise<void> => {
  const batch = writeBatch(db);
  promptIds.forEach((id) => {
    batch.update(doc(db, PROMPTS_COLLECTION, id), { favorite, updatedAt: Timestamp.now() });
  });
  await batch.commit();
};

export const exportPrompts = (prompts: Prompt[]): string => {
  const exportData = prompts.map((p) => ({
    title: p.title,
    description: p.description,
    content: p.content,
    enhancedContent: p.enhancedContent,
    tags: p.tags,
    favorite: p.favorite,
  }));
  return JSON.stringify(exportData, null, 2);
};

export const parseImportedPrompts = (jsonString: string): PromptFormData[] => {
  const data = JSON.parse(jsonString);
  if (!Array.isArray(data)) throw new Error('Invalid format');
  return data.map((item: Record<string, unknown>) => ({
    title: String(item.title || ''),
    description: String(item.description || ''),
    content: String(item.content || ''),
    folderId: null,
    tags: Array.isArray(item.tags) ? item.tags.map(String) : [],
    favorite: Boolean(item.favorite),
  }));
};
