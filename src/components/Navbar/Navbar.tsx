import { Bars3Icon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';

interface NavbarProps {
  onMenuClick: () => void;
  searchValue: string;
  onSearchChange: (value: string) => void;
}

export const Navbar = ({ onMenuClick, searchValue, onSearchChange }: NavbarProps) => {
  return (
    <header className="sticky top-0 z-20 bg-gray-950/80 backdrop-blur-xl border-b border-white/5">
      <div className="flex items-center gap-4 px-4 lg:px-8 h-16">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-xl hover:bg-white/5 text-gray-400 hover:text-white transition-colors"
          aria-label="Open menu"
        >
          <Bars3Icon className="w-6 h-6" />
        </button>

        {/* Search */}
        <div className="flex-1 max-w-xl">
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              data-search-input
              type="text"
              placeholder="Search prompts... (⌘K)"
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all"
            />
          </div>
        </div>
      </div>
    </header>
  );
};
