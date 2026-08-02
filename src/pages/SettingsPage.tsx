import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowDownTrayIcon, ArrowUpTrayIcon } from '@heroicons/react/24/outline';
import { useAuth } from '@/context/AuthContext';
import { updateUserProfile } from '@/services/auth';
import { useAllPrompts, useCreatePrompt } from '@/hooks/usePrompts';
import { exportPrompts, parseImportedPrompts } from '@/services/prompts';
import toast from 'react-hot-toast';
import type { PromptFormData } from '@/types';

export const SettingsPage = () => {
  const { userProfile, firebaseUser, refreshProfile, signOut } = useAuth();
  const { data: allPrompts } = useAllPrompts();
  const createPrompt = useCreatePrompt();
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExportAll = () => {
    if (!allPrompts || allPrompts.length === 0) {
      toast.error('No prompts to export');
      return;
    }
    const json = exportPrompts(allPrompts);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'promptvault-export.json';
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${allPrompts.length} prompts!`);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    try {
      const text = await file.text();
      const prompts: PromptFormData[] = parseImportedPrompts(text);

      for (const promptData of prompts) {
        await createPrompt.mutateAsync(promptData);
      }

      toast.success(`Imported ${prompts.length} prompts!`);
    } catch {
      toast.error('Failed to import. Check the file format.');
    } finally {
      setIsImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleToggleAnimations = async () => {
    if (!firebaseUser || !userProfile) return;
    await updateUserProfile(firebaseUser.uid, {
      settings: {
        ...userProfile.settings,
        enableAnimations: !userProfile.settings.enableAnimations,
      },
    });
    await refreshProfile();
    toast.success('Setting updated!');
  };

  const handleToggleShortcuts = async () => {
    if (!firebaseUser || !userProfile) return;
    await updateUserProfile(firebaseUser.uid, {
      settings: {
        ...userProfile.settings,
        enableKeyboardShortcuts: !userProfile.settings.enableKeyboardShortcuts,
      },
    });
    await refreshProfile();
    toast.success('Setting updated!');
  };

  if (!userProfile) return null;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-white">⚙️ Settings</h1>
        <p className="text-sm text-gray-400 mt-1">Manage your preferences</p>
      </motion.div>

      {/* Preferences */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white/[0.03] backdrop-blur-xl border border-white/[0.06] rounded-2xl p-6 space-y-5"
      >
        <h3 className="text-sm font-semibold text-gray-300">Preferences</h3>

        {/* Animations Toggle */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-white">Animations</p>
            <p className="text-xs text-gray-500">Enable smooth animations throughout the app</p>
          </div>
          <button
            onClick={handleToggleAnimations}
            className={`relative w-11 h-6 rounded-full transition-colors ${
              userProfile.settings.enableAnimations ? 'bg-purple-500' : 'bg-gray-700'
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                userProfile.settings.enableAnimations ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Keyboard Shortcuts Toggle */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-white">Keyboard Shortcuts</p>
            <p className="text-xs text-gray-500">Enable ⌘K for search, ⌘N for new prompt</p>
          </div>
          <button
            onClick={handleToggleShortcuts}
            className={`relative w-11 h-6 rounded-full transition-colors ${
              userProfile.settings.enableKeyboardShortcuts ? 'bg-purple-500' : 'bg-gray-700'
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                userProfile.settings.enableKeyboardShortcuts ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </motion.div>

      {/* Data Management */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white/[0.03] backdrop-blur-xl border border-white/[0.06] rounded-2xl p-6 space-y-5"
      >
        <h3 className="text-sm font-semibold text-gray-300">Data Management</h3>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={handleExportAll}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white text-sm font-medium rounded-xl transition-all"
          >
            <ArrowDownTrayIcon className="w-4 h-4" />
            Export All Prompts
          </button>

          <label className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white text-sm font-medium rounded-xl transition-all cursor-pointer">
            <ArrowUpTrayIcon className="w-4 h-4" />
            {isImporting ? 'Importing...' : 'Import Prompts'}
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
            />
          </label>
        </div>

        <p className="text-xs text-gray-500">
          Export your prompts as JSON or import from a previously exported file.
        </p>
      </motion.div>

      {/* Keyboard Shortcuts Reference */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white/[0.03] backdrop-blur-xl border border-white/[0.06] rounded-2xl p-6 space-y-4"
      >
        <h3 className="text-sm font-semibold text-gray-300">Keyboard Shortcuts</h3>
        <div className="space-y-2">
          {[
            { keys: '⌘ + K', action: 'Focus search' },
            { keys: '⌘ + N', action: 'New prompt' },
            { keys: 'Escape', action: 'Blur search / Close modal' },
          ].map((shortcut) => (
            <div key={shortcut.keys} className="flex items-center justify-between">
              <span className="text-sm text-gray-400">{shortcut.action}</span>
              <kbd className="px-2 py-1 bg-white/5 border border-white/10 rounded-lg text-xs text-gray-300 font-mono">
                {shortcut.keys}
              </kbd>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Danger Zone */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-red-500/[0.03] backdrop-blur-xl border border-red-500/10 rounded-2xl p-6"
      >
        <h3 className="text-sm font-semibold text-red-400 mb-3">Danger Zone</h3>
        <p className="text-xs text-gray-400 mb-4">
          Sign out of your account. Your data will remain saved.
        </p>
        <button
          onClick={signOut}
          className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-sm font-medium rounded-xl border border-red-500/20 transition-colors"
        >
          Sign Out
        </button>
      </motion.div>
    </div>
  );
};
