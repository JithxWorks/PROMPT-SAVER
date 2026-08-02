import { motion } from 'framer-motion';
import {
  StarIcon,
  ClipboardDocumentIcon,
  PencilIcon,
  TrashIcon,
  DocumentDuplicateIcon,
  EllipsisVerticalIcon,
} from '@heroicons/react/24/outline';
import { StarIcon as StarIconSolid } from '@heroicons/react/24/solid';
import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToggleFavorite, useDeletePrompt, useIncrementUsage, useDuplicatePrompt } from '@/hooks/usePrompts';
import type { Prompt, Folder } from '@/types';
import toast from 'react-hot-toast';

interface PromptCardProps {
  prompt: Prompt;
  folder?: Folder | null;
  selected?: boolean;
  onSelect?: (id: string) => void;
  index?: number;
}

export const PromptCard = ({ prompt, folder, selected, onSelect, index = 0 }: PromptCardProps) => {
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleFavorite = useToggleFavorite();
  const deletePrompt = useDeletePrompt();
  const incrementUsage = useIncrementUsage();
  const duplicatePromptMutation = useDuplicatePrompt();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(prompt.content);
      incrementUsage.mutate(prompt.id);
      toast.success('Copied to clipboard!');
    } catch {
      toast.error('Failed to copy');
    }
  };

  const handleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleFavorite.mutate({ id: prompt.id, favorite: !prompt.favorite });
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowMenu(false);
    if (window.confirm('Are you sure you want to delete this prompt?')) {
      deletePrompt.mutate(prompt.id);
    }
  };

  const handleDuplicate = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowMenu(false);
    duplicatePromptMutation.mutate(prompt.id);
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowMenu(false);
    navigate(`/prompts/${prompt.id}?edit=true`);
  };

  const formatDate = (timestamp: { toDate: () => Date } | null) => {
    if (!timestamp) return '';
    const date = timestamp.toDate();
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ y: -2, transition: { duration: 0.2 } }}
      onClick={() => navigate(`/prompts/${prompt.id}`)}
      className={`group relative bg-white/[0.03] hover:bg-white/[0.06] backdrop-blur-xl border rounded-2xl p-5 cursor-pointer transition-all duration-300 ${
        selected ? 'border-purple-500 ring-1 ring-purple-500/30' : 'border-white/[0.06] hover:border-white/10'
      }`}
    >
      {/* Selection checkbox */}
      {onSelect && (
        <div className="absolute top-3 left-3">
          <input
            type="checkbox"
            checked={selected}
            onChange={(e) => {
              e.stopPropagation();
              onSelect(prompt.id);
            }}
            onClick={(e) => e.stopPropagation()}
            className="w-4 h-4 rounded border-white/20 bg-white/5 text-purple-500 focus:ring-purple-500/30"
          />
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between mb-2">
        <h3 className="text-base font-semibold text-white truncate pr-2 flex-1">{prompt.title}</h3>
        <div className="flex items-center gap-1 flex-shrink-0">
          <button
            onClick={handleFavorite}
            className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
            aria-label={prompt.favorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            {prompt.favorite ? (
              <StarIconSolid className="w-4 h-4 text-yellow-400" />
            ) : (
              <StarIcon className="w-4 h-4 text-gray-500 group-hover:text-gray-400" />
            )}
          </button>
          <div className="relative" ref={menuRef}>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowMenu(!showMenu);
              }}
              className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
              aria-label="More options"
            >
              <EllipsisVerticalIcon className="w-4 h-4 text-gray-500" />
            </button>
            {showMenu && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute right-0 top-8 w-44 bg-gray-900 border border-white/10 rounded-xl shadow-2xl py-1 z-20"
              >
                <button
                  onClick={handleEdit}
                  className="flex items-center gap-2 px-3 py-2 w-full text-sm text-gray-300 hover:bg-white/5 hover:text-white"
                >
                  <PencilIcon className="w-4 h-4" /> Edit
                </button>
                <button
                  onClick={handleDuplicate}
                  className="flex items-center gap-2 px-3 py-2 w-full text-sm text-gray-300 hover:bg-white/5 hover:text-white"
                >
                  <DocumentDuplicateIcon className="w-4 h-4" /> Duplicate
                </button>
                <hr className="border-white/5 my-1" />
                <button
                  onClick={handleDelete}
                  className="flex items-center gap-2 px-3 py-2 w-full text-sm text-red-400 hover:bg-red-500/10"
                >
                  <TrashIcon className="w-4 h-4" /> Delete
                </button>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Description */}
      {prompt.description && (
        <p className="text-sm text-gray-400 line-clamp-1 mb-2">{prompt.description}</p>
      )}

      {/* Content Preview */}
      <p className="text-xs text-gray-500 line-clamp-2 mb-3 font-mono bg-white/[0.02] rounded-lg p-2">
        {prompt.content}
      </p>

      {/* Tags */}
      {prompt.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {prompt.tags.slice(0, 4).map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 text-[10px] font-medium bg-purple-500/10 text-purple-300 rounded-full border border-purple-500/20"
            >
              #{tag}
            </span>
          ))}
          {prompt.tags.length > 4 && (
            <span className="px-2 py-0.5 text-[10px] font-medium text-gray-500">
              +{prompt.tags.length - 4}
            </span>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between pt-3 border-t border-white/5">
        <div className="flex items-center gap-3 text-xs text-gray-500">
          {folder && (
            <span className="flex items-center gap-1">
              <span>{folder.icon}</span>
              <span className="truncate max-w-[80px]">{folder.name}</span>
            </span>
          )}
          <span>{formatDate(prompt.createdAt)}</span>
          {prompt.usageCount > 0 && (
            <span className="text-purple-400/70">{prompt.usageCount}× used</span>
          )}
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-gray-400 hover:text-white bg-white/5 hover:bg-purple-500/20 rounded-lg transition-all"
          aria-label="Copy prompt"
        >
          <ClipboardDocumentIcon className="w-3.5 h-3.5" />
          <span>Copy</span>
        </button>
      </div>
    </motion.div>
  );
};
