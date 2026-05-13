import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Palette, X, Check } from 'lucide-react';
import { useStore } from '../store/useStore';
import { cn } from '../utils/cn';

const THEME_ICONS: Record<string, string> = {
  pokemon: '🔴',
  ocean: '🌊',
  forest: '🌲',
  galaxy: '✨',
  sunset: '🌅',
};

interface ThemeSelectorProps {
  variant?: 'icon' | 'button';
}

export function ThemeSelector({ variant = 'icon' }: ThemeSelectorProps) {
  const { theme } = useStore();
  const [isOpen, setIsOpen] = useState(false);

  if (variant === 'button') {
    return (
      <>
        <button
          onClick={() => setIsOpen(true)}
          className={cn(
            'w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all',
            theme === 'dark'
              ? 'bg-gray-800/50 hover:bg-gray-800'
              : 'bg-gray-100 hover:bg-gray-200'
          )}
        >
          <Palette className="w-5 h-5 text-purple-500" />
          <span>Color Theme</span>
        </button>

        <ThemeModal isOpen={isOpen} onClose={() => setIsOpen(false)} />
      </>
    );
  }

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className={cn(
          'p-2 rounded-xl transition-all',
          theme === 'dark'
            ? 'hover:bg-gray-800 text-gray-400 hover:text-white'
            : 'hover:bg-gray-100 text-gray-600 hover:text-gray-900'
        )}
        title="Change Theme"
      >
        <Palette className="w-5 h-5" />
      </button>

      <ThemeModal isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}

interface ThemeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

function ThemeModal({ isOpen, onClose }: ThemeModalProps) {
  const { theme, colorTheme, setColorTheme, availableThemes } = useStore();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className={cn(
              'fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50',
              'w-full max-w-md p-6 rounded-2xl',
              'backdrop-blur-xl border shadow-2xl',
              theme === 'dark'
                ? 'bg-gray-900/95 border-gray-800'
                : 'bg-white/95 border-gray-200'
            )}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Palette className="w-5 h-5" />
                Choose Theme
              </h2>
              <button
                onClick={onClose}
                className={cn(
                  'p-2 rounded-lg transition-all',
                  theme === 'dark'
                    ? 'hover:bg-gray-800 text-gray-400'
                    : 'hover:bg-gray-100 text-gray-600'
                )}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Theme Options */}
            <div className="space-y-3">
              {availableThemes.map((themeOption) => {
                const isSelected = colorTheme === themeOption.id;
                const colors: Record<string, string> = {
                  pokemon: 'from-red-500 via-yellow-500 to-red-500',
                  ocean: 'from-blue-500 via-cyan-500 to-blue-500',
                  forest: 'from-green-500 via-emerald-500 to-green-500',
                  galaxy: 'from-purple-500 via-pink-500 to-purple-500',
                  sunset: 'from-orange-500 via-rose-500 to-orange-500',
                };

                return (
                  <motion.button
                    key={themeOption.id}
                    onClick={() => setColorTheme(themeOption.id)}
                    className={cn(
                      'w-full flex items-center gap-4 p-4 rounded-xl transition-all border-2',
                      isSelected
                        ? 'border-transparent bg-gradient-to-r ' + colors[themeOption.id] + ' text-white shadow-lg'
                        : theme === 'dark'
                          ? 'border-gray-700 bg-gray-800/50 hover:border-gray-600'
                          : 'border-gray-200 bg-gray-50 hover:border-gray-300'
                    )}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {/* Theme Icon */}
                    <span className="text-3xl">
                      {THEME_ICONS[themeOption.id]}
                    </span>

                    {/* Theme Info */}
                    <div className="flex-1 text-left">
                      <h3 className="font-semibold text-lg">{themeOption.name}</h3>
                      <p className={cn(
                        'text-sm',
                        isSelected ? 'text-white/80' : theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                      )}>
                        {themeOption.primary} & {themeOption.secondary} theme
                      </p>
                    </div>

                    {/* Check mark */}
                    {isSelected && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center"
                      >
                        <Check className="w-4 h-4" />
                      </motion.div>
                    )}
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
