import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createFolder, updateFolder, deleteFolder, getFolders } from '@/services/folders';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';

export const useFolders = () => {
  const { firebaseUser } = useAuth();

  return useQuery({
    queryKey: ['folders', firebaseUser?.uid],
    queryFn: () => {
      if (!firebaseUser) throw new Error('Not authenticated');
      return getFolders(firebaseUser.uid);
    },
    enabled: !!firebaseUser,
  });
};

export const useCreateFolder = () => {
  const queryClient = useQueryClient();
  const { firebaseUser } = useAuth();

  return useMutation({
    mutationFn: async ({ name, icon, color }: { name: string; icon?: string; color?: string }) => {
      if (!firebaseUser) throw new Error('Not authenticated');
      return createFolder(firebaseUser.uid, name, icon, color);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['folders'] });
      toast.success('Folder created!');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to create folder');
    },
  });
};

export const useUpdateFolder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: { name?: string; icon?: string; color?: string } }) => {
      await updateFolder(id, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['folders'] });
      toast.success('Folder updated!');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to update folder');
    },
  });
};

export const useDeleteFolder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteFolder,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['folders'] });
      queryClient.invalidateQueries({ queryKey: ['prompts'] });
      queryClient.invalidateQueries({ queryKey: ['allPrompts'] });
      toast.success('Folder deleted!');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to delete folder');
    },
  });
};
