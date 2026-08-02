import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { getTags, deleteTag } from '@/services/tags';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';

export const useTags = () => {
  const { firebaseUser } = useAuth();

  return useQuery({
    queryKey: ['tags', firebaseUser?.uid],
    queryFn: () => {
      if (!firebaseUser) throw new Error('Not authenticated');
      return getTags(firebaseUser.uid);
    },
    enabled: !!firebaseUser,
  });
};

export const useDeleteTag = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteTag,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tags'] });
      toast.success('Tag deleted!');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to delete tag');
    },
  });
};
