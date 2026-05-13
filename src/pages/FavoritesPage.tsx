import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { useStore } from '../store/useStore';
import { cn } from '../utils/cn';
import { getPokemon } from '../api/pokeapi';
import { PokemonCard } from '../components/PokemonCard';
import { Loading } from '../components/Loading';
import { Pokemon } from '../types/pokemon';

export function FavoritesPage() {
  const { theme, favorites } = useStore();
  const [pokemon, setPokemon] = useState<Pokemon[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadFavorites() {
      if (favorites.length === 0) {
        setPokemon([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const promises = favorites.map(id => getPokemon(id));
        const results = await Promise.all(promises);
        setPokemon(results);
      } catch (error) {
        console.error('Error loading favorites:', error);
      } finally {
        setLoading(false);
      }
    }
    loadFavorites();
  }, [favorites]);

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
            <Heart className="w-10 h-10 inline text-red-500 mr-2" />
            Favorites
          </motion.h1>
          <p className={cn(
            'text-lg',
            theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
          )}>
            Your collection of favorite Pokémon ({favorites.length})
          </p>
        </div>

        {/* Content */}
        {loading ? (
          <Loading text="Loading favorites..." />
        ) : pokemon.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {pokemon.map((p, index) => (
              <PokemonCard key={p.id} pokemon={p} index={index} />
            ))}
          </div>
        ) : (
          <div className={cn(
            'rounded-2xl p-12 text-center',
            'backdrop-blur-xl border',
            theme === 'dark'
              ? 'bg-gray-900/60 border-gray-800'
              : 'bg-white/80 border-gray-200'
          )}>
            <Heart className="w-16 h-16 mx-auto mb-4 opacity-30" />
            <h3 className="text-xl font-semibold mb-2">No Favorites Yet</h3>
            <p className={theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}>
              Start adding Pokémon to your favorites by clicking the heart icon on any Pokémon card.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
