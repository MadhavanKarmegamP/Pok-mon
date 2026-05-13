import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Zap, Filter, Sword } from 'lucide-react';
import { useStore } from '../store/useStore';
import { cn } from '../utils/cn';
import { getMoveList, getMove } from '../api/pokeapi';
import { SearchBar } from '../components/SearchBar';
import { TypeBadge } from '../components/TypeBadge';
import { Loading } from '../components/Loading';
import { POKEMON_TYPES, TYPE_COLORS } from '../types/pokemon';

interface MoveData {
  id: number;
  name: string;
  type: string;
  power: number | null;
  pp: number;
  accuracy: number | null;
  damage_class: string;
  effect: string;
}

export function MovesPage() {
  const { theme } = useStore();
  const [moves, setMoves] = useState<MoveData[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);

  useEffect(() => {
    async function loadMoves() {
      setLoading(true);
      try {
        const list = await getMoveList(200, 0);
        const movePromises = list.results.map(async (m) => {
          try {
            const data = await getMove(m.name);
            return {
              id: data.id,
              name: data.name,
              type: data.type.name,
              power: data.power,
              pp: data.pp,
              accuracy: data.accuracy,
              damage_class: data.damage_class.name,
              effect: data.effect_entries.find(e => e.language.name === 'en')?.short_effect || '',
            };
          } catch {
            return null;
          }
        });
        const results = await Promise.all(movePromises);
        setMoves(results.filter((m): m is MoveData => m !== null));
      } catch (error) {
        console.error('Error loading moves:', error);
      } finally {
        setLoading(false);
      }
    }
    loadMoves();
  }, []);

  const filteredMoves = useMemo(() => {
    return moves.filter(move => {
      const matchesSearch = move.name.toLowerCase().includes(search.toLowerCase());
      const matchesType = !typeFilter || move.type === typeFilter;
      const matchesCategory = !categoryFilter || move.damage_class === categoryFilter;
      return matchesSearch && matchesType && matchesCategory;
    });
  }, [moves, search, typeFilter, categoryFilter]);

  const categories = ['physical', 'special', 'status'];

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-bold mb-4"
          >
            <Zap className="w-10 h-10 inline text-yellow-500 mr-2" />
            Move Database
          </motion.h1>
          <p className={cn(
            'text-lg',
            theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
          )}>
            Explore all Pokémon moves with detailed stats and effects
          </p>
        </div>

        {/* Filters */}
        <div className="mb-8 space-y-4">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search moves..."
          />

          <div className="flex flex-wrap gap-4">
            {/* Type Filter */}
            <div className={cn(
              'rounded-xl p-4',
              'backdrop-blur-xl border',
              theme === 'dark'
                ? 'bg-gray-900/60 border-gray-800'
                : 'bg-white/80 border-gray-200'
            )}>
              <h3 className="text-sm font-semibold mb-2 flex items-center gap-2">
                <Filter className="w-4 h-4" />
                Type
              </h3>
              <div className="flex flex-wrap gap-1">
                <button
                  onClick={() => setTypeFilter(null)}
                  className={cn(
                    'px-2 py-1 rounded text-xs font-medium transition-all',
                    !typeFilter
                      ? 'bg-red-500 text-white'
                      : theme === 'dark'
                        ? 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  )}
                >
                  All
                </button>
                {POKEMON_TYPES.map((type) => (
                  <button
                    key={type}
                    onClick={() => setTypeFilter(typeFilter === type ? null : type)}
                    className={cn(
                      'px-2 py-1 rounded text-xs font-medium capitalize transition-all',
                      typeFilter === type
                        ? TYPE_COLORS[type] + ' text-white'
                        : theme === 'dark'
                          ? 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    )}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            {/* Category Filter */}
            <div className={cn(
              'rounded-xl p-4',
              'backdrop-blur-xl border',
              theme === 'dark'
                ? 'bg-gray-900/60 border-gray-800'
                : 'bg-white/80 border-gray-200'
            )}>
              <h3 className="text-sm font-semibold mb-2 flex items-center gap-2">
                <Sword className="w-4 h-4" />
                Category
              </h3>
              <div className="flex gap-2">
                <button
                  onClick={() => setCategoryFilter(null)}
                  className={cn(
                    'px-3 py-1 rounded text-sm font-medium transition-all',
                    !categoryFilter
                      ? 'bg-red-500 text-white'
                      : theme === 'dark'
                        ? 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  )}
                >
                  All
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategoryFilter(categoryFilter === cat ? null : cat)}
                    className={cn(
                      'px-3 py-1 rounded text-sm font-medium capitalize transition-all',
                      categoryFilter === cat
                        ? cat === 'physical' 
                          ? 'bg-red-500 text-white'
                          : cat === 'special'
                            ? 'bg-blue-500 text-white'
                            : 'bg-gray-500 text-white'
                        : theme === 'dark'
                          ? 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    )}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Results */}
        <div className={cn(
          'mb-4',
          theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
        )}>
          Showing <span className="font-semibold text-purple-500">{filteredMoves.length}</span> moves
        </div>

        {loading ? (
          <Loading text="Loading moves..." />
        ) : (
          <div className="grid gap-2">
            {/* Header */}
            <div className={cn(
              'grid grid-cols-12 gap-4 px-4 py-2 rounded-xl text-sm font-semibold',
              theme === 'dark' ? 'bg-gray-800/50 text-gray-400' : 'bg-gray-100 text-gray-500'
            )}>
              <div className="col-span-4">Name</div>
              <div className="col-span-2">Type</div>
              <div className="col-span-1 text-center">Cat.</div>
              <div className="col-span-1 text-center">Power</div>
              <div className="col-span-1 text-center">Acc.</div>
              <div className="col-span-1 text-center">PP</div>
              <div className="col-span-2">Effect</div>
            </div>

            {/* Move List */}
            {filteredMoves.map((move, index) => (
              <motion.div
                key={move.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.02 }}
                className={cn(
                  'grid grid-cols-12 gap-4 px-4 py-3 rounded-xl items-center',
                  'backdrop-blur-xl border transition-all hover:border-red-500/50',
                  theme === 'dark'
                    ? 'bg-gray-900/60 border-gray-800'
                    : 'bg-white/80 border-gray-200'
                )}
              >
                <div className="col-span-4 font-medium capitalize">
                  {move.name.replace('-', ' ')}
                </div>
                <div className="col-span-2">
                  <TypeBadge type={move.type} size="sm" />
                </div>
                <div className="col-span-1 text-center">
                  <span className={cn(
                    'inline-block px-2 py-0.5 rounded text-xs font-medium capitalize',
                    move.damage_class === 'physical' && 'bg-red-500/20 text-red-400',
                    move.damage_class === 'special' && 'bg-blue-500/20 text-blue-400',
                    move.damage_class === 'status' && 'bg-gray-500/20 text-gray-400'
                  )}>
                    {move.damage_class === 'physical' ? '⚔️' : move.damage_class === 'special' ? '✨' : '🔄'}
                  </span>
                </div>
                <div className="col-span-1 text-center font-mono">
                  {move.power || '—'}
                </div>
                <div className="col-span-1 text-center font-mono">
                  {move.accuracy ? `${move.accuracy}%` : '—'}
                </div>
                <div className="col-span-1 text-center font-mono">
                  {move.pp}
                </div>
                <div className={cn(
                  'col-span-2 text-xs truncate',
                  theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                )}>
                  {move.effect}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
