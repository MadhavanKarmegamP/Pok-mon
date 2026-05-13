import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Heart, Eye } from 'lucide-react';
import { Pokemon, TYPE_COLORS, PokemonTypeName } from '../types/pokemon';
import { formatPokemonId, formatPokemonName, getPokemonSprite, calculateStatTotal } from '../api/pokeapi';
import { useStore } from '../store/useStore';
import { cn } from '../utils/cn';

interface PokemonCardProps {
  pokemon: Pokemon;
  index?: number;
}

export function PokemonCard({ pokemon, index = 0 }: PokemonCardProps) {
  const { theme, isFavorite, addFavorite, removeFavorite } = useStore();
  const favorite = isFavorite(pokemon.id);
  const sprite = getPokemonSprite(pokemon);
  const statTotal = calculateStatTotal(pokemon.stats);

  const handleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (favorite) {
      removeFavorite(pokemon.id);
    } else {
      addFavorite(pokemon.id);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      whileHover={{ y: -5 }}
    >
      <Link
        to={`/pokemon/${pokemon.id}`}
        className={cn(
          'block relative group rounded-2xl overflow-hidden transition-all duration-300',
          'backdrop-blur-xl border',
          theme === 'dark'
            ? 'bg-gray-900/60 border-gray-800 hover:border-yellow-500/50'
            : 'bg-white/80 border-gray-200 hover:border-yellow-400/50'
        )}
      >
        {/* Background gradient based on primary type */}
        <div className={cn(
          'absolute inset-0 opacity-20 transition-opacity duration-300 group-hover:opacity-30',
          `bg-gradient-to-br ${TYPE_COLORS[pokemon.types[0].type.name as PokemonTypeName]} to-transparent`
        )} />

        {/* Favorite button */}
        <button
          onClick={handleFavorite}
          className={cn(
            'absolute top-3 right-3 z-10 p-2 rounded-full transition-all',
            'backdrop-blur-sm',
            favorite
              ? 'bg-red-500 text-white'
              : theme === 'dark'
                ? 'bg-gray-800/50 text-gray-400 hover:text-red-400'
                : 'bg-white/50 text-gray-500 hover:text-red-500'
          )}
        >
          <Heart className={cn('w-4 h-4', favorite && 'fill-current')} />
        </button>

        <div className="relative p-5">
          {/* Pokemon Number */}
          <p className={cn(
            'text-xs font-mono mb-2',
            theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
          )}>
            {formatPokemonId(pokemon.id)}
          </p>

          {/* Pokemon Image */}
          <div className="relative w-full aspect-square flex items-center justify-center mb-4">
            <motion.img
              src={sprite}
              alt={pokemon.name}
              className="w-32 h-32 object-contain drop-shadow-2xl"
              loading="lazy"
              whileHover={{ scale: 1.1, rotate: 5 }}
              transition={{ type: 'spring', stiffness: 300 }}
            />
            {/* Glow effect */}
            <div className={cn(
              'absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-2xl',
              TYPE_COLORS[pokemon.types[0].type.name as PokemonTypeName]
            )} />
          </div>

          {/* Pokemon Name */}
          <h3 className={cn(
            'font-bold text-lg text-center mb-2',
            theme === 'dark' ? 'text-white' : 'text-gray-900'
          )}>
            {formatPokemonName(pokemon.name)}
          </h3>

          {/* Types */}
          <div className="flex justify-center gap-2 mb-3">
            {pokemon.types.map(({ type }) => (
              <span
                key={type.name}
                className={cn(
                  'px-3 py-1 rounded-full text-xs font-medium text-white',
                  TYPE_COLORS[type.name as PokemonTypeName]
                )}
              >
                {type.name}
              </span>
            ))}
          </div>

          {/* Stats preview */}
          <div className={cn(
            'flex justify-between text-xs pt-3 border-t',
            theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
          )}>
            <div className="text-center">
              <p className={theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}>BST</p>
              <p className="font-semibold">{statTotal}</p>
            </div>
            <div className="text-center">
              <p className={theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}>Height</p>
              <p className="font-semibold">{(pokemon.height / 10).toFixed(1)}m</p>
            </div>
            <div className="text-center">
              <p className={theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}>Weight</p>
              <p className="font-semibold">{(pokemon.weight / 10).toFixed(1)}kg</p>
            </div>
          </div>
        </div>

        {/* Hover overlay */}
        <div className={cn(
          'absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity',
          'bg-black/50 backdrop-blur-sm'
        )}>
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/20 text-white">
            <Eye className="w-4 h-4" />
            <span className="text-sm font-medium">View Details</span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
