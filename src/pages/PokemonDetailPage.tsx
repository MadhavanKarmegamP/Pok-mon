import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, ArrowRight, Heart, Share2, ChevronRight,
  Ruler, Weight, Star, Sparkles, Sword, Shield, Zap, Eye
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { cn } from '../utils/cn';
import { 
  getPokemon, 
  getPokemonSpecies, 
  getEvolutionChain,
  formatPokemonName,
  formatPokemonId,
  getPokemonSprite,
  calculateStatTotal
} from '../api/pokeapi';
import { StatBar, StatRadar, StatSummary } from '../components/StatBar';
import { TypeBadge } from '../components/TypeBadge';
import { Loading } from '../components/Loading';
import { 
  Pokemon, 
  PokemonSpecies, 
  EvolutionChain,
  TYPE_CHART,
  PokemonTypeName 
} from '../types/pokemon';

type TabType = 'about' | 'stats' | 'evolution' | 'moves';

export function PokemonDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { theme, isFavorite, addFavorite, removeFavorite } = useStore();
  const [pokemon, setPokemon] = useState<Pokemon | null>(null);
  const [species, setSpecies] = useState<PokemonSpecies | null>(null);
  const [evolution, setEvolution] = useState<EvolutionChain | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>('about');
  const [showShiny, setShowShiny] = useState(false);

  const pokemonId = Number(id);
  const favorite = isFavorite(pokemonId);

  useEffect(() => {
    async function loadPokemon() {
      if (!id) return;
      setLoading(true);
      try {
        const [pokeData, speciesData] = await Promise.all([
          getPokemon(id),
          getPokemonSpecies(id),
        ]);
        setPokemon(pokeData);
        setSpecies(speciesData);

        // Load evolution chain
        if (speciesData.evolution_chain?.url) {
          const evoId = speciesData.evolution_chain.url.split('/').filter(Boolean).pop();
          if (evoId) {
            const evoData = await getEvolutionChain(Number(evoId));
            setEvolution(evoData);
          }
        }
      } catch (error) {
        console.error('Error loading Pokemon:', error);
      } finally {
        setLoading(false);
      }
    }
    loadPokemon();
  }, [id]);

  if (loading) {
    return <Loading size="lg" text="Loading Pokémon..." />;
  }

  if (!pokemon || !species) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-2xl mb-4">Pokémon not found</p>
          <Link to="/pokedex" className="text-purple-500 hover:text-purple-400">
            Back to Pokédex
          </Link>
        </div>
      </div>
    );
  }

  const sprite = showShiny 
    ? pokemon.sprites.other['official-artwork'].front_shiny || pokemon.sprites.front_shiny
    : getPokemonSprite(pokemon);

  const types = pokemon.types.map(t => t.type.name as PokemonTypeName);
  const primaryType = types[0];
  const statTotal = calculateStatTotal(pokemon.stats);

  // Calculate type effectiveness
  const weaknesses: Record<string, number> = {};
  types.forEach(type => {
    const chart = TYPE_CHART[type];
    Object.entries(chart).forEach(([defType, multiplier]) => {
      if (multiplier > 1) {
        weaknesses[defType] = (weaknesses[defType] || 1) * multiplier;
      }
    });
  });

  const resistances: Record<string, number> = {};
  types.forEach(type => {
    const chart = TYPE_CHART[type];
    Object.entries(chart).forEach(([defType, multiplier]) => {
      if (multiplier < 1 && multiplier > 0) {
        resistances[defType] = (resistances[defType] || 1) * multiplier;
      }
    });
  });

  const immunities = types.reduce<string[]>((acc, type) => {
    const chart = TYPE_CHART[type];
    Object.entries(chart).forEach(([defType, multiplier]) => {
      if (multiplier === 0 && !acc.includes(defType)) {
        acc.push(defType);
      }
    });
    return acc;
  }, []);

  // Get flavor text
  const flavorEntry = species.flavor_text_entries.find(
    e => e.language.name === 'en'
  );
  const flavorText = flavorEntry?.flavor_text.replace(/\f/g, ' ') || 'No description available.';

  // Get genus
  const genusEntry = species.genera.find(g => g.language.name === 'en');
  const genus = genusEntry?.genus || 'Pokémon';

  // Gender ratio
  const genderRate = species.gender_rate;
  const genderRatio = genderRate === -1 
    ? 'Genderless' 
    : `${(genderRate / 8) * 100}% ♀ / ${100 - (genderRate / 8) * 100}% ♂`;

  const tabs: { id: TabType; label: string; icon: React.ReactNode }[] = [
    { id: 'about', label: 'About', icon: <Eye className="w-4 h-4" /> },
    { id: 'stats', label: 'Stats', icon: <Zap className="w-4 h-4" /> },
    { id: 'evolution', label: 'Evolution', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'moves', label: 'Moves', icon: <Sword className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section with Type-based gradient */}
      <div className={cn(
        'relative h-80 overflow-hidden',
        `bg-gradient-to-br from-${primaryType}-500/30 to-transparent`
      )}>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-gray-950" />
        
        {/* Navigation */}
        <div className="absolute top-4 left-4 right-4 flex justify-between z-20">
          <button
            onClick={() => navigate(-1)}
            className={cn(
              'p-3 rounded-xl backdrop-blur-xl border transition-all',
              theme === 'dark'
                ? 'bg-gray-900/60 border-gray-800 hover:bg-gray-800'
                : 'bg-white/60 border-gray-200 hover:bg-white'
            )}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex gap-2">
            <button
              onClick={() => favorite ? removeFavorite(pokemonId) : addFavorite(pokemonId)}
              className={cn(
                'p-3 rounded-xl backdrop-blur-xl border transition-all',
                favorite
                  ? 'bg-red-500/20 border-red-500/50 text-red-400'
                  : theme === 'dark'
                    ? 'bg-gray-900/60 border-gray-800 hover:bg-gray-800'
                    : 'bg-white/60 border-gray-200 hover:bg-white'
              )}
            >
              <Heart className={cn('w-5 h-5', favorite && 'fill-current')} />
            </button>
            <button
              className={cn(
                'p-3 rounded-xl backdrop-blur-xl border transition-all',
                theme === 'dark'
                  ? 'bg-gray-900/60 border-gray-800 hover:bg-gray-800'
                  : 'bg-white/60 border-gray-200 hover:bg-white'
              )}
            >
              <Share2 className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Pokemon Navigation Arrows */}
        {pokemonId > 1 && (
          <Link
            to={`/pokemon/${pokemonId - 1}`}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-20"
          >
            <motion.div
              whileHover={{ x: -5 }}
              className={cn(
                'p-3 rounded-full backdrop-blur-xl border',
                theme === 'dark'
                  ? 'bg-gray-900/60 border-gray-800'
                  : 'bg-white/60 border-gray-200'
              )}
            >
              <ArrowLeft className="w-6 h-6" />
            </motion.div>
          </Link>
        )}
        {pokemonId < 1025 && (
          <Link
            to={`/pokemon/${pokemonId + 1}`}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-20"
          >
            <motion.div
              whileHover={{ x: 5 }}
              className={cn(
                'p-3 rounded-full backdrop-blur-xl border',
                theme === 'dark'
                  ? 'bg-gray-900/60 border-gray-800'
                  : 'bg-white/60 border-gray-200'
              )}
            >
              <ArrowRight className="w-6 h-6" />
            </motion.div>
          </Link>
        )}
      </div>

      {/* Main Content */}
      <div className="relative -mt-40 z-10 px-4 pb-8">
        <div className="max-w-4xl mx-auto">
          {/* Pokemon Image and Basic Info */}
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200 }}
              className="relative inline-block"
            >
              <img
                src={sprite}
                alt={pokemon.name}
                className="w-64 h-64 object-contain drop-shadow-2xl mx-auto"
              />
              <button
                onClick={() => setShowShiny(!showShiny)}
                className={cn(
                  'absolute bottom-2 right-2 p-2 rounded-full transition-all',
                  showShiny
                    ? 'bg-yellow-500 text-white'
                    : theme === 'dark'
                      ? 'bg-gray-800 text-gray-400 hover:text-yellow-400'
                      : 'bg-gray-200 text-gray-600 hover:text-yellow-500'
                )}
              >
                <Star className={cn('w-5 h-5', showShiny && 'fill-current')} />
              </button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <p className={cn(
                'text-sm font-mono mb-2',
                theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
              )}>
                {formatPokemonId(pokemon.id)}
              </p>
              <h1 className="text-4xl font-bold mb-2">
                {formatPokemonName(pokemon.name)}
              </h1>
              <p className={cn(
                'text-lg mb-4',
                theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
              )}>
                {genus}
              </p>

              <div className="flex justify-center gap-3 mb-6">
                {types.map((type) => (
                  <TypeBadge key={type} type={type} size="lg" />
                ))}
              </div>

              {/* Quick Stats */}
              <div className={cn(
                'flex justify-center gap-8',
                theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
              )}>
                <div className="flex items-center gap-2">
                  <Ruler className="w-5 h-5" />
                  <span>{(pokemon.height / 10).toFixed(1)} m</span>
                </div>
                <div className="flex items-center gap-2">
                  <Weight className="w-5 h-5" />
                  <span>{(pokemon.weight / 10).toFixed(1)} kg</span>
                </div>
                <div className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-yellow-500" />
                  <span className="font-semibold">{statTotal}</span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Tabs */}
          <div className={cn(
            'flex justify-center gap-2 mb-8 overflow-x-auto pb-2',
            'backdrop-blur-xl rounded-2xl p-2',
            theme === 'dark' ? 'bg-gray-900/60' : 'bg-white/80'
          )}>
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all whitespace-nowrap',
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-red-500 to-yellow-500 text-white'
                    : theme === 'dark'
                      ? 'hover:bg-gray-800 text-gray-400'
                      : 'hover:bg-gray-100 text-gray-600'
                )}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'about' && (
                <div className="space-y-6">
                  {/* Description */}
                  <div className={cn(
                    'rounded-2xl p-6',
                    'backdrop-blur-xl border',
                    theme === 'dark'
                      ? 'bg-gray-900/60 border-gray-800'
                      : 'bg-white/80 border-gray-200'
                  )}>
                    <h2 className="text-xl font-bold mb-4">Pokédex Entry</h2>
                    <p className={cn(
                      'leading-relaxed',
                      theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                    )}>
                      {flavorText}
                    </p>
                  </div>

                  {/* Info Grid */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className={cn(
                      'rounded-2xl p-6',
                      'backdrop-blur-xl border',
                      theme === 'dark'
                        ? 'bg-gray-900/60 border-gray-800'
                        : 'bg-white/80 border-gray-200'
                    )}>
                      <h3 className="text-lg font-bold mb-4">Physical</h3>
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>Height</span>
                          <span className="font-medium">{(pokemon.height / 10).toFixed(1)} m</span>
                        </div>
                        <div className="flex justify-between">
                          <span className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>Weight</span>
                          <span className="font-medium">{(pokemon.weight / 10).toFixed(1)} kg</span>
                        </div>
                        <div className="flex justify-between">
                          <span className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>Gender</span>
                          <span className="font-medium">{genderRatio}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>Catch Rate</span>
                          <span className="font-medium">{species.capture_rate}</span>
                        </div>
                      </div>
                    </div>

                    <div className={cn(
                      'rounded-2xl p-6',
                      'backdrop-blur-xl border',
                      theme === 'dark'
                        ? 'bg-gray-900/60 border-gray-800'
                        : 'bg-white/80 border-gray-200'
                    )}>
                      <h3 className="text-lg font-bold mb-4">Breeding</h3>
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>Egg Groups</span>
                          <span className="font-medium capitalize">
                            {species.egg_groups.map(g => g.name).join(', ')}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>Hatch Cycles</span>
                          <span className="font-medium">{species.hatch_counter}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>Growth Rate</span>
                          <span className="font-medium capitalize">
                            {species.growth_rate.name.replace('-', ' ')}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>Base Exp</span>
                          <span className="font-medium">{pokemon.base_experience}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Abilities */}
                  <div className={cn(
                    'rounded-2xl p-6',
                    'backdrop-blur-xl border',
                    theme === 'dark'
                      ? 'bg-gray-900/60 border-gray-800'
                      : 'bg-white/80 border-gray-200'
                  )}>
                    <h3 className="text-lg font-bold mb-4">Abilities</h3>
                    <div className="space-y-2">
                      {pokemon.abilities.map((ability) => (
                        <div
                          key={ability.ability.name}
                          className={cn(
                            'flex items-center justify-between p-3 rounded-xl',
                            theme === 'dark' ? 'bg-gray-800/50' : 'bg-gray-100'
                          )}
                        >
                          <span className="font-medium capitalize">
                            {ability.ability.name.replace('-', ' ')}
                          </span>
                          {ability.is_hidden && (
                            <span className="px-2 py-1 text-xs rounded-full bg-purple-500/20 text-purple-400">
                              Hidden
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Type Effectiveness */}
                  <div className={cn(
                    'rounded-2xl p-6',
                    'backdrop-blur-xl border',
                    theme === 'dark'
                      ? 'bg-gray-900/60 border-gray-800'
                      : 'bg-white/80 border-gray-200'
                  )}>
                    <h3 className="text-lg font-bold mb-4">Type Effectiveness</h3>
                    
                    {Object.keys(weaknesses).length > 0 && (
                      <div className="mb-4">
                        <h4 className="text-sm font-semibold text-red-400 mb-2">
                          <Shield className="w-4 h-4 inline mr-1" />
                          Weak to ({Object.keys(weaknesses).length}x)
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {Object.entries(weaknesses).map(([type, multiplier]) => (
                            <div key={type} className="relative">
                              <TypeBadge type={type} size="sm" />
                              {multiplier > 2 && (
                                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-[10px] flex items-center justify-center">
                                  {multiplier}x
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {Object.keys(resistances).length > 0 && (
                      <div className="mb-4">
                        <h4 className="text-sm font-semibold text-green-400 mb-2">
                          <Shield className="w-4 h-4 inline mr-1" />
                          Resistant to
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {Object.entries(resistances).map(([type]) => (
                            <TypeBadge key={type} type={type} size="sm" />
                          ))}
                        </div>
                      </div>
                    )}

                    {immunities.length > 0 && (
                      <div>
                        <h4 className="text-sm font-semibold text-gray-400 mb-2">
                          Immune to
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {immunities.map((type) => (
                            <TypeBadge key={type} type={type} size="sm" />
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'stats' && (
                <div className="space-y-6">
                  <div className={cn(
                    'rounded-2xl p-6',
                    'backdrop-blur-xl border',
                    theme === 'dark'
                      ? 'bg-gray-900/60 border-gray-800'
                      : 'bg-white/80 border-gray-200'
                  )}>
                    <h2 className="text-xl font-bold mb-6">Base Stats</h2>
                    <div className="space-y-4">
                      {pokemon.stats.map((stat, index) => (
                        <StatBar
                          key={stat.stat.name}
                          stat={stat.stat.name}
                          value={stat.base_stat}
                          delay={index * 0.1}
                        />
                      ))}
                    </div>
                    <div className="mt-6 pt-6 border-t border-gray-700">
                      <StatSummary stats={pokemon.stats} />
                    </div>
                  </div>

                  <div className={cn(
                    'rounded-2xl p-6',
                    'backdrop-blur-xl border',
                    theme === 'dark'
                      ? 'bg-gray-900/60 border-gray-800'
                      : 'bg-white/80 border-gray-200'
                  )}>
                    <h2 className="text-xl font-bold mb-6">Stat Radar</h2>
                    <StatRadar stats={pokemon.stats} />
                  </div>
                </div>
              )}

              {activeTab === 'evolution' && (
                <div className={cn(
                  'rounded-2xl p-6',
                  'backdrop-blur-xl border',
                  theme === 'dark'
                    ? 'bg-gray-900/60 border-gray-800'
                    : 'bg-white/80 border-gray-200'
                )}>
                  <h2 className="text-xl font-bold mb-6">Evolution Chain</h2>
                  {evolution ? (
                    <EvolutionDisplay chain={evolution.chain} />
                  ) : (
                    <p className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}>
                      This Pokémon does not evolve.
                    </p>
                  )}
                </div>
              )}

              {activeTab === 'moves' && (
                <div className={cn(
                  'rounded-2xl p-6',
                  'backdrop-blur-xl border',
                  theme === 'dark'
                    ? 'bg-gray-900/60 border-gray-800'
                    : 'bg-white/80 border-gray-200'
                )}>
                  <h2 className="text-xl font-bold mb-6">Moves</h2>
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {pokemon.moves.slice(0, 20).map((move) => (
                      <div
                        key={move.move.name}
                        className={cn(
                          'flex items-center justify-between p-3 rounded-xl',
                          theme === 'dark' ? 'bg-gray-800/50 hover:bg-gray-800' : 'bg-gray-100 hover:bg-gray-200'
                        )}
                      >
                        <span className="font-medium capitalize">
                          {move.move.name.replace('-', ' ')}
                        </span>
                        <span className={cn(
                          'text-sm',
                          theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                        )}>
                          {move.version_group_details[0]?.move_learn_method.name.replace('-', ' ')}
                        </span>
                      </div>
                    ))}
                  </div>
                  {pokemon.moves.length > 20 && (
                    <p className={cn(
                      'text-center mt-4 text-sm',
                      theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                    )}>
                      Showing 20 of {pokemon.moves.length} moves
                    </p>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

// Evolution Chain Component
function EvolutionDisplay({ chain }: { chain: EvolutionChain['chain'] }) {
  const [pokemon, setPokemon] = useState<Record<string, Pokemon>>({});

  useEffect(() => {
    async function loadPokemon() {
      const speciesName = chain.species.name;
      const data = await getPokemon(speciesName);
      setPokemon(prev => ({ ...prev, [speciesName]: data }));

      // Load evolutions
      for (const evo of chain.evolves_to) {
        const evoData = await getPokemon(evo.species.name);
        setPokemon(prev => ({ ...prev, [evo.species.name]: evoData }));

        for (const subEvo of evo.evolves_to) {
          const subEvoData = await getPokemon(subEvo.species.name);
          setPokemon(prev => ({ ...prev, [subEvo.species.name]: subEvoData }));
        }
      }
    }
    loadPokemon();
  }, [chain]);

  const renderEvolution = (node: EvolutionChain['chain'], depth = 0) => {
    const pokemonData = pokemon[node.species.name];
    const sprite = pokemonData 
      ? pokemonData.sprites.other['official-artwork'].front_default || pokemonData.sprites.front_default
      : null;

    return (
      <div key={node.species.name} className="flex items-center">
        {depth > 0 && (
          <div className="flex flex-col items-center px-4">
            <ChevronRight className="w-6 h-6 text-gray-500" />
            {node.evolution_details[0]?.min_level && (
              <span className="text-xs text-gray-500 mt-1">
                Lv. {node.evolution_details[0].min_level}
              </span>
            )}
            {node.evolution_details[0]?.item && (
              <span className="text-xs text-gray-500 mt-1 capitalize">
                {node.evolution_details[0].item.name.replace('-', ' ')}
              </span>
            )}
            {node.evolution_details[0]?.trigger.name === 'trade' && (
              <span className="text-xs text-gray-500 mt-1">Trade</span>
            )}
          </div>
        )}
        <Link
          to={`/pokemon/${pokemonData?.id || node.species.name}`}
          className="flex flex-col items-center p-4 rounded-xl hover:bg-gray-800/50 transition-colors"
        >
          {sprite ? (
            <motion.img
              src={sprite}
              alt={node.species.name}
              className="w-24 h-24 object-contain"
              whileHover={{ scale: 1.1 }}
            />
          ) : (
            <div className="w-24 h-24 bg-gray-800 rounded-full animate-pulse" />
          )}
          <span className="font-medium capitalize mt-2">
            {node.species.name.replace('-', ' ')}
          </span>
        </Link>
        {node.evolves_to.length > 0 && (
          <div className="flex">
            {node.evolves_to.map(evo => renderEvolution(evo as EvolutionChain['chain'], depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-wrap justify-center">
      {renderEvolution(chain)}
    </div>
  );
}
