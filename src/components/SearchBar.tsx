import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Clock, TrendingUp } from 'lucide-react';
import { useStore } from '../store/useStore';
import { cn } from '../utils/cn';
import { formatPokemonName } from '../api/pokeapi';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  suggestions?: string[];
  onSuggestionClick?: (suggestion: string) => void;
}

export function SearchBar({ 
  value, 
  onChange, 
  placeholder = 'Search Pokémon...',
  suggestions = [],
  onSuggestionClick
}: SearchBarProps) {
  const { theme, recentSearches, addRecentSearch, clearRecentSearches } = useStore();
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const showSuggestions = isFocused && (suggestions.length > 0 || recentSearches.length > 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (value.trim()) {
      addRecentSearch(value.trim());
      onSuggestionClick?.(value.trim());
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    onChange(suggestion);
    addRecentSearch(suggestion);
    onSuggestionClick?.(suggestion);
    setIsFocused(false);
    inputRef.current?.blur();
  };

  return (
    <div className="relative w-full max-w-2xl">
      <form onSubmit={handleSubmit}>
        <div className={cn(
          'relative flex items-center rounded-2xl overflow-hidden transition-all duration-300',
          'backdrop-blur-xl border',
          theme === 'dark'
            ? 'bg-gray-900/60 border-gray-800'
            : 'bg-white/80 border-gray-200',
          isFocused && 'ring-2 ring-red-500/50 border-transparent'
        )}>
          <Search className={cn(
            'absolute left-4 w-5 h-5',
            theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
          )} />
          <input
            ref={inputRef}
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setTimeout(() => setIsFocused(false), 200)}
            placeholder={placeholder}
            className={cn(
              'w-full py-4 pl-12 pr-12 bg-transparent outline-none',
              'placeholder:text-gray-500',
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            )}
          />
          {value && (
            <button
              type="button"
              onClick={() => onChange('')}
              className={cn(
                'absolute right-4 p-1 rounded-full transition-colors',
                theme === 'dark' 
                  ? 'hover:bg-gray-800 text-gray-500' 
                  : 'hover:bg-gray-100 text-gray-400'
              )}
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </form>

      <AnimatePresence>
        {showSuggestions && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={cn(
              'absolute top-full left-0 right-0 mt-2 rounded-xl overflow-hidden z-50',
              'backdrop-blur-xl border shadow-2xl',
              theme === 'dark'
                ? 'bg-gray-900/95 border-gray-800'
                : 'bg-white/95 border-gray-200'
            )}
          >
            {/* Suggestions */}
            {suggestions.length > 0 && (
              <div className="p-2">
                <div className={cn(
                  'px-3 py-2 text-xs font-semibold uppercase tracking-wider',
                  theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                )}>
                  <TrendingUp className="w-3 h-3 inline mr-2" />
                  Suggestions
                </div>
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => handleSuggestionClick(suggestion)}
                    className={cn(
                      'w-full px-4 py-2 text-left rounded-lg transition-colors',
                      theme === 'dark'
                        ? 'hover:bg-gray-800 text-gray-300'
                        : 'hover:bg-gray-100 text-gray-700'
                    )}
                  >
                    {formatPokemonName(suggestion)}
                  </button>
                ))}
              </div>
            )}

            {/* Recent searches */}
            {recentSearches.length > 0 && suggestions.length === 0 && (
              <div className="p-2">
                <div className="flex items-center justify-between px-3 py-2">
                  <span className={cn(
                    'text-xs font-semibold uppercase tracking-wider',
                    theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                  )}>
                    <Clock className="w-3 h-3 inline mr-2" />
                    Recent
                  </span>
                  <button
                    onClick={clearRecentSearches}
                    className="text-xs text-red-500 hover:text-red-400"
                  >
                    Clear
                  </button>
                </div>
                {recentSearches.map((search, index) => (
                  <button
                    key={index}
                    onClick={() => handleSuggestionClick(search)}
                    className={cn(
                      'w-full px-4 py-2 text-left rounded-lg transition-colors',
                      theme === 'dark'
                        ? 'hover:bg-gray-800 text-gray-300'
                        : 'hover:bg-gray-100 text-gray-700'
                    )}
                  >
                    {search}
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
