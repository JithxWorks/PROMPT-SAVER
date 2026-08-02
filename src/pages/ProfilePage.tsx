import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { useAllPrompts } from '@/hooks/usePrompts';
import { useFolders } from '@/hooks/useFolders';
import { useTags } from '@/hooks/useTags';

export const ProfilePage = () => {
  const { userProfile } = useAuth();
  const { data: allPrompts } = useAllPrompts();
  const { data: folders } = useFolders();
  const { data: tags } = useTags();

  const stats = useMemo(() => {
    if (!allPrompts) return null;
    return {
      totalPrompts: allPrompts.length,
      favorites: allPrompts.filter((p) => p.favorite).length,
      totalUsage: allPrompts.reduce((sum, p) => sum + p.usageCount, 0),
      folders: folders?.length || 0,
      tags: tags?.length || 0,
      enhanced: allPrompts.filter((p) => p.enhancedContent).length,
    };
  }, [allPrompts, folders, tags]);

  const topPrompts = useMemo(
    () => allPrompts?.sort((a, b) => b.usageCount - a.usageCount).slice(0, 5) || [],
    [allPrompts]
  );

  const topTags = useMemo(
    () => tags?.slice(0, 10) || [],
    [tags]
  );

  const formatDate = (timestamp: { toDate: () => Date } | null | undefined) => {
    if (!timestamp) return 'N/A';
    return timestamp.toDate().toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (!userProfile) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Profile Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/[0.03] backdrop-blur-xl border border-white/[0.06] rounded-2xl p-6"
      >
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <img
            src={userProfile.photoURL}
            alt={userProfile.name}
            className="w-20 h-20 rounded-2xl ring-4 ring-purple-500/20"
            referrerPolicy="no-referrer"
          />
          <div className="text-center sm:text-left">
            <h1 className="text-2xl font-bold text-white">{userProfile.name}</h1>
            <p className="text-gray-400">{userProfile.email}</p>
            <p className="text-xs text-gray-500 mt-1">
              Member since {formatDate(userProfile.createdAt)}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Stats Grid */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { label: 'Prompts', value: stats.totalPrompts, emoji: '📝' },
            { label: 'Favorites', value: stats.favorites, emoji: '⭐' },
            { label: 'Total Usage', value: stats.totalUsage, emoji: '📊' },
            { label: 'Folders', value: stats.folders, emoji: '📁' },
            { label: 'Tags', value: stats.tags, emoji: '🏷️' },
            { label: 'Enhanced', value: stats.enhanced, emoji: '✨' },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-white/[0.03] backdrop-blur-xl border border-white/[0.06] rounded-2xl p-4 text-center"
            >
              <span className="text-2xl">{stat.emoji}</span>
              <p className="text-xl font-bold text-white mt-1">{stat.value}</p>
              <p className="text-xs text-gray-500">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Most Used Prompts */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white/[0.03] backdrop-blur-xl border border-white/[0.06] rounded-2xl p-6"
        >
          <h3 className="text-sm font-semibold text-gray-300 mb-4">🔥 Most Used Prompts</h3>
          {topPrompts.length > 0 ? (
            <div className="space-y-3">
              {topPrompts.map((prompt, i) => (
                <div key={prompt.id} className="flex items-center gap-3">
                  <span className="text-xs text-gray-500 w-5">{i + 1}.</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white truncate">{prompt.title}</p>
                  </div>
                  <span className="text-xs text-purple-400">{prompt.usageCount}×</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500">No prompts yet</p>
          )}
        </motion.div>

        {/* Top Tags */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white/[0.03] backdrop-blur-xl border border-white/[0.06] rounded-2xl p-6"
        >
          <h3 className="text-sm font-semibold text-gray-300 mb-4">🏷️ Top Tags</h3>
          {topTags.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {topTags.map((tag) => (
                <span
                  key={tag.id}
                  className="px-3 py-1.5 bg-purple-500/10 text-purple-300 text-sm rounded-full border border-purple-500/20"
                >
                  #{tag.name}
                  <span className="ml-1 text-xs text-purple-400/70">({tag.usage})</span>
                </span>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500">No tags yet</p>
          )}
        </motion.div>
      </div>
    </div>
  );
};
