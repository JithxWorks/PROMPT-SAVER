import { MagnifyingGlassIcon, FunnelIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import type { FilterState, SortOption, Folder } from '@/types';

interface SearchBarProps {
  filters: FilterState;
  onFilterChange: (filters: Partial<FilterState>) => void;
  folders: Folder[];
  allTags: string[];
}

const sortOptions: { value: SortOption; label: string }[] = [
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'most-used', label: 'Most Used' },
  { value: 'recently-added', label: 'Recently Added' },
  { value: 'alphabetical', label: 'Alphabetical' },
];

export const SearchBar = ({ filters, onFilterChange, folders, allTags }: SearchBarProps) => {
  const [showFilters, setShowFilters] = useState(false);

  const hasActiveFilters = filters.folderId || filters.favorite || filters.tags.length > 0;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        {/* Search Input */}
        <div className="relative flex-1">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            data-search-input
            type="text"
            placeholder="Search prompts by title, description, content, or tags..."
            value={filters.search}
            onChange={(e) => onFilterChange({ search: e.target.value })}
            className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all"
          />
          {filters.search && (
            <button
              onClick={() => onFilterChange({ search: '' })}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded hover:bg-white/10 text-gray-500"
            >
              <XMarkIcon className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filter Toggle */}
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border transition-all ${
            hasActiveFilters || showFilters
              ? 'bg-purple-500/10 border-purple-500/30 text-purple-300'
              : 'bg-white/5 border-white/10 text-gray-400 hover:text-white hover:bg-white/10'
          }`}
        >
          <FunnelIcon className="w-4 h-4" />
          <span className="hidden sm:inline">Filters</span>
          {hasActiveFilters && (
            <span className="w-2 h-2 bg-purple-400 rounded-full" />
          )}
        </button>

        {/* Sort */}
        <select
          value={filters.sort}
          onChange={(e) => onFilterChange({ sort: e.target.value as SortOption })}
          className="px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500/50 appearance-none cursor-pointer"
        >
          {sortOptions.map((opt) => (
            <option key={opt.value} value={opt.value} className="bg-gray-900">
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Expanded Filters */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="flex flex-wrap items-center gap-3 p-4 bg-white/[0.02] border border-white/5 rounded-xl">
              {/* Folder Filter */}
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Folder</label>
                <select
                  value={filters.folderId || ''}
                  onChange={(e) => onFilterChange({ folderId: e.target.value || null })}
                  className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-sm text-gray-300 focus:outline-none focus:ring-1 focus:ring-purple-500/50 appearance-none"
                >
                  <option value="" className="bg-gray-900">All Folders</option>
                  {folders.map((f) => (
                    <option key={f.id} value={f.id} className="bg-gray-900">
                      {f.icon} {f.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Favorite Filter */}
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Favorites</label>
                <button
                  onClick={() =>
                    onFilterChange({ favorite: filters.favorite ? null : true })
                  }
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-all ${
                    filters.favorite
                      ? 'bg-yellow-500/10 border-yellow-500/30 text-yellow-300'
                      : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'
                  }`}
                >
                  ⭐ Favorites Only
                </button>
              </div>

              {/* Tags Filter */}
              {allTags.length > 0 && (
                <div className="flex-1 min-w-[200px]">
                  <label className="text-xs text-gray-500 mb-1 block">Tags</label>
                  <div className="flex flex-wrap gap-1.5">
                    {allTags.slice(0, 10).map((tag) => (
                      <button
                        key={tag}
                        onClick={() => {
                          const newTags = filters.tags.includes(tag)
                            ? filters.tags.filter((t) => t !== tag)
                            : [...filters.tags, tag];
                          onFilterChange({ tags: newTags });
                        }}
                        className={`px-2 py-0.5 rounded-full text-xs font-medium border transition-all ${
                          filters.tags.includes(tag)
                            ? 'bg-purple-500/20 border-purple-500/30 text-purple-300'
                            : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'
                        }`}
                      >
                        #{tag}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Clear Filters */}
              {hasActiveFilters && (
                <button
                  onClick={() => onFilterChange({ folderId: null, favorite: null, tags: [] })}
                  className="px-3 py-1.5 text-xs text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                >
                  Clear All
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
