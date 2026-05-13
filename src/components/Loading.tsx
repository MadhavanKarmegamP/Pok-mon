import { motion } from 'framer-motion';
import { cn } from '../utils/cn';
import { useStore } from '../store/useStore';

interface LoadingProps {
  size?: 'sm' | 'md' | 'lg';
  text?: string;
}

export function Loading({ size = 'md', text = 'Loading...' }: LoadingProps) {
  const { theme } = useStore();
  
  const sizeClasses = {
    sm: 'w-6 h-6',
    md: 'w-12 h-12',
    lg: 'w-20 h-20',
  };

  return (
    <div className="flex flex-col items-center justify-center gap-4 p-8">
      <motion.div
        className={cn(
          'relative',
          sizeClasses[size]
        )}
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
      >
        {/* Poké Ball styled loader - top red, bottom white */}
        <div className={cn(
          'absolute inset-0 rounded-full overflow-hidden',
          'border-4 border-gray-900'
        )}>
          <div className="absolute top-0 left-0 right-0 h-1/2 bg-red-600" />
          <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-white" />
          <div className="absolute top-1/2 left-0 right-0 h-1 bg-gray-900 -translate-y-1/2" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1/3 h-1/3 bg-white rounded-full border-4 border-gray-900" />
        </div>
      </motion.div>
      <motion.p
        className={cn(
          'font-medium',
          theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
        )}
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 1.5, repeat: Infinity }}
      >
        {text}
      </motion.p>
    </div>
  );
}

export function PokemonLoadingCard() {
  const { theme } = useStore();
  
  return (
    <div className={cn(
      'rounded-2xl overflow-hidden',
      'backdrop-blur-xl border animate-pulse',
      theme === 'dark'
        ? 'bg-gray-900/60 border-gray-800'
        : 'bg-white/80 border-gray-200'
    )}>
      <div className="p-5">
        <div className={cn(
          'h-4 w-12 rounded mb-2',
          theme === 'dark' ? 'bg-gray-800' : 'bg-gray-200'
        )} />
        <div className={cn(
          'w-32 h-32 rounded-xl mx-auto mb-4',
          theme === 'dark' ? 'bg-gray-800' : 'bg-gray-200'
        )} />
        <div className={cn(
          'h-6 w-24 rounded mx-auto mb-2',
          theme === 'dark' ? 'bg-gray-800' : 'bg-gray-200'
        )} />
        <div className="flex justify-center gap-2">
          <div className={cn(
            'h-6 w-16 rounded-full',
            theme === 'dark' ? 'bg-gray-800' : 'bg-gray-200'
          )} />
        </div>
      </div>
    </div>
  );
}

export function PageLoading() {
  const { theme } = useStore();
  
  return (
    <div className={cn(
      'min-h-screen flex items-center justify-center',
      theme === 'dark' ? 'bg-gray-950' : 'bg-gray-50'
    )}>
      <div className="text-center">
        <motion.div
          className="text-8xl mb-4"
          animate={{ 
            y: [0, -20, 0],
            rotate: [0, 5, -5, 0]
          }}
          transition={{ duration: 0.5, repeat: Infinity }}
        >
          ⚡
        </motion.div>
        <Loading size="lg" text="Loading Pokédex..." />
      </div>
    </div>
  );
}
