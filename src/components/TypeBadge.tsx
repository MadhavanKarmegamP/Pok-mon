import { motion } from 'framer-motion';
import { TYPE_COLORS, PokemonTypeName } from '../types/pokemon';
import { cn } from '../utils/cn';

interface TypeBadgeProps {
  type: string;
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
  selected?: boolean;
}

export function TypeBadge({ type, size = 'md', onClick, selected }: TypeBadgeProps) {
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm',
    lg: 'px-4 py-2 text-base',
  };

  return (
    <motion.button
      type="button"
      onClick={onClick}
      className={cn(
        'rounded-full font-medium text-white capitalize transition-all',
        sizeClasses[size],
        TYPE_COLORS[type as PokemonTypeName],
        onClick && 'cursor-pointer hover:scale-105',
        selected && 'ring-2 ring-white ring-offset-2 ring-offset-gray-900'
      )}
      whileHover={onClick ? { scale: 1.05 } : undefined}
      whileTap={onClick ? { scale: 0.95 } : undefined}
    >
      {type}
    </motion.button>
  );
}

interface TypeBadgeListProps {
  types: string[];
  size?: 'sm' | 'md' | 'lg';
  onClick?: (type: string) => void;
  selectedTypes?: string[];
}

export function TypeBadgeList({ types, size, onClick, selectedTypes }: TypeBadgeListProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {types.map((type) => (
        <TypeBadge
          key={type}
          type={type}
          size={size}
          onClick={onClick ? () => onClick(type) : undefined}
          selected={selectedTypes?.includes(type)}
        />
      ))}
    </div>
  );
}
