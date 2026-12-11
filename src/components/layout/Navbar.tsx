import React, { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Gamepad2,
  Search,
  Menu,
  Compass,
  Grid2x2,
  MessageSquareText,
  User,
  LogOut,
  LogIn,
  Database,
  Star,
  Sparkles,
} from 'lucide-react';
import { Drawer, Dropdown, Avatar, Badge, App as AntdApp } from 'antd';
import type { MenuProps } from 'antd';
import { useAuthStore } from '../../store/useAuthStore';
import { useLibraryStore } from '../../store/useLibraryStore';
import { useQuickSearch } from '../../hooks/useGames';
import { getRawgApiKey } from '../../services/rawgApi';
import { SafeImage } from '../common/SafeImage';
import { ApiConfigModal } from '../common/ApiConfigModal';

const NAV_LINKS = [
  { to: '/', label: 'Home', icon: Sparkles },
  { to: '/catalog', label: 'Catalog', icon: Compass },
  { to: '/categories', label: 'Categories', icon: Grid2x2 },
  { to: '/community', label: 'Community', icon: MessageSquareText },
];

export const Navbar: React.FC = () => {
  const { message } = AntdApp.useApp();
  const navigate = useNavigate();
  const { currentUser, logout } = useAuthStore();
  const libraryCount = useLibraryStore((s) => s.library.length);

  const [searchValue, setSearchValue] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [apiModalOpen, setApiModalOpen] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchValue), 220);
    return () => clearTimeout(timer);
  }, [searchValue]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const { data: quickResults, isFetching } = useQuickSearch(debouncedQuery);
  const hasRawgKey = Boolean(getRawgApiKey());

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchValue.trim()) {
      navigate('/catalog');
      return;
    }
    setDropdownOpen(false);
    navigate(`/catalog?search=${encodeURIComponent(searchValue.trim())}`);
  };

  const userMenuItems: MenuProps['items'] = currentUser
    ? [
        {
          key: 'profile',
          icon: <User className="h-4 w-4" />,
          label: 'My Profile & Library',
          onClick: () => navigate('/profile'),
        },
        {
          key: 'api',
          icon: <Database className="h-4 w-4" />,
          label: 'RAWG API Settings',
          onClick: () => setApiModalOpen(true),
        },
        { type: 'divider' },
        {
          key: 'logout',
          danger: true,
          icon: <LogOut className="h-4 w-4" />,
          label: 'Log Out',
          onClick: () => {
            logout();
            message.info('You have been logged out.');
            navigate('/');
          },
        },
      ]
    : [];

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#07080d]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-200 hover:border-violet-400/50 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <Link to="/" className="group flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-blue-500 shadow-neon-sm transition-transform duration-300 group-hover:scale-105">
                <Gamepad2 className="h-5 w-5 text-white" />
              </div>
              <span className="font-display text-xl font-bold tracking-tight text-white">
                Game<span className="text-violet-400">Verse</span>
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition-all ${
                      isActive
                        ? 'border border-violet-500/35 bg-violet-500/15 text-white shadow-neon-sm'
                        : 'border border-transparent text-slate-400 hover:bg-white/5 hover:text-white'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          {/* Search Bar */}
          <div ref={searchBoxRef} className="relative hidden flex-1 max-w-md md:block">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchValue}
                onFocus={() => setDropdownOpen(true)}
                onChange={(e) => {
                  setSearchValue(e.target.value);
                  setDropdownOpen(true);
                }}
                placeholder="Search games, genres, studios..."
                className="h-10 w-full rounded-xl border border-white/10 bg-[#111422] pl-10 pr-4 text-sm text-white placeholder-slate-500 outline-none transition-all focus:border-violet-500/70 focus:bg-[#14182a] focus:ring-2 focus:ring-violet-500/20"
              />
            </form>

            {dropdownOpen && debouncedQuery.trim().length >= 2 && (
              <div className="absolute left-0 right-0 top-12 z-50 overflow-hidden rounded-2xl border border-white/10 bg-[#101320]/95 p-2 shadow-2xl backdrop-blur-xl">
                {isFetching ? (
                  <div className="p-4 text-center text-xs text-slate-400">Searching GameVerse...</div>
                ) : quickResults?.results.length ? (
                  <div className="space-y-1">
                    {quickResults.results.map((game) => (
                      <Link
                        key={game.id}
                        to={`/games/${game.slug}`}
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-white/5"
                      >
                        <SafeImage
                          src={game.background_image}
                          alt={game.name}
                          className="h-11 w-16 shrink-0 rounded-lg"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-semibold text-white">{game.name}</div>
                          <div className="flex items-center gap-2 text-xs text-slate-400">
                            <span>{game.genres[0]?.name || 'Game'}</span>
                            <span>•</span>
                            <span className="inline-flex items-center gap-1 text-amber-300">
                              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                              {game.rating.toFixed(1)}
                            </span>
                          </div>
                        </div>
                      </Link>
                    ))}
                    <button
                      type="button"
                      onClick={() => {
                        setDropdownOpen(false);
                        navigate(`/catalog?search=${encodeURIComponent(searchValue.trim())}`);
                      }}
                      className="mt-1 w-full cursor-pointer rounded-xl border-0 bg-violet-600/20 py-2 text-center text-xs font-semibold text-violet-300 hover:bg-violet-600/30"
                    >
                      View all results for &ldquo;{searchValue.trim()}&rdquo;
                    </button>
                  </div>
                ) : (
                  <div className="p-4 text-center text-xs text-slate-400">
                    No matching games found. Press Enter to browse catalog.
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setApiModalOpen(true)}
              title="Configure RAWG API"
              className="hidden items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-violet-400/50 hover:text-white sm:inline-flex"
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  hasRawgKey ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]' : 'bg-violet-400'
                }`}
              />
              <span>{hasRawgKey ? 'RAWG Live' : 'Curated DB'}</span>
            </button>

            {currentUser ? (
              <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" trigger={['click']}>
                <button
                  type="button"
                  className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 py-1 pl-1.5 pr-3 transition-all hover:border-violet-500/45 hover:bg-white/10"
                >
                  <Badge count={libraryCount} size="small" color="#7c3aed" offset={[-2, 2]}>
                    <Avatar src={currentUser.avatar} size={32} className="border border-violet-400/50" />
                  </Badge>
                  <div className="hidden text-left sm:block">
                    <div className="max-w-[110px] truncate text-xs font-semibold text-white">
                      {currentUser.displayName}
                    </div>
                    <div className="text-[10px] text-violet-300">{currentUser.gamerRank}</div>
                  </div>
                </button>
              </Dropdown>
            ) : (
              <Link
                to="/auth"
                className="gv-btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold text-white"
              >
                <LogIn className="h-4 w-4" />
                <span>Sign In</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <Drawer
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        placement="left"
        width={290}
        title={
          <div className="flex items-center gap-2 text-white">
            <Gamepad2 className="h-5 w-5 text-violet-400" />
            <span className="font-display font-bold">GameVerse</span>
          </div>
        }
      >
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              handleSearchSubmit(e);
              setMobileMenuOpen(false);
            }}
          >
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder="Search games..."
                className="h-10 w-full rounded-xl border border-white/10 bg-[#15192b] pl-9 pr-3 text-sm text-white outline-none focus:border-violet-500"
              />
            </div>
          </form>

          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                      isActive
                        ? 'bg-violet-600/20 text-white border border-violet-500/35'
                        : 'text-slate-300 hover:bg-white/5'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 text-violet-400" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
            <NavLink
              to="/profile"
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                  isActive
                    ? 'bg-violet-600/20 text-white border border-violet-500/35'
                    : 'text-slate-300 hover:bg-white/5'
                }`
              }
            >
              <User className="h-4 w-4 text-sky-400" />
              <span>Profile & Library</span>
            </NavLink>
          </div>

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setApiModalOpen(true);
            }}
            className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-xs font-medium text-slate-300"
          >
            <span className="flex items-center gap-2">
              <Database className="h-4 w-4 text-violet-400" />
              Data Source
            </span>
            <span className="text-violet-300">{hasRawgKey ? 'RAWG Live' : 'Curated DB'}</span>
          </button>
        </div>
      </Drawer>

      <ApiConfigModal open={apiModalOpen} onClose={() => setApiModalOpen(false)} />
    </>
  );
};
