import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { useStore } from '../store/useStore';
import { cn } from '../utils/cn';
import { getAbilityList, getAbility } from '../api/pokeapi';
import { SearchBar } from '../components/SearchBar';
import { Loading } from '../components/Loading';

interface AbilityData {
  id: number;
  name: string;
  effect: string;
  pokemon: string[];
}

export function AbilitiesPage() {
  const { theme } = useStore();
  const [abilities, setAbilities] = useState<AbilityData[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedAbility, setSelectedAbility] = useState<AbilityData | null>(null);

  useEffect(() => {
    async function loadAbilities() {
      setLoading(true);
      try {
        const list = await getAbilityList(100, 0);
        const abilityPromises = list.results.map(async (a) => {
          try {
            const data = await getAbility(a.name);
            return {
              id: data.id,
              name: data.name,
              effect: data.effect_entries.find(e => e.language.name === 'en')?.short_effect || 
                      data.flavor_text_entries.find(e => e.language.name === 'en')?.flavor_text || '',
              pokemon: data.pokemon.slice(0, 5).map(p => p.pokemon.name),
            };
          } catch {
            return null;
          }
        });
        const results = await Promise.all(abilityPromises);
        setAbilities(results.filter((a): a is AbilityData => a !== null));
      } catch (error) {
        console.error('Error loading abilities:', error);
      } finally {
        setLoading(false);
      }
    }
    loadAbilities();
  }, []);

  const filteredAbilities = useMemo(() => {
    return abilities.filter(ability => 
      ability.name.toLowerCase().includes(search.toLowerCase())
    );
  }, [abilities, search]);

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
            <Sparkles className="w-10 h-10 inline text-purple-500 mr-2" />
            Ability Database
          </motion.h1>
          <p className={cn(
            'text-lg',
            theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
          )}>
            Explore all Pokémon abilities and their effects
          </p>
        </div>

        {/* Search */}
        <div className="mb-8">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search abilities..."
          />
        </div>

        {/* Results */}
        <div className={cn(
          'mb-4',
          theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
        )}>
          Showing <span className="font-semibold text-purple-500">{filteredAbilities.length}</span> abilities
        </div>

        {loading ? (
          <Loading text="Loading abilities..." />
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredAbilities.map((ability, index) => (
              <motion.div
                key={ability.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => setSelectedAbility(selectedAbility?.id === ability.id ? null : ability)}
                className={cn(
                  'rounded-2xl p-5 cursor-pointer transition-all',
                  'backdrop-blur-xl border',
                  selectedAbility?.id === ability.id
                    ? 'border-red-500/50 bg-red-500/10'
                    : theme === 'dark'
                      ? 'bg-gray-900/60 border-gray-800 hover:border-gray-700'
                      : 'bg-white/80 border-gray-200 hover:border-gray-300'
                )}
              >
                <h3 className="text-lg font-bold capitalize mb-2">
                  {ability.name.replace('-', ' ')}
                </h3>
                <p className={cn(
                  'text-sm mb-3',
                  theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                )}>
                  {ability.effect || 'No description available.'}
                </p>
                
                {selectedAbility?.id === ability.id && ability.pokemon.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className={cn(
                      'pt-3 border-t',
                      theme === 'dark' ? 'border-gray-700' : 'border-gray-200'
                    )}
                  >
                    <p className={cn(
                      'text-xs font-semibold mb-2',
                      theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                    )}>
                      Pokémon with this ability:
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {ability.pokemon.map((name) => (
                        <span
                          key={name}
                          className={cn(
                            'px-2 py-0.5 rounded text-xs capitalize',
                            theme === 'dark' ? 'bg-gray-800' : 'bg-gray-100'
                          )}
                        >
                          {name.replace('-', ' ')}
                        </span>
                      ))}
                      {ability.pokemon.length === 5 && (
                        <span className={cn(
                          'px-2 py-0.5 rounded text-xs',
                          theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                        )}>
                          +more
                        </span>
                      )}
                    </div>
                  </motion.div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
