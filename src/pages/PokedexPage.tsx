import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSearchParams } from 'react-router-dom';
import { 
  Filter, Grid, List, X, 
  Sparkles, Search
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { cn } from '../utils/cn';
import { getPokemon } from '../api/pokeapi';
import { PokemonCard } from '../components/PokemonCard';
import { PokemonLoadingCard } from '../components/Loading';
import { SearchBar } from '../components/SearchBar';
import { TypeBadge } from '../components/TypeBadge';
import { 
  Pokemon, 
  POKEMON_TYPES, 
  GENERATIONS, 
  PokemonGeneration
} from '../types/pokemon';

const ITEMS_PER_PAGE = 24;

export function PokedexPage() {
  const { theme, filters, setFilters, resetFilters } = useStore();
  const [searchParams] = useSearchParams();
  const [pokemon, setPokemon] = useState<Pokemon[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Initialize filters from URL
  useEffect(() => {
    const gen = searchParams.get('generation');
    if (gen && !isNaN(Number(gen))) {
      setFilters({ generation: Number(gen) as PokemonGeneration });
    }
  }, [searchParams, setFilters]);

  // Load Pokemon
  useEffect(() => {
    async function loadPokemon() {
      setLoading(true);
      try {
        const genFilter = filters.generation as PokemonGeneration | null;
        const start = genFilter ? GENERATIONS[genFilter as PokemonGeneration].start : 1;
        const end = genFilter ? GENERATIONS[genFilter as PokemonGeneration].end : 151;
        
        const promises = [];
        for (let i = start; i <= Math.min(start + ITEMS_PER_PAGE * 2 - 1, end); i++) {
          promises.push(getPokemon(i));
        }
        
        const results = await Promise.all(promises);
        setPokemon(results);
      } catch (error) {
        console.error('Error loading Pokemon:', error);
      } finally {
        setLoading(false);
      }
    }
    loadPokemon();
  }, [filters.generation]);

  // Filter and sort Pokemon
  const filteredPokemon = useMemo(() => {
    let result = [...pokemon];

    // Search filter
    if (filters.search) {
      const search = filters.search.toLowerCase();
      result = result.filter(p => 
        p.name.toLowerCase().includes(search) ||
        p.id.toString() === search
      );
    }

    // Type filter
    if (filters.types.length > 0) {
      result = result.filter(p =>
        p.types.some(t => filters.types.includes(t.type.name))
      );
    }

    // Sort
    result.sort((a, b) => {
      let comparison = 0;
      switch (filters.sortBy) {
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        case 'stats':
          const aTotal = a.stats.reduce((sum, s) => sum + s.base_stat, 0);
          const bTotal = b.stats.reduce((sum, s) => sum + s.base_stat, 0);
          comparison = bTotal - aTotal;
          break;
        default:
          comparison = a.id - b.id;
      }
      return filters.sortOrder === 'desc' ? -comparison : comparison;
    });

    return result;
  }, [pokemon, filters]);

  const loadMore = async () => {
    const genFilter = filters.generation as PokemonGeneration | null;
    const end = genFilter ? GENERATIONS[genFilter as PokemonGeneration].end : 151;
    const nextPage = page + 1;
    const start = (genFilter ? GENERATIONS[genFilter as PokemonGeneration].start : 1) + (nextPage - 1) * ITEMS_PER_PAGE;
    
    if (start > end) return;
    
    setLoading(true);
    try {
      const promises = [];
      for (let i = start; i <= Math.min(start + ITEMS_PER_PAGE - 1, end); i++) {
        promises.push(getPokemon(i));
      }
      const results = await Promise.all(promises);
      setPokemon(prev => [...prev, ...results]);
      setPage(nextPage);
    } catch (error) {
      console.error('Error loading more Pokemon:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleType = (type: string) => {
    const types = filters.types.includes(type)
      ? filters.types.filter(t => t !== type)
      : [...filters.types, type];
    setFilters({ types });
  };

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-bold mb-4"
          >
            <Sparkles className="w-10 h-10 inline text-purple-500 mr-2" />
            Pokédex
          </motion.h1>
          <p className={cn(
            'text-lg',
            theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
          )}>
            Discover all Pokémon across every generation
          </p>
        </div>

        {/* Search and Filter Controls */}
        <div className="mb-8 space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <SearchBar
                value={filters.search}
                onChange={(search) => setFilters({ search })}
                placeholder="Search by name or number..."
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={cn(
                  'flex items-center gap-2 px-4 py-3 rounded-xl font-medium transition-all',
                  'backdrop-blur-xl border',
                  showFilters
                    ? 'bg-gradient-to-r from-red-500/20 to-yellow-500/20 border-red-500/50 text-yellow-400'
                    : theme === 'dark'
                      ? 'bg-gray-900/60 border-gray-800 hover:border-gray-700'
                      : 'bg-white/80 border-gray-200 hover:border-gray-300'
                )}
              >
                <Filter className="w-5 h-5" />
                Filters
                {(filters.types.length > 0 || filters.generation) && (
                  <span className="w-5 h-5 rounded-full bg-gradient-to-r from-red-500 to-yellow-500 text-white text-xs flex items-center justify-center">
                    {filters.types.length + (filters.generation ? 1 : 0)}
                  </span>
                )}
              </button>
              <div className={cn(
                'flex rounded-xl overflow-hidden border',
                theme === 'dark' ? 'border-gray-800' : 'border-gray-200'
              )}>
                <button
                  onClick={() => setViewMode('grid')}
                  className={cn(
                    'p-3 transition-colors',
                    viewMode === 'grid'
                      ? 'bg-purple-500 text-white'
                      : theme === 'dark' ? 'bg-gray-900/60 hover:bg-gray-800' : 'bg-white hover:bg-gray-100'
                  )}
                >
                  <Grid className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={cn(
                    'p-3 transition-colors',
                    viewMode === 'list'
                      ? 'bg-purple-500 text-white'
                      : theme === 'dark' ? 'bg-gray-900/60 hover:bg-gray-800' : 'bg-white hover:bg-gray-100'
                  )}
                >
                  <List className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Filter Panel */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className={cn(
                  'rounded-2xl overflow-hidden',
                  'backdrop-blur-xl border',
                  theme === 'dark'
                    ? 'bg-gray-900/60 border-gray-800'
                    : 'bg-white/80 border-gray-200'
                )}
              >
                <div className="p-6 space-y-6">
                  {/* Generation Filter */}
                  <div>
                    <h3 className={cn(
                      'text-sm font-semibold uppercase tracking-wider mb-3',
                      theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                    )}>
                      Generation
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(GENERATIONS).map(([gen, data]) => (
                        <button
                          key={gen}
                          onClick={() => setFilters({ 
                            generation: filters.generation === Number(gen) ? null : Number(gen) as PokemonGeneration 
                          })}
                          className={cn(
                            'px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
                            filters.generation === Number(gen)
                              ? 'bg-gradient-to-r from-red-500 to-yellow-500 text-white'
                              : theme === 'dark'
                                ? 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          )}
                        >
                          {data.region}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Type Filter */}
                  <div>
                    <h3 className={cn(
                      'text-sm font-semibold uppercase tracking-wider mb-3',
                      theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                    )}>
                      Types
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {POKEMON_TYPES.map((type) => (
                        <TypeBadge
                          key={type}
                          type={type}
                          size="sm"
                          onClick={() => toggleType(type)}
                          selected={filters.types.includes(type)}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Sort Options */}
                  <div>
                    <h3 className={cn(
                      'text-sm font-semibold uppercase tracking-wider mb-3',
                      theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                    )}>
                      Sort By
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { value: 'id', label: 'Number' },
                        { value: 'name', label: 'Name' },
                        { value: 'stats', label: 'Base Stats' },
                      ].map(({ value, label }) => (
                        <button
                          key={value}
                          onClick={() => setFilters({ sortBy: value as 'id' | 'name' | 'stats' })}
                          className={cn(
                            'px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
                            filters.sortBy === value
                              ? 'bg-gradient-to-r from-red-500 to-yellow-500 text-white'
                              : theme === 'dark'
                                ? 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          )}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Reset Filters */}
                  <button
                    onClick={resetFilters}
                    className={cn(
                      'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium',
                      'text-red-500 hover:bg-red-500/10 transition-colors'
                    )}
                  >
                    <X className="w-4 h-4" />
                    Reset Filters
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Results Count */}
        <div className={cn(
          'mb-6 flex items-center justify-between',
          theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
        )}>
          <p>
            Showing <span className="font-semibold bg-gradient-to-r from-red-500 to-yellow-500 bg-clip-text text-transparent">{filteredPokemon.length}</span> Pokémon
          </p>
        </div>

        {/* Pokemon Grid */}
        {loading && pokemon.length === 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {[...Array(12)].map((_, i) => (
              <PokemonLoadingCard key={i} />
            ))}
          </div>
        ) : (
          <>
            <div className={cn(
              viewMode === 'grid'
                ? 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4'
                : 'space-y-4'
            )}>
              {filteredPokemon.map((p, index) => (
                <PokemonCard key={p.id} pokemon={p} index={index} />
              ))}
            </div>

            {/* Load More */}
            {!filters.search && filteredPokemon.length > 0 && (
              <div className="mt-8 text-center">
                <button
                  onClick={loadMore}
                  disabled={loading}
                  className={cn(
                    'px-8 py-3 rounded-xl font-medium transition-all',
                    'bg-gradient-to-r from-red-600 via-yellow-500 to-red-600 text-white',
                    'hover:from-red-700 hover:via-yellow-600 hover:to-red-700',
                    'disabled:opacity-50 disabled:cursor-not-allowed'
                  )}
                >
                  {loading ? 'Loading...' : 'Load More'}
                </button>
              </div>
            )}

            {filteredPokemon.length === 0 && !loading && (
              <div className="text-center py-20">
                <Search className="w-16 h-16 mx-auto mb-4 opacity-30" />
                <h3 className="text-xl font-semibold mb-2">No Pokémon Found</h3>
                <p className={theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}>
                  Try adjusting your search or filters
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
