import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  ArrowLeftIcon,
  PencilIcon,
  TrashIcon,
  ClipboardDocumentIcon,
  StarIcon as StarIconOutline,
  DocumentDuplicateIcon,
  ArrowDownTrayIcon,
} from '@heroicons/react/24/outline';
import { StarIcon } from '@heroicons/react/24/solid';
import { usePrompt, useUpdatePrompt, useDeletePrompt, useToggleFavorite, useIncrementUsage, useDuplicatePrompt } from '@/hooks/usePrompts';
import { useFolders } from '@/hooks/useFolders';
import { PromptEditor } from '@/components/PromptEditor/PromptEditor';
import { PromptEnhancer } from '@/components/PromptEnhancer/PromptEnhancer';
import { LoadingSpinner } from '@/components/Loading/LoadingSpinner';
import { ConfirmDialog } from '@/components/ConfirmDialog/ConfirmDialog';
import type { PromptFormData } from '@/types';
import toast from 'react-hot-toast';

export const PromptDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(searchParams.get('edit') === 'true');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const { data: prompt, isLoading } = usePrompt(id);
  const { data: folders } = useFolders();
  const updatePrompt = useUpdatePrompt();
  const deletePromptMutation = useDeletePrompt();
  const toggleFavorite = useToggleFavorite();
  const incrementUsage = useIncrementUsage();
  const duplicatePromptMutation = useDuplicatePrompt();

  useEffect(() => {
    setIsEditing(searchParams.get('edit') === 'true');
  }, [searchParams]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <LoadingSpinner size="lg" text="Loading prompt..." />
      </div>
    );
  }

  if (!prompt) {
    return (
      <div className="text-center py-20">
        <p className="text-5xl mb-4">🔍</p>
        <h2 className="text-xl font-semibold text-white mb-2">Prompt Not Found</h2>
        <p className="text-gray-400 mb-6">This prompt may have been deleted.</p>
        <button
          onClick={() => navigate('/dashboard')}
          className="px-5 py-2 bg-purple-500/20 text-purple-300 rounded-xl hover:bg-purple-500/30 transition-colors"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  const folder = folders?.find((f) => f.id === prompt.folderId);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(prompt.content);
      incrementUsage.mutate(prompt.id);
      toast.success('Copied to clipboard!');
    } catch {
      toast.error('Failed to copy');
    }
  };

  const handleUpdate = async (data: PromptFormData) => {
    await updatePrompt.mutateAsync({ id: prompt.id, data });
    setIsEditing(false);
  };

  const handleDelete = () => {
    deletePromptMutation.mutate(prompt.id, {
      onSuccess: () => navigate('/dashboard'),
    });
    setShowDeleteConfirm(false);
  };

  const handleFavorite = () => {
    toggleFavorite.mutate({ id: prompt.id, favorite: !prompt.favorite });
  };

  const handleDuplicate = () => {
    duplicatePromptMutation.mutate(prompt.id, {
      onSuccess: (newId) => navigate(`/prompts/${newId}`),
    });
  };

  const handleExport = () => {
    const exportData = {
      title: prompt.title,
      description: prompt.description,
      content: prompt.content,
      enhancedContent: prompt.enhancedContent,
      tags: prompt.tags,
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${prompt.title.replace(/\s+/g, '-').toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Prompt exported!');
  };

  const handleEnhancedPrompt = (enhanced: string) => {
    updatePrompt.mutate({
      id: prompt.id,
      data: { content: enhanced, enhancedContent: enhanced },
    });
  };

  const formatDate = (timestamp: { toDate: () => Date } | null) => {
    if (!timestamp) return 'N/A';
    return timestamp.toDate().toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (isEditing) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => setIsEditing(false)}
            className="p-2 rounded-xl hover:bg-white/5 text-gray-400 hover:text-white transition-colors"
          >
            <ArrowLeftIcon className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-white">Edit Prompt</h1>
            <p className="text-sm text-gray-400">Make changes to your prompt</p>
          </div>
        </div>
        <div className="bg-white/[0.03] backdrop-blur-xl border border-white/[0.06] rounded-2xl p-6">
          <PromptEditor
            initialData={{
              title: prompt.title,
              description: prompt.description,
              content: prompt.content,
              folderId: prompt.folderId,
              tags: prompt.tags,
              favorite: prompt.favorite,
            }}
            folders={folders || []}
            onSubmit={handleUpdate}
            isSubmitting={updatePrompt.isPending}
            submitLabel="Save Changes"
          />
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-3xl mx-auto"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-xl hover:bg-white/5 text-gray-400 hover:text-white transition-colors"
          >
            <ArrowLeftIcon className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-white">{prompt.title}</h1>
            {prompt.description && (
              <p className="text-sm text-gray-400 mt-0.5">{prompt.description}</p>
            )}
          </div>
        </div>
        <button
          onClick={handleFavorite}
          className="p-2 rounded-xl hover:bg-white/5 transition-colors"
        >
          {prompt.favorite ? (
            <StarIcon className="w-6 h-6 text-yellow-400" />
          ) : (
            <StarIconOutline className="w-6 h-6 text-gray-500 hover:text-yellow-400" />
          )}
        </button>
      </div>

      {/* Main Content Card */}
      <div className="bg-white/[0.03] backdrop-blur-xl border border-white/[0.06] rounded-2xl overflow-hidden">
        {/* Prompt Content */}
        <div className="p-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-gray-300">Prompt Content</h3>
            <div className="flex items-center gap-2">
              <PromptEnhancer originalPrompt={prompt.content} onAccept={handleEnhancedPrompt} />
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white/5 hover:bg-purple-500/20 text-gray-400 hover:text-white text-sm rounded-lg transition-all"
              >
                <ClipboardDocumentIcon className="w-4 h-4" />
                Copy
              </button>
            </div>
          </div>
          <div className="p-4 bg-white/[0.02] border border-white/5 rounded-xl font-mono text-sm text-gray-300 whitespace-pre-wrap leading-relaxed">
            {prompt.content}
          </div>
        </div>

        {/* Enhanced Content */}
        {prompt.enhancedContent && (
          <div className="px-6 pb-6">
            <h3 className="text-sm font-semibold text-purple-300 mb-3 flex items-center gap-2">
              <span className="w-2 h-2 bg-purple-400 rounded-full" />
              Enhanced Version
            </h3>
            <div className="p-4 bg-purple-500/[0.03] border border-purple-500/10 rounded-xl font-mono text-sm text-gray-300 whitespace-pre-wrap leading-relaxed">
              {prompt.enhancedContent}
            </div>
          </div>
        )}

        {/* Meta */}
        <div className="px-6 pb-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <p className="text-xs text-gray-500 mb-1">Folder</p>
              <p className="text-sm text-white">
                {folder ? (
                  <span>{folder.icon} {folder.name}</span>
                ) : (
                  <span className="text-gray-500">None</span>
                )}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1">Usage Count</p>
              <p className="text-sm text-white">{prompt.usageCount}×</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1">Created</p>
              <p className="text-sm text-white">{formatDate(prompt.createdAt)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1">Last Used</p>
              <p className="text-sm text-white">{formatDate(prompt.lastUsed)}</p>
            </div>
          </div>
        </div>

        {/* Tags */}
        {prompt.tags.length > 0 && (
          <div className="px-6 pb-6">
            <p className="text-xs text-gray-500 mb-2">Tags</p>
            <div className="flex flex-wrap gap-2">
              {prompt.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 bg-purple-500/10 text-purple-300 text-sm rounded-full border border-purple-500/20"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="px-6 py-4 border-t border-white/5 flex flex-wrap items-center gap-3">
          <button
            onClick={() => setIsEditing(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white text-sm rounded-xl transition-colors"
          >
            <PencilIcon className="w-4 h-4" />
            Edit
          </button>
          <button
            onClick={handleDuplicate}
            className="flex items-center gap-1.5 px-4 py-2 bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white text-sm rounded-xl transition-colors"
          >
            <DocumentDuplicateIcon className="w-4 h-4" />
            Duplicate
          </button>
          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 px-4 py-2 bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white text-sm rounded-xl transition-colors"
          >
            <ArrowDownTrayIcon className="w-4 h-4" />
            Export
          </button>
          <div className="flex-1" />
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-sm rounded-xl transition-colors"
          >
            <TrashIcon className="w-4 h-4" />
            Delete
          </button>
        </div>
      </div>

      <ConfirmDialog
        isOpen={showDeleteConfirm}
        title="Delete Prompt"
        message="Are you sure you want to delete this prompt? This action cannot be undone."
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteConfirm(false)}
      />
    </motion.div>
  );
};
