import { motion } from 'framer-motion';
import { PencilIcon, TrashIcon } from '@heroicons/react/24/outline';
import { useState } from 'react';
import type { Folder } from '@/types';

interface FolderCardProps {
  folder: Folder;
  promptCount: number;
  onEdit: (folder: Folder) => void;
  onDelete: (folderId: string) => void;
  onClick: (folderId: string) => void;
  index?: number;
}

export const FolderCard = ({ folder, promptCount, onEdit, onDelete, onClick, index = 0 }: FolderCardProps) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ y: -2 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => onClick(folder.id)}
      className="relative bg-white/[0.03] hover:bg-white/[0.06] backdrop-blur-xl border border-white/[0.06] hover:border-white/10 rounded-2xl p-5 cursor-pointer transition-all duration-300 group"
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
            style={{ backgroundColor: `${folder.color}15`, border: `1px solid ${folder.color}30` }}
          >
            {folder.icon}
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">{folder.name}</h3>
            <p className="text-xs text-gray-500">{promptCount} prompts</p>
          </div>
        </div>

        {isHovered && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-1"
          >
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit(folder);
              }}
              className="p-1.5 rounded-lg hover:bg-white/10 text-gray-500 hover:text-white transition-colors"
              aria-label="Edit folder"
            >
              <PencilIcon className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(folder.id);
              }}
              className="p-1.5 rounded-lg hover:bg-red-500/10 text-gray-500 hover:text-red-400 transition-colors"
              aria-label="Delete folder"
            >
              <TrashIcon className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </div>

      {/* Decorative gradient */}
      <div
        className="absolute bottom-0 left-0 right-0 h-0.5 rounded-b-2xl opacity-50"
        style={{ background: `linear-gradient(90deg, ${folder.color}, transparent)` }}
      />
    </motion.div>
  );
};
