import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Package, Plus, Trash2, AlertTriangle, Shield, X } from 'lucide-react';
import { useStore } from '../store/useStore';
import { cn } from '../utils/cn';
import { getPokemon, formatPokemonName, getPokemonSprite } from '../api/pokeapi';
import { TypeBadge } from '../components/TypeBadge';
import { Loading } from '../components/Loading';
import { Pokemon, TYPE_CHART, POKEMON_TYPES, PokemonTypeName, TeamPokemon } from '../types/pokemon';

export function TeamBuilderPage() {
  const { 
    theme, 
    teams, 
    currentTeam, 
    createTeam, 
    deleteTeam, 
    setCurrentTeam,
    addPokemonToTeam,
    removePokemonFromTeam 
  } = useStore();
  
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTeamName, setNewTeamName] = useState('');
  const [showPokemonPicker, setShowPokemonPicker] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Pokemon[]>([]);
  const [loading, setLoading] = useState(false);

  const handleCreateTeam = () => {
    if (newTeamName.trim()) {
      createTeam(newTeamName.trim());
      setNewTeamName('');
      setShowCreateModal(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setLoading(true);
    try {
      const pokemon = await getPokemon(searchQuery.toLowerCase());
      setSearchResults([pokemon]);
    } catch {
      setSearchResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddPokemon = (pokemon: Pokemon) => {
    if (!currentTeam || currentTeam.pokemon.length >= 6) return;
    
    const teamPokemon: TeamPokemon = {
      id: pokemon.id,
      name: pokemon.name,
      sprite: getPokemonSprite(pokemon),
      types: pokemon.types.map(t => t.type.name),
    };
    
    addPokemonToTeam(teamPokemon);
    setShowPokemonPicker(false);
    setSearchResults([]);
    setSearchQuery('');
  };

  // Calculate team weaknesses
  const getTeamWeaknesses = () => {
    if (!currentTeam) return { weaknesses: {}, resistances: {} };
    
    const weaknesses: Record<string, number> = {};
    const resistances: Record<string, number> = {};
    
    currentTeam.pokemon.forEach(poke => {
      poke.types.forEach(type => {
        POKEMON_TYPES.forEach(attacker => {
          const multiplier = TYPE_CHART[attacker][type as PokemonTypeName];
          if (multiplier > 1) {
            weaknesses[attacker] = (weaknesses[attacker] || 0) + 1;
          } else if (multiplier < 1 && multiplier > 0) {
            resistances[attacker] = (resistances[attacker] || 0) + 1;
          }
        });
      });
    });
    
    return { weaknesses, resistances };
  };

  const { weaknesses, resistances } = getTeamWeaknesses();
  const topWeaknesses = Object.entries(weaknesses)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  const topResistances = Object.entries(resistances)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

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
            <Package className="w-10 h-10 inline text-purple-500 mr-2" />
            Team Builder
          </motion.h1>
          <p className={cn(
            'text-lg',
            theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
          )}>
            Build and analyze your perfect Pokémon team
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Team List */}
          <div className={cn(
            'rounded-2xl p-6',
            'backdrop-blur-xl border',
            theme === 'dark'
              ? 'bg-gray-900/60 border-gray-800'
              : 'bg-white/80 border-gray-200'
          )}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Your Teams</h2>
              <button
                onClick={() => setShowCreateModal(true)}
                className="p-2 rounded-lg bg-red-500 text-white hover:bg-red-600"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>

            {teams.length === 0 ? (
              <div className="text-center py-8">
                <p className={theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}>
                  No teams yet. Create one to get started!
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {teams.map((team) => (
                  <div
                    key={team.id}
                    onClick={() => setCurrentTeam(team)}
                    className={cn(
                      'p-4 rounded-xl cursor-pointer transition-all',
                      currentTeam?.id === team.id
                        ? 'bg-red-500/20 border border-red-500/50'
                        : theme === 'dark'
                          ? 'bg-gray-800/50 hover:bg-gray-800'
                          : 'bg-gray-100 hover:bg-gray-200'
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold">{team.name}</h3>
                        <p className={cn(
                          'text-sm',
                          theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                        )}>
                          {team.pokemon.length}/6 Pokémon
                        </p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteTeam(team.id);
                        }}
                        className="p-2 rounded-lg text-red-500 hover:bg-red-500/20"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    
                    {/* Team preview */}
                    <div className="flex gap-1 mt-2">
                      {team.pokemon.map((p) => (
                        <img
                          key={p.id}
                          src={p.sprite}
                          alt={p.name}
                          className="w-8 h-8"
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Current Team */}
          <div className="lg:col-span-2">
            {currentTeam ? (
              <div className="space-y-6">
                {/* Team Header */}
                <div className={cn(
                  'rounded-2xl p-6',
                  'backdrop-blur-xl border',
                  theme === 'dark'
                    ? 'bg-gray-900/60 border-gray-800'
                    : 'bg-white/80 border-gray-200'
                )}>
                  <h2 className="text-2xl font-bold mb-4">{currentTeam.name}</h2>
                  
                  {/* Pokemon Grid */}
                  <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
                    {currentTeam.pokemon.map((pokemon) => (
                      <motion.div
                        key={pokemon.id}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className={cn(
                          'relative rounded-xl p-4 text-center',
                          'backdrop-blur-xl border',
                          theme === 'dark'
                            ? 'bg-gray-800/50 border-gray-700'
                            : 'bg-gray-100 border-gray-200'
                        )}
                      >
                        <button
                          onClick={() => removePokemonFromTeam(pokemon.id)}
                          className="absolute -top-2 -right-2 p-1 rounded-full bg-red-500 text-white hover:bg-red-600"
                        >
                          <X className="w-3 h-3" />
                        </button>
                        <img
                          src={pokemon.sprite}
                          alt={pokemon.name}
                          className="w-16 h-16 mx-auto"
                        />
                        <p className="text-sm font-medium capitalize mt-2">
                          {formatPokemonName(pokemon.name)}
                        </p>
                        <div className="flex justify-center gap-1 mt-1">
                          {pokemon.types.map((type) => (
                            <span
                              key={type}
                              className="w-3 h-3 rounded-full"
                              style={{ backgroundColor: type === 'fire' ? '#f87171' : type === 'water' ? '#60a5fa' : '#9ca3af' }}
                            />
                          ))}
                        </div>
                      </motion.div>
                    ))}
                    
                    {/* Add Pokemon Button */}
                    {currentTeam.pokemon.length < 6 && (
                      <button
                        onClick={() => setShowPokemonPicker(true)}
                        className={cn(
                          'rounded-xl p-4 flex flex-col items-center justify-center',
                          'border-2 border-dashed transition-all',
                          theme === 'dark'
                            ? 'border-gray-700 hover:border-red-500 text-gray-500 hover:text-red-500'
                            : 'border-gray-300 hover:border-red-500 text-gray-400 hover:text-red-500'
                        )}
                      >
                        <Plus className="w-8 h-8" />
                        <span className="text-sm mt-1">Add</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Team Analysis */}
                {currentTeam.pokemon.length > 0 && (
                  <div className={cn(
                    'rounded-2xl p-6',
                    'backdrop-blur-xl border',
                    theme === 'dark'
                      ? 'bg-gray-900/60 border-gray-800'
                      : 'bg-white/80 border-gray-200'
                  )}>
                    <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                      <Shield className="w-5 h-5 text-blue-500" />
                      Team Analysis
                    </h2>

                    <div className="grid md:grid-cols-2 gap-6">
                      {/* Weaknesses */}
                      <div>
                        <h3 className={cn(
                          'text-sm font-semibold uppercase tracking-wider mb-3 flex items-center gap-2',
                          'text-red-400'
                        )}>
                          <AlertTriangle className="w-4 h-4" />
                          Common Weaknesses
                        </h3>
                        {topWeaknesses.length > 0 ? (
                          <div className="flex flex-wrap gap-2">
                            {topWeaknesses.map(([type, count]) => (
                              <div key={type} className="relative">
                                <TypeBadge type={type} size="sm" />
                                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-[10px] flex items-center justify-center text-white">
                                  {count}
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className={theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}>
                            No weaknesses calculated yet
                          </p>
                        )}
                      </div>

                      {/* Resistances */}
                      <div>
                        <h3 className={cn(
                          'text-sm font-semibold uppercase tracking-wider mb-3 flex items-center gap-2',
                          'text-green-400'
                        )}>
                          <Shield className="w-4 h-4" />
                          Coverage
                        </h3>
                        {topResistances.length > 0 ? (
                          <div className="flex flex-wrap gap-2">
                            {topResistances.map(([type, count]) => (
                              <div key={type} className="relative">
                                <TypeBadge type={type} size="sm" />
                                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-green-500 text-[10px] flex items-center justify-center text-white">
                                  {count}
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className={theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}>
                            No resistances calculated yet
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className={cn(
                'rounded-2xl p-12 text-center',
                'backdrop-blur-xl border',
                theme === 'dark'
                  ? 'bg-gray-900/60 border-gray-800'
                  : 'bg-white/80 border-gray-200'
              )}>
                <Package className="w-16 h-16 mx-auto mb-4 opacity-30" />
                <h3 className="text-xl font-semibold mb-2">No Team Selected</h3>
                <p className={theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}>
                  Create or select a team to start building
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Create Team Modal */}
        <AnimatePresence>
          {showCreateModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCreateModal(false)}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
            >
              <motion.div
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.9 }}
                onClick={(e) => e.stopPropagation()}
                className={cn(
                  'w-full max-w-md p-6 rounded-2xl',
                  'backdrop-blur-xl border',
                  theme === 'dark'
                    ? 'bg-gray-900 border-gray-800'
                    : 'bg-white border-gray-200'
                )}
              >
                <h2 className="text-xl font-bold mb-4">Create New Team</h2>
                <input
                  type="text"
                  value={newTeamName}
                  onChange={(e) => setNewTeamName(e.target.value)}
                  placeholder="Team name..."
                  className={cn(
                    'w-full px-4 py-3 rounded-xl mb-4',
                    'outline-none transition-all',
                    theme === 'dark'
                      ? 'bg-gray-800 border border-gray-700 focus:border-purple-500'
                      : 'bg-gray-100 border border-gray-200 focus:border-purple-500'
                  )}
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => setShowCreateModal(false)}
                    className={cn(
                      'flex-1 px-4 py-2 rounded-xl font-medium',
                      theme === 'dark'
                        ? 'bg-gray-800 hover:bg-gray-700'
                        : 'bg-gray-100 hover:bg-gray-200'
                    )}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleCreateTeam}
                    className="flex-1 px-4 py-2 rounded-xl font-medium bg-red-500 text-white hover:bg-red-600"
                  >
                    Create
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Pokemon Picker Modal */}
        <AnimatePresence>
          {showPokemonPicker && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowPokemonPicker(false)}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
            >
              <motion.div
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.9 }}
                onClick={(e) => e.stopPropagation()}
                className={cn(
                  'w-full max-w-lg p-6 rounded-2xl max-h-[80vh] overflow-y-auto',
                  'backdrop-blur-xl border',
                  theme === 'dark'
                    ? 'bg-gray-900 border-gray-800'
                    : 'bg-white border-gray-200'
                )}
              >
                <h2 className="text-xl font-bold mb-4">Add Pokémon</h2>
                <div className="flex gap-2 mb-4">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                    placeholder="Enter Pokémon name or number..."
                    className={cn(
                      'flex-1 px-4 py-3 rounded-xl',
                      'outline-none transition-all',
                      theme === 'dark'
                        ? 'bg-gray-800 border border-gray-700 focus:border-purple-500'
                        : 'bg-gray-100 border border-gray-200 focus:border-purple-500'
                    )}
                  />
                  <button
                    onClick={handleSearch}
                    className="px-4 py-2 rounded-xl bg-red-500 text-white hover:bg-red-600"
                  >
                    Search
                  </button>
                </div>

                {loading ? (
                  <Loading size="sm" text="Searching..." />
                ) : searchResults.length > 0 ? (
                  <div className="space-y-2">
                    {searchResults.map((pokemon) => (
                      <div
                        key={pokemon.id}
                        onClick={() => handleAddPokemon(pokemon)}
                        className={cn(
                          'flex items-center gap-4 p-4 rounded-xl cursor-pointer transition-all',
                          theme === 'dark'
                            ? 'bg-gray-800 hover:bg-gray-700'
                            : 'bg-gray-100 hover:bg-gray-200'
                        )}
                      >
                        <img
                          src={getPokemonSprite(pokemon)}
                          alt={pokemon.name}
                          className="w-16 h-16"
                        />
                        <div>
                          <h3 className="font-semibold capitalize">
                            {formatPokemonName(pokemon.name)}
                          </h3>
                          <div className="flex gap-1 mt-1">
                            {pokemon.types.map((t) => (
                              <TypeBadge key={t.type.name} type={t.type.name} size="sm" />
                            ))}
                          </div>
                        </div>
                        <Plus className="w-6 h-6 ml-auto text-red-500" />
                      </div>
                    ))}
                  </div>
                ) : searchQuery && (
                  <p className={cn(
                    'text-center py-8',
                    theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                  )}>
                    No Pokémon found. Try a different search.
                  </p>
                )}

                <button
                  onClick={() => setShowPokemonPicker(false)}
                  className={cn(
                    'w-full mt-4 px-4 py-2 rounded-xl font-medium',
                    theme === 'dark'
                      ? 'bg-gray-800 hover:bg-gray-700'
                      : 'bg-gray-100 hover:bg-gray-200'
                  )}
                >
                  Cancel
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
