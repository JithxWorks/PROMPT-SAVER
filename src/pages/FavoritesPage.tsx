import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAllPrompts } from '@/hooks/usePrompts';
import { useFolders } from '@/hooks/useFolders';
import { PromptCard } from '@/components/PromptCard/PromptCard';
import { EmptyState } from '@/components/EmptyState/EmptyState';
import { PromptCardSkeleton } from '@/components/Loading/PromptCardSkeleton';

export const FavoritesPage = () => {
  const navigate = useNavigate();
  const { data: allPrompts, isLoading } = useAllPrompts();
  const { data: folders } = useFolders();

  const favoritePrompts = useMemo(
    () => allPrompts?.filter((p) => p.favorite) || [],
    [allPrompts]
  );

  const getFolderForPrompt = (folderId: string | null) =>
    folders?.find((f) => f.id === folderId) || null;

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl font-bold text-white">⭐ Favorite Prompts</h1>
        <p className="text-sm text-gray-400 mt-1">
          {favoritePrompts.length} favorite prompt{favoritePrompts.length !== 1 ? 's' : ''}
        </p>
      </motion.div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <PromptCardSkeleton key={i} />
          ))}
        </div>
      ) : favoritePrompts.length === 0 ? (
        <EmptyState
          icon="⭐"
          title="No favorites yet"
          description="Star your favorite prompts and they'll appear here."
          action={
            <button
              onClick={() => navigate('/dashboard')}
              className="px-5 py-2.5 bg-purple-500/20 text-purple-300 rounded-xl hover:bg-purple-500/30 transition-colors text-sm font-medium"
            >
              Browse Prompts
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {favoritePrompts.map((prompt, i) => (
            <PromptCard
              key={prompt.id}
              prompt={prompt}
              folder={getFolderForPrompt(prompt.folderId)}
              index={i}
            />
          ))}
        </div>
      )}
    </div>
  );
};
