import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from '@tanstack/react-query';
import {
  createPrompt,
  updatePrompt,
  deletePrompt,
  getPrompt,
  getPrompts,
  getAllPrompts,
  toggleFavorite,
  incrementUsageCount,
  duplicatePrompt,
  bulkDeletePrompts,
  bulkMovePrompts,
  bulkFavoritePrompts,
} from '@/services/prompts';
import { ensureTags } from '@/services/tags';
import { useAuth } from '@/context/AuthContext';
import type { PromptFormData, SortOption, Prompt } from '@/types';
import toast from 'react-hot-toast';
import { DocumentSnapshot } from 'firebase/firestore';

export const usePromptsInfinite = (options?: {
  folderId?: string | null;
  favorite?: boolean | null;
  sort?: SortOption;
}) => {
  const { firebaseUser } = useAuth();

  return useInfiniteQuery({
    queryKey: ['prompts', firebaseUser?.uid, options?.folderId, options?.favorite, options?.sort],
    queryFn: async ({ pageParam }) => {
      if (!firebaseUser) throw new Error('Not authenticated');
      return getPrompts(firebaseUser.uid, {
        folderId: options?.folderId,
        favorite: options?.favorite,
        sort: options?.sort,
        lastDoc: pageParam as DocumentSnapshot | null,
      });
    },
    initialPageParam: null as DocumentSnapshot | null,
    getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.lastDoc : undefined),
    enabled: !!firebaseUser,
  });
};

export const useAllPrompts = () => {
  const { firebaseUser } = useAuth();
  return useQuery({
    queryKey: ['allPrompts', firebaseUser?.uid],
    queryFn: () => {
      if (!firebaseUser) throw new Error('Not authenticated');
      return getAllPrompts(firebaseUser.uid);
    },
    enabled: !!firebaseUser,
  });
};

export const usePrompt = (promptId: string | undefined) => {
  return useQuery({
    queryKey: ['prompt', promptId],
    queryFn: () => {
      if (!promptId) throw new Error('No prompt ID');
      return getPrompt(promptId);
    },
    enabled: !!promptId,
  });
};

export const useCreatePrompt = () => {
  const queryClient = useQueryClient();
  const { firebaseUser } = useAuth();

  return useMutation({
    mutationFn: async (data: PromptFormData) => {
      if (!firebaseUser) throw new Error('Not authenticated');
      const id = await createPrompt(firebaseUser.uid, data);
      if (data.tags.length > 0) {
        await ensureTags(firebaseUser.uid, data.tags);
      }
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['prompts'] });
      queryClient.invalidateQueries({ queryKey: ['allPrompts'] });
      queryClient.invalidateQueries({ queryKey: ['tags'] });
      toast.success('Prompt created successfully!');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to create prompt');
    },
  });
};

export const useUpdatePrompt = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Prompt> }) => {
      await updatePrompt(id, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['prompts'] });
      queryClient.invalidateQueries({ queryKey: ['allPrompts'] });
      queryClient.invalidateQueries({ queryKey: ['prompt'] });
      toast.success('Prompt updated!');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to update prompt');
    },
  });
};

export const useDeletePrompt = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deletePrompt,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['prompts'] });
      queryClient.invalidateQueries({ queryKey: ['allPrompts'] });
      toast.success('Prompt deleted!');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to delete prompt');
    },
  });
};

export const useToggleFavorite = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, favorite }: { id: string; favorite: boolean }) => {
      await toggleFavorite(id, favorite);
    },
    onMutate: async ({ id, favorite }) => {
      await queryClient.cancelQueries({ queryKey: ['allPrompts'] });
      const prev = queryClient.getQueryData<Prompt[]>(['allPrompts']);
      queryClient.setQueryData<Prompt[]>(['allPrompts'], (old) =>
        old?.map((p) => (p.id === id ? { ...p, favorite } : p))
      );
      return { prev };
    },
    onError: (_err, _vars, context) => {
      if (context?.prev) {
        queryClient.setQueryData(['allPrompts'], context.prev);
      }
      toast.error('Failed to update favorite');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['prompts'] });
      queryClient.invalidateQueries({ queryKey: ['allPrompts'] });
    },
  });
};

export const useIncrementUsage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: incrementUsageCount,
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['prompts'] });
      queryClient.invalidateQueries({ queryKey: ['allPrompts'] });
    },
  });
};

export const useDuplicatePrompt = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: duplicatePrompt,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['prompts'] });
      queryClient.invalidateQueries({ queryKey: ['allPrompts'] });
      toast.success('Prompt duplicated!');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to duplicate prompt');
    },
  });
};

export const useBulkDelete = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: bulkDeletePrompts,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['prompts'] });
      queryClient.invalidateQueries({ queryKey: ['allPrompts'] });
      toast.success('Prompts deleted!');
    },
  });
};

export const useBulkMove = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ ids, folderId }: { ids: string[]; folderId: string | null }) =>
      bulkMovePrompts(ids, folderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['prompts'] });
      queryClient.invalidateQueries({ queryKey: ['allPrompts'] });
      toast.success('Prompts moved!');
    },
  });
};

export const useBulkFavorite = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ ids, favorite }: { ids: string[]; favorite: boolean }) =>
      bulkFavoritePrompts(ids, favorite),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['prompts'] });
      queryClient.invalidateQueries({ queryKey: ['allPrompts'] });
      toast.success('Prompts updated!');
    },
  });
};
