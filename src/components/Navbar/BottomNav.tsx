import { NavLink } from 'react-router-dom';
import {
  HomeIcon,
  PlusCircleIcon,
  StarIcon,
  FolderIcon,
  UserIcon,
} from '@heroicons/react/24/outline';
import {
  HomeIcon as HomeIconSolid,
  PlusCircleIcon as PlusCircleIconSolid,
  StarIcon as StarIconSolid,
  FolderIcon as FolderIconSolid,
  UserIcon as UserIconSolid,
} from '@heroicons/react/24/solid';

const navItems = [
  { to: '/dashboard', icon: HomeIcon, activeIcon: HomeIconSolid, label: 'Home' },
  { to: '/favorites', icon: StarIcon, activeIcon: StarIconSolid, label: 'Favorites' },
  { to: '/prompts/new', icon: PlusCircleIcon, activeIcon: PlusCircleIconSolid, label: 'Create' },
  { to: '/folders', icon: FolderIcon, activeIcon: FolderIconSolid, label: 'Folders' },
  { to: '/profile', icon: UserIcon, activeIcon: UserIconSolid, label: 'Profile' },
];

export const BottomNav = () => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-gray-950/90 backdrop-blur-xl border-t border-white/10 z-30 lg:hidden safe-area-bottom">
      <div className="flex items-center justify-around h-16 px-2">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all ${
                isActive ? 'text-purple-400' : 'text-gray-500'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive ? (
                  <item.activeIcon className="w-5 h-5" />
                ) : (
                  <item.icon className="w-5 h-5" />
                )}
                <span className="text-[10px] font-medium">{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
};
