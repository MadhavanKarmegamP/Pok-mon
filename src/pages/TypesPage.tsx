import { useState } from 'react';
import { motion } from 'framer-motion';
import { Swords, Shield, Zap, Info } from 'lucide-react';
import { useStore } from '../store/useStore';
import { cn } from '../utils/cn';
import { TypeBadge } from '../components/TypeBadge';
import { POKEMON_TYPES, TYPE_CHART, TYPE_COLORS, PokemonTypeName } from '../types/pokemon';

export function TypesPage() {
  const { theme } = useStore();
  const [attackingType, setAttackingType] = useState<PokemonTypeName | null>(null);
  const [defendingType, setDefendingType] = useState<PokemonTypeName | null>(null);
  const [showChart, setShowChart] = useState<'attacking' | 'defending'>('attacking');

  // Calculate effectiveness for selected attacking type
  const getAttackingEffectiveness = (attacker: PokemonTypeName) => {
    const chart = TYPE_CHART[attacker];
    const superEffective: string[] = [];
    const notVeryEffective: string[] = [];
    const noEffect: string[] = [];

    Object.entries(chart).forEach(([defender, multiplier]) => {
      if (multiplier === 0) noEffect.push(defender);
      else if (multiplier > 1) superEffective.push(defender);
      else if (multiplier < 1) notVeryEffective.push(defender);
    });

    return { superEffective, notVeryEffective, noEffect };
  };

  // Calculate effectiveness for selected defending type(s)
  const getDefendingEffectiveness = (defenders: PokemonTypeName[]) => {
    const weaknesses: Record<string, number> = {};
    const resistances: Record<string, number> = {};
    const immunities: string[] = [];

    defenders.forEach(defender => {
      POKEMON_TYPES.forEach(attacker => {
        const multiplier = TYPE_CHART[attacker][defender];
        if (multiplier === 0) {
          if (!immunities.includes(attacker)) immunities.push(attacker);
        } else if (multiplier > 1) {
          weaknesses[attacker] = (weaknesses[attacker] || 1) * multiplier;
        } else if (multiplier < 1) {
          resistances[attacker] = (resistances[attacker] || 1) * multiplier;
        }
      });
    });

    return { weaknesses, resistances, immunities };
  };

  const attacking = attackingType ? getAttackingEffectiveness(attackingType) : null;
  const defending = defendingType ? getDefendingEffectiveness([defendingType]) : null;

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
            <Swords className="w-10 h-10 inline text-purple-500 mr-2" />
            Type Effectiveness
          </motion.h1>
          <p className={cn(
            'text-lg',
            theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
          )}>
            Understand type matchups and plan your battles strategically
          </p>
        </div>

        {/* Type Chart Toggle */}
        <div className={cn(
          'flex justify-center gap-2 mb-8',
          'backdrop-blur-xl rounded-2xl p-2 inline-flex',
          theme === 'dark' ? 'bg-gray-900/60' : 'bg-white/80'
        )}>
          <button
            onClick={() => setShowChart('attacking')}
            className={cn(
              'flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all',
              showChart === 'attacking'
                ? 'bg-gradient-to-r from-red-500 to-yellow-500 text-white'
                : theme === 'dark'
                  ? 'hover:bg-gray-800 text-gray-400'
                  : 'hover:bg-gray-100 text-gray-600'
            )}
          >
            <Swords className="w-4 h-4" />
            As Attacker
          </button>
          <button
            onClick={() => setShowChart('defending')}
            className={cn(
              'flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all',
              showChart === 'defending'
                ? 'bg-gradient-to-r from-red-500 to-yellow-500 text-white'
                : theme === 'dark'
                  ? 'hover:bg-gray-800 text-gray-400'
                  : 'hover:bg-gray-100 text-gray-600'
            )}
          >
            <Shield className="w-4 h-4" />
            As Defender
          </button>
        </div>

        {/* Type Selection */}
        <div className={cn(
          'rounded-2xl p-6 mb-8',
          'backdrop-blur-xl border',
          theme === 'dark'
            ? 'bg-gray-900/60 border-gray-800'
            : 'bg-white/80 border-gray-200'
        )}>
          <h2 className="text-xl font-bold mb-4">
            {showChart === 'attacking' ? 'Select Attacking Type' : 'Select Defending Type'}
          </h2>
          <div className="flex flex-wrap gap-2">
            {POKEMON_TYPES.map((type) => (
              <TypeBadge
                key={type}
                type={type}
                size="md"
                onClick={() => {
                  if (showChart === 'attacking') {
                    setAttackingType(attackingType === type ? null : type);
                  } else {
                    setDefendingType(defendingType === type ? null : type);
                  }
                }}
                selected={
                  showChart === 'attacking' 
                    ? attackingType === type 
                    : defendingType === type
                }
              />
            ))}
          </div>
        </div>

        {/* Results */}
        {showChart === 'attacking' && attacking && (
          <div className="grid md:grid-cols-3 gap-4">
            {/* Super Effective */}
            <div className={cn(
              'rounded-2xl p-6',
              'backdrop-blur-xl border',
              theme === 'dark'
                ? 'bg-gray-900/60 border-gray-800'
                : 'bg-white/80 border-gray-200'
            )}>
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Zap className="w-5 h-5 text-green-500" />
                Super Effective (2x)
              </h3>
              <div className="flex flex-wrap gap-2">
                {attacking.superEffective.length > 0 ? (
                  attacking.superEffective.map((type) => (
                    <TypeBadge key={type} type={type} size="sm" />
                  ))
                ) : (
                  <p className={theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}>
                    No types
                  </p>
                )}
              </div>
            </div>

            {/* Not Very Effective */}
            <div className={cn(
              'rounded-2xl p-6',
              'backdrop-blur-xl border',
              theme === 'dark'
                ? 'bg-gray-900/60 border-gray-800'
                : 'bg-white/80 border-gray-200'
            )}>
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Shield className="w-5 h-5 text-red-500" />
                Not Very Effective (0.5x)
              </h3>
              <div className="flex flex-wrap gap-2">
                {attacking.notVeryEffective.length > 0 ? (
                  attacking.notVeryEffective.map((type) => (
                    <TypeBadge key={type} type={type} size="sm" />
                  ))
                ) : (
                  <p className={theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}>
                    No types
                  </p>
                )}
              </div>
            </div>

            {/* No Effect */}
            <div className={cn(
              'rounded-2xl p-6',
              'backdrop-blur-xl border',
              theme === 'dark'
                ? 'bg-gray-900/60 border-gray-800'
                : 'bg-white/80 border-gray-200'
            )}>
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Info className="w-5 h-5 text-gray-500" />
                No Effect (0x)
              </h3>
              <div className="flex flex-wrap gap-2">
                {attacking.noEffect.length > 0 ? (
                  attacking.noEffect.map((type) => (
                    <TypeBadge key={type} type={type} size="sm" />
                  ))
                ) : (
                  <p className={theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}>
                    No types
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {showChart === 'defending' && defendingType && defending && (
          <div className="grid md:grid-cols-3 gap-4">
            {/* Weaknesses */}
            <div className={cn(
              'rounded-2xl p-6',
              'backdrop-blur-xl border',
              theme === 'dark'
                ? 'bg-gray-900/60 border-gray-800'
                : 'bg-white/80 border-gray-200'
            )}>
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Zap className="w-5 h-5 text-red-500" />
                Weak To
              </h3>
              <div className="flex flex-wrap gap-2">
                {Object.entries(defending.weaknesses).length > 0 ? (
                  Object.entries(defending.weaknesses).map(([type, multiplier]) => (
                    <div key={type} className="relative">
                      <TypeBadge type={type} size="sm" />
                      {multiplier > 2 && (
                        <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-[10px] flex items-center justify-center">
                          {multiplier}x
                        </span>
                      )}
                    </div>
                  ))
                ) : (
                  <p className={theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}>
                    No weaknesses
                  </p>
                )}
              </div>
            </div>

            {/* Resistances */}
            <div className={cn(
              'rounded-2xl p-6',
              'backdrop-blur-xl border',
              theme === 'dark'
                ? 'bg-gray-900/60 border-gray-800'
                : 'bg-white/80 border-gray-200'
            )}>
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Shield className="w-5 h-5 text-green-500" />
                Resistant To
              </h3>
              <div className="flex flex-wrap gap-2">
                {Object.entries(defending.resistances).length > 0 ? (
                  Object.entries(defending.resistances).map(([type]) => (
                    <TypeBadge key={type} type={type} size="sm" />
                  ))
                ) : (
                  <p className={theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}>
                    No resistances
                  </p>
                )}
              </div>
            </div>

            {/* Immunities */}
            <div className={cn(
              'rounded-2xl p-6',
              'backdrop-blur-xl border',
              theme === 'dark'
                ? 'bg-gray-900/60 border-gray-800'
                : 'bg-white/80 border-gray-200'
            )}>
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Info className="w-5 h-5 text-gray-500" />
                Immune To
              </h3>
              <div className="flex flex-wrap gap-2">
                {defending.immunities.length > 0 ? (
                  defending.immunities.map((type) => (
                    <TypeBadge key={type} type={type} size="sm" />
                  ))
                ) : (
                  <p className={theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}>
                    No immunities
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Full Type Chart */}
        <div className={cn(
          'rounded-2xl p-6 mt-8 overflow-x-auto',
          'backdrop-blur-xl border',
          theme === 'dark'
            ? 'bg-gray-900/60 border-gray-800'
            : 'bg-white/80 border-gray-200'
        )}>
          <h2 className="text-xl font-bold mb-4">Full Type Chart</h2>
          <div className="min-w-[600px]">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th className="p-2 text-left">ATK ↓ DEF →</th>
                  {POKEMON_TYPES.map((type) => (
                    <th key={type} className="p-1 text-center">
                      <span className={cn(
                        'inline-block px-1 py-0.5 rounded text-[10px] font-medium text-white capitalize',
                        TYPE_COLORS[type]
                      )}>
                        {type.slice(0, 3).toUpperCase()}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {POKEMON_TYPES.map((attacker) => (
                  <tr key={attacker}>
                    <td className="p-1">
                      <span className={cn(
                        'inline-block px-2 py-0.5 rounded text-xs font-medium text-white capitalize',
                        TYPE_COLORS[attacker]
                      )}>
                        {attacker}
                      </span>
                    </td>
                    {POKEMON_TYPES.map((defender) => {
                      const multiplier = TYPE_CHART[attacker][defender];
                      return (
                        <td key={defender} className="p-1 text-center">
                          <span className={cn(
                            'inline-block w-8 h-8 rounded leading-8 font-medium',
                            multiplier === 0 && 'bg-gray-700 text-gray-400',
                            multiplier === 0.5 && 'bg-red-900/50 text-red-400',
                            multiplier === 1 && 'bg-gray-800/50 text-gray-500',
                            multiplier === 2 && 'bg-green-900/50 text-green-400',
                          )}>
                            {multiplier === 0 ? '0' : multiplier === 0.5 ? '½' : multiplier === 2 ? '2' : '·'}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
