import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { PlusIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useFolders, useCreateFolder, useUpdateFolder, useDeleteFolder } from '@/hooks/useFolders';
import { useAllPrompts } from '@/hooks/usePrompts';
import { FolderCard } from '@/components/FolderCard/FolderCard';
import { EmptyState } from '@/components/EmptyState/EmptyState';
import { ConfirmDialog } from '@/components/ConfirmDialog/ConfirmDialog';
import { FOLDER_COLORS, FOLDER_ICONS } from '@/services/folders';
import type { Folder } from '@/types';

export const FoldersPage = () => {
  const navigate = useNavigate();
  const { data: folders, isLoading } = useFolders();
  const { data: allPrompts } = useAllPrompts();
  const createFolder = useCreateFolder();
  const updateFolder = useUpdateFolder();
  const deleteFolder = useDeleteFolder();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingFolder, setEditingFolder] = useState<Folder | null>(null);
  const [deletingFolderId, setDeletingFolderId] = useState<string | null>(null);
  const [folderName, setFolderName] = useState('');
  const [folderIcon, setFolderIcon] = useState('📁');
  const [folderColor, setFolderColor] = useState('#6366f1');

  const promptCountByFolder = useMemo(() => {
    const counts: Record<string, number> = {};
    allPrompts?.forEach((p) => {
      if (p.folderId) {
        counts[p.folderId] = (counts[p.folderId] || 0) + 1;
      }
    });
    return counts;
  }, [allPrompts]);

  const handleCreateFolder = () => {
    if (!folderName.trim()) return;
    createFolder.mutate(
      { name: folderName.trim(), icon: folderIcon, color: folderColor },
      {
        onSuccess: () => {
          setShowCreateModal(false);
          resetForm();
        },
      }
    );
  };

  const handleUpdateFolder = () => {
    if (!editingFolder || !folderName.trim()) return;
    updateFolder.mutate(
      { id: editingFolder.id, data: { name: folderName.trim(), icon: folderIcon, color: folderColor } },
      {
        onSuccess: () => {
          setEditingFolder(null);
          resetForm();
        },
      }
    );
  };

  const handleDeleteFolder = () => {
    if (!deletingFolderId) return;
    deleteFolder.mutate(deletingFolderId, {
      onSuccess: () => setDeletingFolderId(null),
    });
  };

  const openEditModal = (folder: Folder) => {
    setEditingFolder(folder);
    setFolderName(folder.name);
    setFolderIcon(folder.icon);
    setFolderColor(folder.color);
  };

  const resetForm = () => {
    setFolderName('');
    setFolderIcon('📁');
    setFolderColor('#6366f1');
  };

  const handleFolderClick = (folderId: string) => {
    navigate(`/dashboard?folder=${folderId}`);
  };

  const isModalOpen = showCreateModal || editingFolder !== null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">📁 Folders</h1>
          <p className="text-sm text-gray-400 mt-1">
            {folders?.length || 0} folder{(folders?.length || 0) !== 1 ? 's' : ''}
          </p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setShowCreateModal(true);
          }}
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white text-sm font-medium rounded-xl transition-all shadow-lg shadow-purple-500/20"
        >
          <PlusIcon className="w-4 h-4" />
          New Folder
        </button>
      </div>

      {/* Folders Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-20 bg-white/5 rounded-2xl animate-pulse"
            />
          ))}
        </div>
      ) : folders && folders.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {folders.map((folder, i) => (
            <FolderCard
              key={folder.id}
              folder={folder}
              promptCount={promptCountByFolder[folder.id] || 0}
              onEdit={openEditModal}
              onDelete={setDeletingFolderId}
              onClick={handleFolderClick}
              index={i}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon="📁"
          title="No folders yet"
          description="Create folders to organize your prompts."
          action={
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-sm font-medium rounded-xl shadow-lg shadow-purple-500/20"
            >
              <PlusIcon className="w-4 h-4" />
              Create Folder
            </button>
          }
        />
      )}

      {/* Folder Stats */}
      {folders && folders.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-white/[0.03] backdrop-blur-xl border border-white/[0.06] rounded-2xl p-6"
        >
          <h3 className="text-sm font-semibold text-gray-300 mb-4">Folder Statistics</h3>
          <div className="space-y-3">
            {folders.map((folder) => {
              const count = promptCountByFolder[folder.id] || 0;
              const max = Math.max(...Object.values(promptCountByFolder), 1);
              return (
                <div key={folder.id} className="flex items-center gap-3">
                  <span className="text-sm w-6 text-center">{folder.icon}</span>
                  <span className="text-sm text-gray-300 w-32 truncate">{folder.name}</span>
                  <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(count / max) * 100}%` }}
                      transition={{ delay: 0.2, duration: 0.5 }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: folder.color }}
                    />
                  </div>
                  <span className="text-xs text-gray-500 w-8 text-right">{count}</span>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Create/Edit Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => {
              setShowCreateModal(false);
              setEditingFolder(null);
              resetForm();
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-gray-900 border border-white/10 rounded-2xl shadow-2xl p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-white">
                  {editingFolder ? 'Edit Folder' : 'New Folder'}
                </h2>
                <button
                  onClick={() => {
                    setShowCreateModal(false);
                    setEditingFolder(null);
                    resetForm();
                  }}
                  className="p-1.5 rounded-lg hover:bg-white/5 text-gray-400"
                >
                  <XMarkIcon className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">Name</label>
                  <input
                    type="text"
                    value={folderName}
                    onChange={(e) => setFolderName(e.target.value)}
                    placeholder="Folder name..."
                    className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all"
                    autoFocus
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">Icon</label>
                  <div className="flex flex-wrap gap-2">
                    {FOLDER_ICONS.map((icon) => (
                      <button
                        key={icon}
                        type="button"
                        onClick={() => setFolderIcon(icon)}
                        className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl transition-all ${
                          folderIcon === icon
                            ? 'bg-purple-500/20 ring-2 ring-purple-500/50'
                            : 'bg-white/5 hover:bg-white/10'
                        }`}
                      >
                        {icon}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">Color</label>
                  <div className="flex flex-wrap gap-2">
                    {FOLDER_COLORS.map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setFolderColor(color)}
                        className={`w-8 h-8 rounded-lg transition-all ${
                          folderColor === color ? 'ring-2 ring-offset-2 ring-offset-gray-900' : ''
                        }`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 mt-6 pt-4 border-t border-white/5">
                <button
                  onClick={() => {
                    setShowCreateModal(false);
                    setEditingFolder(null);
                    resetForm();
                  }}
                  className="px-4 py-2 text-sm text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={editingFolder ? handleUpdateFolder : handleCreateFolder}
                  disabled={!folderName.trim()}
                  className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 disabled:from-gray-600 disabled:to-gray-700 text-white text-sm font-medium rounded-xl shadow-lg shadow-purple-500/20 transition-all disabled:opacity-50"
                >
                  {editingFolder ? 'Save Changes' : 'Create Folder'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deletingFolderId}
        title="Delete Folder"
        message="Are you sure you want to delete this folder? Prompts in this folder will become uncategorized."
        confirmLabel="Delete"
        onConfirm={handleDeleteFolder}
        onCancel={() => setDeletingFolderId(null)}
      />
    </div>
  );
};
