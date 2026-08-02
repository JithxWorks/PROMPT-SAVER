import { useEffect, useState, useCallback } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { XMarkIcon, PlusIcon } from '@heroicons/react/24/outline';
import { StarIcon } from '@heroicons/react/24/solid';
import { StarIcon as StarIconOutline } from '@heroicons/react/24/outline';
import { PromptEnhancer } from '@/components/PromptEnhancer/PromptEnhancer';
import type { PromptFormData, Folder } from '@/types';

const promptSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title too long'),
  description: z.string().max(500, 'Description too long'),
  content: z.string().min(1, 'Prompt content is required').max(10000, 'Content too long'),
  folderId: z.string().nullable(),
  tags: z.array(z.string()),
  favorite: z.boolean(),
});

interface PromptEditorProps {
  initialData?: Partial<PromptFormData>;
  folders: Folder[];
  onSubmit: (data: PromptFormData) => void;
  isSubmitting: boolean;
  submitLabel?: string;
}

const DRAFT_KEY = 'promptvault_draft';

export const PromptEditor = ({
  initialData,
  folders,
  onSubmit,
  isSubmitting,
  submitLabel = 'Save Prompt',
}: PromptEditorProps) => {
  const [tagInput, setTagInput] = useState('');

  const getDraft = (): Partial<PromptFormData> | null => {
    try {
      const draft = localStorage.getItem(DRAFT_KEY);
      return draft ? JSON.parse(draft) : null;
    } catch {
      return null;
    }
  };

  const savedDraft = !initialData?.title ? getDraft() : null;

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useForm<PromptFormData>({
    resolver: zodResolver(promptSchema),
    defaultValues: {
      title: initialData?.title || savedDraft?.title || '',
      description: initialData?.description || savedDraft?.description || '',
      content: initialData?.content || savedDraft?.content || '',
      folderId: initialData?.folderId || savedDraft?.folderId || null,
      tags: initialData?.tags || savedDraft?.tags || [],
      favorite: initialData?.favorite || savedDraft?.favorite || false,
    },
  });

  const content = watch('content');
  const tags = watch('tags');
  const favorite = watch('favorite');
  const title = watch('title');
  const description = watch('description');
  const folderId = watch('folderId');

  // Autosave draft
  const saveDraft = useCallback(() => {
    if (!initialData?.title) {
      const draft: Partial<PromptFormData> = { title, description, content, folderId, tags, favorite };
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    }
  }, [title, description, content, folderId, tags, favorite, initialData?.title]);

  useEffect(() => {
    const timer = setTimeout(saveDraft, 1000);
    return () => clearTimeout(timer);
  }, [saveDraft]);

  const addTag = () => {
    const tag = tagInput.toLowerCase().trim();
    if (tag && !tags.includes(tag)) {
      setValue('tags', [...tags, tag]);
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setValue(
      'tags',
      tags.filter((t) => t !== tagToRemove)
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag();
    }
  };

  const handleFormSubmit = (data: PromptFormData) => {
    onSubmit(data);
    localStorage.removeItem(DRAFT_KEY);
  };

  const handleEnhancedPrompt = (enhanced: string) => {
    setValue('content', enhanced);
  };

  return (
    <motion.form
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={handleSubmit(handleFormSubmit)}
      className="space-y-6"
    >
      {/* Title & Favorite */}
      <div className="flex items-start gap-3">
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-300 mb-1.5">Title *</label>
          <input
            {...register('title')}
            type="text"
            placeholder="Give your prompt a descriptive title..."
            className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all"
          />
          {errors.title && (
            <p className="text-red-400 text-xs mt-1">{errors.title.message}</p>
          )}
        </div>
        <div className="pt-7">
          <Controller
            control={control}
            name="favorite"
            render={({ field }) => (
              <button
                type="button"
                onClick={() => field.onChange(!field.value)}
                className="p-2.5 rounded-xl hover:bg-white/5 transition-colors"
                aria-label="Toggle favorite"
              >
                {field.value ? (
                  <StarIcon className="w-6 h-6 text-yellow-400" />
                ) : (
                  <StarIconOutline className="w-6 h-6 text-gray-500 hover:text-yellow-400" />
                )}
              </button>
            )}
          />
        </div>
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1.5">Description</label>
        <input
          {...register('description')}
          type="text"
          placeholder="Brief description of what this prompt does..."
          className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all"
        />
        {errors.description && (
          <p className="text-red-400 text-xs mt-1">{errors.description.message}</p>
        )}
      </div>

      {/* Prompt Content */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="block text-sm font-medium text-gray-300">Prompt Content *</label>
          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-500">
              {content.length} / 10,000 characters
            </span>
            <PromptEnhancer originalPrompt={content} onAccept={handleEnhancedPrompt} />
          </div>
        </div>
        <textarea
          {...register('content')}
          rows={10}
          placeholder="Write your AI prompt here..."
          className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all resize-y font-mono text-sm leading-relaxed"
        />
        {errors.content && (
          <p className="text-red-400 text-xs mt-1">{errors.content.message}</p>
        )}
      </div>

      {/* Folder */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1.5">Folder</label>
        <select
          {...register('folderId')}
          className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500/50 appearance-none cursor-pointer"
        >
          <option value="" className="bg-gray-900">
            No Folder
          </option>
          {folders.map((folder) => (
            <option key={folder.id} value={folder.id} className="bg-gray-900">
              {folder.icon} {folder.name}
            </option>
          ))}
        </select>
      </div>

      {/* Tags */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1.5">Tags</label>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Add a tag and press Enter..."
            className="flex-1 px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all"
          />
          <button
            type="button"
            onClick={addTag}
            className="p-2.5 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
          >
            <PlusIcon className="w-5 h-5" />
          </button>
        </div>
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            {tags.map((tag) => (
              <span
                key={tag}
                className="flex items-center gap-1 px-3 py-1 bg-purple-500/10 text-purple-300 text-sm rounded-full border border-purple-500/20"
              >
                #{tag}
                <button
                  type="button"
                  onClick={() => removeTag(tag)}
                  className="p-0.5 hover:bg-purple-500/20 rounded-full transition-colors"
                >
                  <XMarkIcon className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Submit */}
      <div className="flex items-center justify-between pt-4 border-t border-white/5">
        {savedDraft && !initialData?.title && (
          <p className="text-xs text-gray-500">📝 Draft auto-saved</p>
        )}
        <div className="flex-1" />
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-6 py-2.5 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 disabled:from-gray-600 disabled:to-gray-700 text-white text-sm font-medium rounded-xl transition-all shadow-lg shadow-purple-500/20 hover:shadow-purple-500/30 disabled:shadow-none disabled:opacity-50"
        >
          {isSubmitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </motion.form>
  );
};
