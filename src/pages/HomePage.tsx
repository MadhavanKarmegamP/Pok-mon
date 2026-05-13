import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles, Zap, ArrowRight, Shuffle, Star, Trophy, Globe } from 'lucide-react';
import { useStore } from '../store/useStore';
import { cn } from '../utils/cn';
import { getPokemon, getRandomPokemonId } from '../api/pokeapi';
import { PokemonCard } from '../components/PokemonCard';
import { Loading } from '../components/Loading';
import { Pokemon } from '../types/pokemon';

const FEATURED_POKEMON_IDS = [
  25, // Pikachu
  6,  // Charizard
  150, // Mewtwo
  384, // Rayquaza
  448, // Lucario
  700, // Sylveon
  887, // Dragapult
  984, // Great Tusk (Paradox)
];

const REGIONS = [
  { name: 'Kanto', gen: 1, color: 'from-red-500 to-orange-500', emoji: '🏙️' },
  { name: 'Johto', gen: 2, color: 'from-yellow-500 to-amber-500', emoji: '⛩️' },
  { name: 'Hoenn', gen: 3, color: 'from-blue-500 to-cyan-500', emoji: '🌊' },
  { name: 'Sinnoh', gen: 4, color: 'from-indigo-500 to-purple-500', emoji: '❄️' },
  { name: 'Unova', gen: 5, color: 'from-gray-700 to-gray-500', emoji: '🌃' },
  { name: 'Kalos', gen: 6, color: 'from-pink-500 to-rose-500', emoji: '🗼' },
  { name: 'Alola', gen: 7, color: 'from-green-500 to-teal-500', emoji: '🌴' },
  { name: 'Galar', gen: 8, color: 'from-purple-600 to-violet-500', emoji: '⚽' },
  { name: 'Paldea', gen: 9, color: 'from-red-600 to-purple-600', emoji: '🎓' },
];

