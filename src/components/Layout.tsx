import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useLocation } from 'react-router-dom';
import { 
  Home, Book, Swords, Sparkles, Zap,
  Sun, Moon, Menu, X, Heart, Package
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { cn } from '../utils/cn';
import { ThemeSelector } from './ThemeSelector';

const navItems = [
  { path: '/', icon: Home, label: 'Home' },
  { path: '/pokedex', icon: Book, label: 'Pokédex' },
  { path: '/moves', icon: Zap, label: 'Moves' },
  { path: '/abilities', icon: Sparkles, label: 'Abilities' },
  { path: '/types', icon: Swords, label: 'Types' },
  { path: '/team-builder', icon: Package, label: 'Team Builder' },
  { path: '/favorites', icon: Heart, label: 'Favorites' },
];

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { theme, toggleTheme, sidebarOpen, setSidebarOpen } = useStore();
  const location = useLocation();

  return (
    <div className={cn(
      'min-h-screen transition-colors duration-300',
      theme === 'dark' 
        ? 'bg-gray-950 text-white' 
        : 'bg-gray-50 text-gray-900'
    )}>
      {/* Background gradient - Poké Ball theme */}
      <div className="fixed inset-0 pointer-events-none">
        <div className={cn(
          'absolute inset-0',
          theme === 'dark'
            ? 'bg-gradient-to-br from-gray-900 via-gray-950 to-black'
            : 'bg-gradient-to-br from-white via-red-50/30 to-white'
        )} />
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-red-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-red-500/5 rounded-full blur-3xl" />
        {/* Poké Ball pattern */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border-[100px] border-red-500/5 rounded-full blur-xl" />
      </div>

      {/* Mobile Header */}
      <header className={cn(
        'lg:hidden fixed top-0 left-0 right-0 z-50',
        'backdrop-blur-xl border-b',
        theme === 'dark' 
          ? 'bg-gray-900/80 border-gray-800' 
          : 'bg-white/80 border-gray-200'
      )}>
        <div className="flex items-center justify-between px-4 h-16">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg hover:bg-gray-200/20"
          >
            <Menu className="w-6 h-6" />
          </button>
          <Link to="/" className="flex items-center gap-3">
            <motion.div 
              className="relative w-10 h-10"
              whileHover={{ scale: 1.1, rotate: 180 }}
              transition={{ duration: 0.3 }}
            >
              {/* Poké Ball with Pokémon Symbol */}
              <div className="w-10 h-10 rounded-full bg-gradient-to-b from-red-600 via-red-500 to-white border-4 border-gray-900 relative overflow-hidden shadow-lg">
                <div className="absolute top-1/2 left-0 right-0 h-1.5 bg-gray-900 -translate-y-1/2 z-10" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full border-4 border-gray-900 z-20 flex items-center justify-center">
                  <span className="text-[8px]">⚡</span>
                </div>
              </div>
            </motion.div>
            <div>
              <span className="font-bold text-xl bg-gradient-to-r from-red-600 via-yellow-500 to-red-600 bg-clip-text text-transparent">
                Pokémon World
              </span>
            </div>
          </Link>
          <div className="flex items-center gap-1">
            <ThemeSelector />
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg hover:bg-gray-200/20"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Sidebar Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className={cn(
        'fixed top-0 left-0 z-50 h-full w-64 transition-transform duration-300',
        'backdrop-blur-xl border-r',
        theme === 'dark' 
          ? 'bg-gray-900/95 border-gray-800' 
          : 'bg-white/95 border-gray-200',
        sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      )}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className={cn(
            'flex items-center justify-between px-6 h-20 border-b',
            theme === 'dark' ? 'border-gray-800' : 'border-gray-200'
          )}>
<Link to="/" className="flex items-center gap-3">
                <motion.div 
                  className="relative w-12 h-12"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                  whileHover={{ scale: 1.1 }}
                >
                  {/* Poké Ball with Pokémon Lightning Symbol */}
                  <div className="w-12 h-12 rounded-full bg-gradient-to-b from-red-600 via-red-500 to-white border-4 border-gray-900 relative overflow-hidden shadow-lg">
                    <div className="absolute top-1/2 left-0 right-0 h-1.5 bg-gray-900 -translate-y-1/2 z-10" />
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full border-4 border-gray-900 z-20 flex items-center justify-center">
                      <span className="text-[10px] font-bold text-yellow-500">⚡</span>
                    </div>
                  </div>
                </motion.div>
                <div>
                  <h1 className="font-bold text-lg bg-gradient-to-r from-red-600 via-yellow-500 to-red-600 bg-clip-text text-transparent">
                    Pokémon
                  </h1>
                  <p className="text-xs text-yellow-600 font-semibold">World</p>
                </div>
              </Link>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-2 rounded-lg hover:bg-gray-200/20"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
            {navItems.map(({ path, icon: Icon, label }) => {
              const isActive = location.pathname === path;
              return (
                <Link
                  key={path}
                  to={path}
                  onClick={() => setSidebarOpen(false)}
                  className={cn(
                    'flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200',
                    isActive
                      ? theme === 'dark'
                        ? 'bg-gradient-to-r from-red-500/20 to-yellow-500/20 text-white'
                        : 'bg-gradient-to-r from-red-100 to-yellow-100 text-gray-900'
                      : theme === 'dark'
                        ? 'hover:bg-gray-800/50 text-gray-400 hover:text-white'
                        : 'hover:bg-gray-100 text-gray-600 hover:text-gray-900'
                  )}
                >
                  <Icon className={cn('w-5 h-5', isActive && 'text-purple-500')} />
                  <span className="font-medium">{label}</span>
                  {isActive && (
                    <motion.div
                      layoutId="activeNav"
                      className="ml-auto w-1.5 h-1.5 rounded-full bg-red-500"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Theme Toggle */}
          <div className={cn(
            'p-4 border-t space-y-2',
            theme === 'dark' ? 'border-gray-800' : 'border-gray-200'
          )}>
            <ThemeSelector variant="button" />
            <button
              onClick={toggleTheme}
              className={cn(
                'w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all',
                theme === 'dark'
                  ? 'bg-gray-800/50 hover:bg-gray-800'
                  : 'bg-gray-100 hover:bg-gray-200'
              )}
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-5 h-5 text-yellow-400" />
                  <span>Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="w-5 h-5 text-red-500" />
                  <span>Dark Mode</span>
                </>
              )}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="lg:ml-64 min-h-screen pt-16 lg:pt-0">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
          className="relative z-10"
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
