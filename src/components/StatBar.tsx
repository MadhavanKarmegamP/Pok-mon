import { motion } from 'framer-motion';
import { cn } from '../utils/cn';
import { useStore } from '../store/useStore';
import { formatStatName } from '../api/pokeapi';

interface StatBarProps {
  stat: string;
  value: number;
  maxValue?: number;
  showValue?: boolean;
  delay?: number;
}

const STAT_COLORS: Record<string, string> = {
  'hp': 'from-green-500 to-green-400',
  'attack': 'from-red-500 to-orange-400',
  'defense': 'from-blue-500 to-blue-400',
  'special-attack': 'from-purple-500 to-purple-400',
  'special-defense': 'from-yellow-500 to-yellow-400',
  'speed': 'from-pink-500 to-pink-400',
};

export function StatBar({ stat, value, maxValue = 255, showValue = true, delay = 0 }: StatBarProps) {
  const { theme } = useStore();
  const percentage = Math.min((value / maxValue) * 100, 100);
  const color = STAT_COLORS[stat] || 'from-gray-500 to-gray-400';

  return (
    <div className="flex items-center gap-3">
      <div className={cn(
        'w-24 text-sm font-medium',
        theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
      )}>
        {formatStatName(stat)}
      </div>
      <div className="flex-1">
        <div className={cn(
          'h-3 rounded-full overflow-hidden',
          theme === 'dark' ? 'bg-gray-800' : 'bg-gray-200'
        )}>
          <motion.div
            className={cn('h-full rounded-full bg-gradient-to-r', color)}
            initial={{ width: 0 }}
            animate={{ width: `${percentage}%` }}
            transition={{ duration: 0.8, delay, ease: 'easeOut' }}
          />
        </div>
      </div>
      {showValue && (
        <div className={cn(
          'w-10 text-right text-sm font-mono font-semibold',
          theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
        )}>
          {value}
        </div>
      )}
    </div>
  );
}

interface StatRadarProps {
  stats: { stat: { name: string }; base_stat: number }[];
}

export function StatRadar({ stats }: StatRadarProps) {
  const { theme } = useStore();
  const statOrder = ['hp', 'attack', 'defense', 'speed', 'special-defense', 'special-attack'];
  const orderedStats = statOrder.map(name => stats.find(s => s.stat.name === name)?.base_stat || 0);
  
  const maxStat = 255;
  const centerX = 100;
  const centerY = 100;
  const radius = 70;

  const getPoint = (index: number, value: number) => {
    const angle = (index * 60 - 90) * (Math.PI / 180);
    const r = (value / maxStat) * radius;
    return {
      x: centerX + r * Math.cos(angle),
      y: centerY + r * Math.sin(angle),
    };
  };

  const polygonPoints = orderedStats
    .map((value, index) => {
      const point = getPoint(index, value);
      return `${point.x},${point.y}`;
    })
    .join(' ');

  return (
    <svg viewBox="0 0 200 200" className="w-full max-w-xs mx-auto">
      {/* Background hexagon */}
      {[0.25, 0.5, 0.75, 1].map((scale, i) => (
        <polygon
          key={i}
          points={statOrder.map((_, index) => {
            const point = getPoint(index, maxStat * scale);
            return `${point.x},${point.y}`;
          }).join(' ')}
          fill="none"
          stroke={theme === 'dark' ? '#374151' : '#e5e7eb'}
          strokeWidth="1"
        />
      ))}
      
      {/* Axis lines */}
      {statOrder.map((_, index) => {
        const point = getPoint(index, maxStat);
        return (
          <line
            key={index}
            x1={centerX}
            y1={centerY}
            x2={point.x}
            y2={point.y}
            stroke={theme === 'dark' ? '#374151' : '#e5e7eb'}
            strokeWidth="1"
          />
        );
      })}
      
      {/* Stats polygon */}
      <motion.polygon
        points={polygonPoints}
        fill="url(#statGradient)"
        fillOpacity="0.5"
        stroke="#ef4444"
        strokeWidth="2"
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      />
      
      {/* Gradient definition */}
      <defs>
        <linearGradient id="statGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ef4444" />
          <stop offset="50%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#ef4444" />
        </linearGradient>
      </defs>
      
      {/* Stat points */}
      {orderedStats.map((value, index) => {
        const point = getPoint(index, value);
        return (
          <motion.circle
            key={index}
            cx={point.x}
            cy={point.y}
            r="4"
            fill="#ef4444"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: index * 0.1 }}
          />
        );
      })}
      
      {/* Labels */}
      {statOrder.map((stat, index) => {
        const point = getPoint(index, maxStat + 20);
        return (
          <text
            key={stat}
            x={point.x}
            y={point.y}
            textAnchor="middle"
            dominantBaseline="middle"
            className={cn(
              'text-[8px] font-medium fill-current',
              theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
            )}
          >
            {formatStatName(stat)}
          </text>
        );
      })}
    </svg>
  );
}

interface StatSummaryProps {
  stats: { stat: { name: string }; base_stat: number }[];
}

export function StatSummary({ stats }: StatSummaryProps) {
  const { theme } = useStore();
  const total = stats.reduce((sum, s) => sum + s.base_stat, 0);
  const average = Math.round(total / stats.length);
  const highest = Math.max(...stats.map(s => s.base_stat));
  const lowest = Math.min(...stats.map(s => s.base_stat));

  return (
    <div className={cn(
      'grid grid-cols-2 gap-4 p-4 rounded-xl',
      theme === 'dark' ? 'bg-gray-800/50' : 'bg-gray-100'
    )}>
      <div className="text-center">
        <p className={cn(
          'text-xs uppercase tracking-wider',
          theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
        )}>Total</p>
        <p className="text-2xl font-bold bg-gradient-to-r from-red-500 via-yellow-500 to-red-500 bg-clip-text text-transparent">
          {total}
        </p>
      </div>
      <div className="text-center">
        <p className={cn(
          'text-xs uppercase tracking-wider',
          theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
        )}>Average</p>
        <p className="text-2xl font-bold">{average}</p>
      </div>
      <div className="text-center">
        <p className={cn(
          'text-xs uppercase tracking-wider',
          theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
        )}>Highest</p>
        <p className="text-xl font-semibold text-green-500">{highest}</p>
      </div>
      <div className="text-center">
        <p className={cn(
          'text-xs uppercase tracking-wider',
          theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
        )}>Lowest</p>
        <p className="text-xl font-semibold text-red-500">{lowest}</p>
      </div>
    </div>
  );
}