export function HomePage() {
  const { theme } = useStore();
  const navigate = useNavigate();
  const [featuredPokemon, setFeaturedPokemon] = useState<Pokemon[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadFeaturedPokemon() {
      setLoading(true);
      try {
        const pokemon = await Promise.all(
          FEATURED_POKEMON_IDS.map(id => getPokemon(id))
        );
        setFeaturedPokemon(pokemon);
      } catch (error) {
        console.error('Error loading featured Pokemon:', error);
      } finally {
        setLoading(false);
      }
    }
    loadFeaturedPokemon();
  }, []);

  const handleRandomPokemon = () => {
    const randomId = getRandomPokemonId();
    navigate(`/pokemon/${randomId}`);
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Animated background */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-br from-red-100/50 via-white to-red-50/50" />
          {/* Floating Poké Balls */}
          {[...Array(15)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute text-5xl opacity-15"
              initial={{ 
                x: Math.random() * 100 + '%',
                y: Math.random() * 100 + '%',
              }}
              animate={{ 
                y: ['0%', '100%', '0%'],
                rotate: [0, 360],
              }}
              transition={{ 
                duration: 15 + i * 3, 
                repeat: Infinity, 
                ease: 'linear' 
              }}
            >
              {['⚡', '🔥', '💧', '🌿', '❄️', '🌙', '⭐', '💫', '🌟', '✨'][i]}
            </motion.div>
          ))}
        </div>

        <div className="relative z-10 text-center px-4 max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <motion.div
              className="relative w-32 h-32 mx-auto mb-6"
              animate={{ 
                y: [0, -15, 0],
                rotate: [0, 10, -10, 0]
              }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              {/* Large Poké Ball with Pokémon Symbol */}
              <div className="w-32 h-32 rounded-full bg-gradient-to-b from-red-600 via-red-500 to-white border-8 border-gray-900 relative overflow-hidden shadow-2xl">
                <div className="absolute top-1/2 left-0 right-0 h-3 bg-gray-900 -translate-y-1/2 z-10" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 bg-white rounded-full border-8 border-gray-900 z-20 flex items-center justify-center">
                  <span className="text-2xl font-bold text-yellow-500 drop-shadow-lg">⚡</span>
                </div>
              </div>
            </motion.div>
            
            <h1 className="text-5xl md:text-7xl font-bold mb-6">
              <span className="bg-gradient-to-r from-red-600 via-yellow-500 to-red-600 bg-clip-text text-transparent">
                Pokémon
              </span>
              <br />
              <span className="bg-gradient-to-r from-yellow-500 via-red-500 to-yellow-500 bg-clip-text text-transparent">
                World
              </span>
            </h1>
            
            <p className={cn(
              'text-xl md:text-2xl mb-8 max-w-2xl mx-auto',
              theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
            )}>
              Your ultimate Pokémon encyclopedia. Explore all 1000+ Pokémon, 
              build teams, analyze stats, and become a Pokémon Master.
            </p>

            <div className="flex flex-wrap justify-center gap-4">
              <Link
                to="/pokedex"
                className={cn(
                  'inline-flex items-center gap-2 px-8 py-4 rounded-2xl font-semibold text-lg',
                  'bg-gradient-to-r from-red-600 via-yellow-500 to-red-600 text-white',
                  'hover:from-red-700 hover:via-yellow-600 hover:to-red-700 transition-all',
                  'shadow-lg shadow-yellow-500/30'
                )}
              >
                <Sparkles className="w-5 h-5" />
                Explore Pokédex
              </Link>
              
              <button
                onClick={handleRandomPokemon}
                className={cn(
                  'inline-flex items-center gap-2 px-8 py-4 rounded-2xl font-semibold text-lg',
                  'backdrop-blur-xl border-2 transition-all',
                  theme === 'dark'
                    ? 'bg-yellow-500/10 border-yellow-500/50 hover:bg-yellow-500/20 text-yellow-400'
                    : 'bg-yellow-50/80 border-yellow-500/50 hover:bg-yellow-100 hover:border-yellow-600 text-yellow-700'
                )}
              >
                <Shuffle className="w-5 h-5" />
                Random Pokémon
              </button>
            </div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-10 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          <div className={cn(
            'w-6 h-10 rounded-full border-2 flex items-start justify-center p-2',
            theme === 'dark' ? 'border-gray-600' : 'border-gray-400'
          )}>
            <motion.div
              className={cn(
                'w-1.5 h-3 rounded-full',
                theme === 'dark' ? 'bg-gray-500' : 'bg-gray-400'
              )}
              animate={{ y: [0, 12, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
          </div>
        </motion.div>
      </section>

      {/* Featured Pokémon Section */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                <Star className="w-8 h-8 inline text-yellow-500 mr-2" />
                Featured Pokémon
              </h2>
              <p className={cn(
                'text-lg',
                theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
              )}>
                Discover fan favorites and powerful legendary Pokémon
              </p>
            </motion.div>
          </div>

          {loading ? (
            <Loading text="Loading featured Pokémon..." />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 md:gap-6">
              {featuredPokemon.map((pokemon, index) => (
                <PokemonCard key={pokemon.id} pokemon={pokemon} index={index} />
              ))}
            </div>
          )}

          <div className="text-center mt-10">
<Link
                  to="/pokedex"
                  className={cn(
                    'inline-flex items-center gap-2 px-6 py-3 rounded-xl font-medium',
                    'bg-gradient-to-r from-red-500/10 via-yellow-500/10 to-red-500/20',
                    'hover:from-red-500/20 hover:via-yellow-500/20 hover:to-red-500/30 transition-all',
                    theme === 'dark' 
                      ? 'text-yellow-400 border border-yellow-500/30' 
                      : 'text-yellow-600 border border-yellow-400'
                  )}
                >
                  View All Pokémon
                  <ArrowRight className="w-4 h-4" />
                </Link>
          </div>
        </div>
      </section>

      {/* Regions Section */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                <Globe className="w-8 h-8 inline text-blue-500 mr-2" />
                Explore Regions
              </h2>
              <p className={cn(
                'text-lg',
                theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
              )}>
                Journey through all nine Pokémon regions
              </p>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {REGIONS.map((region, index) => (
              <motion.div
                key={region.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Link
                  to={`/pokedex?generation=${region.gen}`}
                  className={cn(
                    'block relative group overflow-hidden rounded-2xl p-6',
                    'backdrop-blur-xl border transition-all duration-300',
                    theme === 'dark'
                      ? 'bg-gray-900/60 border-gray-800 hover:border-gray-700'
                      : 'bg-white/80 border-gray-200 hover:border-gray-300'
                  )}
                >
                  <div className={cn(
                    'absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity',
                    `bg-gradient-to-br ${region.color}`
                  )} style={{ opacity: 0.1 }} />
                  
                  <div className="relative flex items-center gap-4">
                    <span className="text-4xl">{region.emoji}</span>
                    <div>
                      <h3 className="text-xl font-bold">{region.name}</h3>
                      <p className={cn(
                        'text-sm',
                        theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                      )}>
                        Generation {['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'][region.gen - 1]}
                      </p>
                    </div>
                    <ArrowRight className={cn(
                      'w-5 h-5 ml-auto opacity-0 group-hover:opacity-100 transition-all',
                      'group-hover:translate-x-1'
                    )} />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className={cn(
            'rounded-3xl p-8 md:p-12',
            'backdrop-blur-xl border',
            theme === 'dark'
              ? 'bg-gray-900/60 border-gray-800'
              : 'bg-white/80 border-gray-200'
          )}>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {[
                { label: 'Total Pokémon', value: '1025+', icon: '🎮' },
                { label: 'Regions', value: '9', icon: '🗺️' },
                { label: 'Moves', value: '900+', icon: '⚔️' },
                { label: 'Abilities', value: '300+', icon: '✨' },
              ].map((stat, index) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="text-center"
                >
                  <span className="text-4xl mb-2 block">{stat.icon}</span>
                  <div className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-red-600 via-yellow-500 to-red-600 bg-clip-text text-transparent">
                    {stat.value}
                  </div>
                  <div className={cn(
                    'text-sm mt-1',
                    theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                  )}>
                    {stat.label}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <Trophy className="w-16 h-16 mx-auto mb-6 text-yellow-500" />
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Ready to Build Your Team?
            </h2>
            <p className={cn(
              'text-lg mb-8',
              theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
            )}>
              Use our team builder to create the perfect Pokémon team. 
              Analyze weaknesses, check coverage, and strategize for battle.
            </p>
            <Link
              to="/team-builder"
              className={cn(
                'inline-flex items-center gap-2 px-8 py-4 rounded-2xl font-semibold text-lg',
                'bg-gradient-to-r from-red-600 via-yellow-500 to-red-600 text-white',
                'hover:from-red-700 hover:via-yellow-600 hover:to-red-700 transition-all',
                'shadow-lg shadow-yellow-500/30'
              )}
            >
              <Zap className="w-5 h-5" />
              Start Building
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className={cn(
        'py-8 px-4 border-t',
        theme === 'dark' ? 'border-gray-800' : 'border-gray-200'
      )}>
        <div className="max-w-7xl mx-auto text-center">
          <p className={cn(
            'text-sm',
            theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
          )}>
            Pokédex Universe • Data provided by{' '}
            <a 
              href="https://pokeapi.co" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-purple-500 hover:text-purple-400"
            >
              PokéAPI
            </a>
          </p>
          <p className={cn(
            'text-xs mt-2',
            theme === 'dark' ? 'text-gray-600' : 'text-gray-300'
          )}>
            Pokémon and Pokémon character names are trademarks of Nintendo.
          </p>
        </div>
      </footer>
    </div>
  );
}
