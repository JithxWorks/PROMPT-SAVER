import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { PlusIcon, TrashIcon, FolderIcon as FolderMoveIcon, StarIcon } from '@heroicons/react/24/outline';
import { useAllPrompts, useBulkDelete, useBulkMove, useBulkFavorite } from '@/hooks/usePrompts';
import { useFolders } from '@/hooks/useFolders';
import { useTags } from '@/hooks/useTags';
import { PromptCard } from '@/components/PromptCard/PromptCard';
import { SearchBar } from '@/components/SearchBar/SearchBar';
import { EmptyState } from '@/components/EmptyState/EmptyState';
import { PromptCardSkeleton } from '@/components/Loading/PromptCardSkeleton';
import { ConfirmDialog } from '@/components/ConfirmDialog/ConfirmDialog';
import type { FilterState, Prompt } from '@/types';

export const DashboardPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const folderIdParam = searchParams.get('folder');

  const [filters, setFilters] = useState<FilterState>({
    search: '',
    folderId: folderIdParam,
    favorite: null,
    tags: [],
    sort: 'newest',
  });
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showMoveMenu, setShowMoveMenu] = useState(false);
  const moveMenuRef = useRef<HTMLDivElement>(null);

  const { data: allPrompts, isLoading } = useAllPrompts();
  const { data: folders } = useFolders();
  const { data: tags } = useTags();
  const bulkDelete = useBulkDelete();
  const bulkMove = useBulkMove();
  const bulkFavorite = useBulkFavorite();

  useEffect(() => {
    setFilters((f) => ({ ...f, folderId: folderIdParam }));
  }, [folderIdParam]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (moveMenuRef.current && !moveMenuRef.current.contains(e.target as Node)) {
        setShowMoveMenu(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const filteredPrompts = useMemo(() => {
    if (!allPrompts) return [];

    let result = [...allPrompts];

    // Search
    if (filters.search) {
      const query = filters.search.toLowerCase();
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query) ||
          p.content.toLowerCase().includes(query) ||
          p.tags.some((t) => t.toLowerCase().includes(query))
      );
    }

    // Folder
    if (filters.folderId) {
      result = result.filter((p) => p.folderId === filters.folderId);
    }

    // Favorite
    if (filters.favorite) {
      result = result.filter((p) => p.favorite);
    }

    // Tags
    if (filters.tags.length > 0) {
      result = result.filter((p) =>
        filters.tags.some((tag) => p.tags.includes(tag))
      );
    }

    // Sort
    result.sort((a, b) => {
      switch (filters.sort) {
        case 'newest':
          return (b.createdAt?.toDate?.()?.getTime?.() || 0) - (a.createdAt?.toDate?.()?.getTime?.() || 0);
        case 'oldest':
          return (a.createdAt?.toDate?.()?.getTime?.() || 0) - (b.createdAt?.toDate?.()?.getTime?.() || 0);
        case 'most-used':
          return b.usageCount - a.usageCount;
        case 'recently-added':
          return (b.updatedAt?.toDate?.()?.getTime?.() || 0) - (a.updatedAt?.toDate?.()?.getTime?.() || 0);
        case 'alphabetical':
          return a.title.localeCompare(b.title);
        default:
          return 0;
      }
    });

    return result;
  }, [allPrompts, filters]);

  const handleFilterChange = useCallback((updates: Partial<FilterState>) => {
    setFilters((f) => ({ ...f, ...updates }));
  }, []);

  const toggleSelect = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const selectAll = () => {
    if (selectedIds.size === filteredPrompts.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredPrompts.map((p) => p.id)));
    }
  };

  const handleBulkDelete = () => {
    bulkDelete.mutate(Array.from(selectedIds), {
      onSuccess: () => {
        setSelectedIds(new Set());
        setShowDeleteConfirm(false);
      },
    });
  };

  const handleBulkMove = (folderId: string | null) => {
    bulkMove.mutate(
      { ids: Array.from(selectedIds), folderId },
      {
        onSuccess: () => {
          setSelectedIds(new Set());
          setShowMoveMenu(false);
        },
      }
    );
  };

  const handleBulkFavorite = () => {
    bulkFavorite.mutate(
      { ids: Array.from(selectedIds), favorite: true },
      {
        onSuccess: () => setSelectedIds(new Set()),
      }
    );
  };

  const getFolderForPrompt = (prompt: Prompt) =>
    folders?.find((f) => f.id === prompt.folderId) || null;

  const allTagNames = useMemo(() => tags?.map((t) => t.name) || [], [tags]);

  const currentFolder = folders?.find((f) => f.id === filters.folderId);

  // Stats
  const totalPrompts = allPrompts?.length || 0;
  const favCount = allPrompts?.filter((p) => p.favorite).length || 0;
  const totalUsage = allPrompts?.reduce((sum, p) => sum + p.usageCount, 0) || 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">
            {currentFolder ? (
              <span className="flex items-center gap-2">
                <span>{currentFolder.icon}</span>
                {currentFolder.name}
              </span>
            ) : (
              'Dashboard'
            )}
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            {filteredPrompts.length} prompt{filteredPrompts.length !== 1 ? 's' : ''}
            {filters.search && ` matching "${filters.search}"`}
          </p>
        </div>
        <button
          onClick={() => navigate('/prompts/new')}
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white text-sm font-medium rounded-xl transition-all shadow-lg shadow-purple-500/20 hover:shadow-purple-500/30"
        >
          <PlusIcon className="w-4 h-4" />
          New Prompt
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Prompts', value: totalPrompts, emoji: '📝' },
          { label: 'Favorites', value: favCount, emoji: '⭐' },
          { label: 'Folders', value: folders?.length || 0, emoji: '📁' },
          { label: 'Total Usage', value: totalUsage, emoji: '📊' },
        ].map((stat) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/[0.03] backdrop-blur-xl border border-white/[0.06] rounded-2xl p-4"
          >
            <div className="flex items-center gap-2 mb-1">
              <span className="text-lg">{stat.emoji}</span>
              <span className="text-xs text-gray-500">{stat.label}</span>
            </div>
            <p className="text-2xl font-bold text-white">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Search & Filters */}
      <SearchBar
        filters={filters}
        onFilterChange={handleFilterChange}
        folders={folders || []}
        allTags={allTagNames}
      />

      {/* Bulk Actions */}
      <AnimatePresence>
        {selectedIds.size > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex items-center gap-3 p-3 bg-purple-500/10 border border-purple-500/20 rounded-xl"
          >
            <span className="text-sm text-purple-300 font-medium">
              {selectedIds.size} selected
            </span>
            <button
              onClick={selectAll}
              className="text-xs text-purple-400 hover:text-purple-300 transition-colors"
            >
              {selectedIds.size === filteredPrompts.length ? 'Deselect All' : 'Select All'}
            </button>
            <div className="flex-1" />
            <button
              onClick={handleBulkFavorite}
              className="flex items-center gap-1 px-3 py-1.5 bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-300 text-xs font-medium rounded-lg transition-colors"
            >
              <StarIcon className="w-3.5 h-3.5" /> Favorite
            </button>
            <div className="relative" ref={moveMenuRef}>
              <button
                onClick={() => setShowMoveMenu(!showMoveMenu)}
                className="flex items-center gap-1 px-3 py-1.5 bg-blue-500/10 hover:bg-blue-500/20 text-blue-300 text-xs font-medium rounded-lg transition-colors"
              >
                <FolderMoveIcon className="w-3.5 h-3.5" /> Move
              </button>
              {showMoveMenu && (
                <div className="absolute top-full mt-1 right-0 w-48 bg-gray-900 border border-white/10 rounded-xl py-1 shadow-2xl z-20">
                  <button
                    onClick={() => handleBulkMove(null)}
                    className="w-full text-left px-3 py-2 text-sm text-gray-300 hover:bg-white/5"
                  >
                    No Folder
                  </button>
                  {folders?.map((f) => (
                    <button
                      key={f.id}
                      onClick={() => handleBulkMove(f.id)}
                      className="w-full text-left px-3 py-2 text-sm text-gray-300 hover:bg-white/5"
                    >
                      {f.icon} {f.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="flex items-center gap-1 px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-300 text-xs font-medium rounded-lg transition-colors"
            >
              <TrashIcon className="w-3.5 h-3.5" /> Delete
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Prompts Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <PromptCardSkeleton key={i} />
          ))}
        </div>
      ) : filteredPrompts.length === 0 ? (
        <EmptyState
          icon="📝"
          title={filters.search ? 'No matches found' : 'No prompts yet'}
          description={
            filters.search
              ? 'Try adjusting your search or filters'
              : 'Create your first prompt to get started!'
          }
          action={
            !filters.search ? (
              <button
                onClick={() => navigate('/prompts/new')}
                className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-sm font-medium rounded-xl shadow-lg shadow-purple-500/20"
              >
                <PlusIcon className="w-4 h-4" />
                Create Prompt
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredPrompts.map((prompt, i) => (
            <PromptCard
              key={prompt.id}
              prompt={prompt}
              folder={getFolderForPrompt(prompt)}
              selected={selectedIds.has(prompt.id)}
              onSelect={toggleSelect}
              index={i}
            />
          ))}
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={showDeleteConfirm}
        title="Delete Prompts"
        message={`Are you sure you want to delete ${selectedIds.size} prompt(s)? This action cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={handleBulkDelete}
        onCancel={() => setShowDeleteConfirm(false)}
      />
    </div>
  );
};
