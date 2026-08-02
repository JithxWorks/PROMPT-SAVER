import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HomeIcon,
  PlusIcon,
  StarIcon,
  FolderIcon,
  UserIcon,
  Cog6ToothIcon,
  ArrowRightStartOnRectangleIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '@/context/AuthContext';
import { useFolders } from '@/hooks/useFolders';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const navItems = [
  { to: '/dashboard', icon: HomeIcon, label: 'Dashboard' },
  { to: '/prompts/new', icon: PlusIcon, label: 'New Prompt' },
  { to: '/favorites', icon: StarIcon, label: 'Favorites' },
  { to: '/folders', icon: FolderIcon, label: 'Folders' },
  { to: '/profile', icon: UserIcon, label: 'Profile' },
  { to: '/settings', icon: Cog6ToothIcon, label: 'Settings' },
];

export const Sidebar = ({ isOpen, onClose }: SidebarProps) => {
  const { userProfile, signOut } = useAuth();
  const { data: folders } = useFolders();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const linkClasses = (isActive: boolean) =>
    `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
      isActive
        ? 'bg-purple-500/20 text-purple-300 shadow-lg shadow-purple-500/10'
        : 'text-gray-400 hover:text-white hover:bg-white/5'
    }`;

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-6 flex items-center justify-between">
        <NavLink to="/dashboard" className="flex items-center gap-3" onClick={onClose}>
          <span className="text-2xl">🔮</span>
          <span className="text-lg font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            PromptVault
          </span>
        </NavLink>
        <button
          onClick={onClose}
          className="lg:hidden p-1.5 rounded-lg hover:bg-white/10 text-gray-400"
        >
          <XMarkIcon className="w-5 h-5" />
        </button>
      </div>

      {/* User Info */}
      {userProfile && (
        <div className="px-6 pb-4">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/5">
            <img
              src={userProfile.photoURL}
              alt={userProfile.name}
              className="w-9 h-9 rounded-full ring-2 ring-purple-500/30"
              referrerPolicy="no-referrer"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{userProfile.name}</p>
              <p className="text-xs text-gray-500 truncate">{userProfile.email}</p>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
        <p className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
          Menu
        </p>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onClose}
            className={({ isActive }) => linkClasses(isActive)}
          >
            <item.icon className="w-5 h-5 flex-shrink-0" />
            <span>{item.label}</span>
          </NavLink>
        ))}

        {/* Folders Section */}
        {folders && folders.length > 0 && (
          <>
            <p className="px-4 py-2 mt-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Folders
            </p>
            {folders.slice(0, 8).map((folder) => (
              <NavLink
                key={folder.id}
                to={`/dashboard?folder=${folder.id}`}
                onClick={onClose}
                className={({ isActive }) => linkClasses(isActive)}
              >
                <span className="text-base">{folder.icon}</span>
                <span className="truncate">{folder.name}</span>
              </NavLink>
            ))}
          </>
        )}
      </nav>

      {/* Sign Out */}
      <div className="p-4 border-t border-white/5">
        <button
          onClick={handleSignOut}
          className="flex items-center gap-3 px-4 py-2.5 w-full rounded-xl text-sm font-medium text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
        >
          <ArrowRightStartOnRectangleIcon className="w-5 h-5" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Keyboard Shortcuts Hint */}
      <div className="p-4 pt-0">
        <div className="text-xs text-gray-600 space-y-1">
          <p><kbd className="px-1.5 py-0.5 bg-white/5 rounded text-gray-500">⌘K</kbd> Search</p>
          <p><kbd className="px-1.5 py-0.5 bg-white/5 rounded text-gray-500">⌘N</kbd> New Prompt</p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-72 lg:flex-col lg:fixed lg:inset-y-0 bg-gray-950/80 backdrop-blur-xl border-r border-white/5 z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Overlay */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
              onClick={onClose}
            />
            <motion.aside
              initial={{ x: -288 }}
              animate={{ x: 0 }}
              exit={{ x: -288 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed inset-y-0 left-0 w-72 bg-gray-950 border-r border-white/5 z-50 lg:hidden"
            >
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
