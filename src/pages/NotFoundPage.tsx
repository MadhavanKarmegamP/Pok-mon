import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';
import { useStore } from '../store/useStore';
import { cn } from '../utils/cn';

export function NotFoundPage() {
  const { theme } = useStore();

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <div className="text-9xl font-bold bg-gradient-to-r from-red-500 via-yellow-500 to-red-500 bg-clip-text text-transparent mb-4">
            404
          </div>
          <motion.div
            className="text-8xl mb-8"
            animate={{ 
              rotate: [0, 10, -10, 0],
              y: [0, -10, 0]
            }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            😕
          </motion.div>
          <h1 className="text-3xl font-bold mb-4">Page Not Found</h1>
          <p className={cn(
            'text-lg mb-8 max-w-md mx-auto',
            theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
          )}>
            Oops! It seems like this Pokémon has fled. The page you're looking for doesn't exist.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              to="/"
              className={cn(
                'inline-flex items-center gap-2 px-6 py-3 rounded-xl font-medium',
                'bg-gradient-to-r from-red-500 to-yellow-500 text-white',
                'hover:from-red-600 hover:to-yellow-600 transition-all'
              )}
            >
              <Home className="w-5 h-5" />
              Go Home
            </Link>
            <button
              onClick={() => window.history.back()}
              className={cn(
                'inline-flex items-center gap-2 px-6 py-3 rounded-xl font-medium',
                'backdrop-blur-xl border transition-all',
                theme === 'dark'
                  ? 'bg-white/10 border-white/20 hover:bg-white/20'
                  : 'bg-gray-900/10 border-gray-900/20 hover:bg-gray-900/20'
              )}
            >
              <ArrowLeft className="w-5 h-5" />
              Go Back
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
