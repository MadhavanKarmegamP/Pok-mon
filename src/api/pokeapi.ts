import { Pokemon, PokemonSpecies, EvolutionChain, Move, Ability, Type } from '../types/pokemon';

const BASE_URL = 'https://pokeapi.co/api/v2';

// Cache for API responses
const cache = new Map<string, unknown>();

async function fetchWithCache<T>(url: string): Promise<T> {
  if (cache.has(url)) {
    return cache.get(url) as T;
  }
  
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    cache.set(url, data);
    return data;
  } catch (error) {
    console.error(`Error fetching ${url}:`, error);
    throw error;
  }
}

export async function getPokemonList(limit = 20, offset = 0): Promise<{ results: { name: string; url: string }[]; count: number }> {
  return fetchWithCache(`${BASE_URL}/pokemon?limit=${limit}&offset=${offset}`);
}

export async function getPokemon(idOrName: string | number): Promise<Pokemon> {
  return fetchWithCache(`${BASE_URL}/pokemon/${idOrName}`);
}

export async function getPokemonSpecies(idOrName: string | number): Promise<PokemonSpecies> {
  return fetchWithCache(`${BASE_URL}/pokemon-species/${idOrName}`);
}

export async function getEvolutionChain(id: number): Promise<EvolutionChain> {
  return fetchWithCache(`${BASE_URL}/evolution-chain/${id}`);
}

export async function getMove(idOrName: string | number): Promise<Move> {
  return fetchWithCache(`${BASE_URL}/move/${idOrName}`);
}

export async function getMoveList(limit = 20, offset = 0): Promise<{ results: { name: string; url: string }[]; count: number }> {
  return fetchWithCache(`${BASE_URL}/move?limit=${limit}&offset=${offset}`);
}

export async function getAbility(idOrName: string | number): Promise<Ability> {
  return fetchWithCache(`${BASE_URL}/ability/${idOrName}`);
}

export async function getAbilityList(limit = 20, offset = 0): Promise<{ results: { name: string; url: string }[]; count: number }> {
  return fetchWithCache(`${BASE_URL}/ability?limit=${limit}&offset=${offset}`);
}

export async function getType(idOrName: string | number): Promise<Type> {
  return fetchWithCache(`${BASE_URL}/type/${idOrName}`);
}

export async function getTypeList(): Promise<{ results: { name: string; url: string }[] }> {
  return fetchWithCache(`${BASE_URL}/type?limit=20`);
}

// Batch fetch multiple Pokemon
export async function getPokemonBatch(ids: number[]): Promise<Pokemon[]> {
  const promises = ids.map(id => getPokemon(id));
  return Promise.all(promises);
}

// Search Pokemon by name
export async function searchPokemon(query: string): Promise<Pokemon[]> {
  const allPokemon: Pokemon[] = [];
  const lowerQuery = query.toLowerCase();
  
  // Fetch first 151 Pokemon for search (can be expanded)
  for (let i = 1; i <= 151; i++) {
    try {
      const pokemon = await getPokemon(i);
      if (pokemon.name.toLowerCase().includes(lowerQuery) || pokemon.id.toString() === query) {
        allPokemon.push(pokemon);
      }
    } catch (e) {
      continue;
    }
  }
  
  return allPokemon;
}

// Get Pokemon by type
export async function getPokemonByType(typeName: string): Promise<Pokemon[]> {
  const typeData = await getType(typeName);
  const pokemonPromises = typeData.pokemon.slice(0, 20).map(p => getPokemon(p.pokemon.name));
  return Promise.all(pokemonPromises);
}

// Get random Pokemon
export function getRandomPokemonId(): number {
  return Math.floor(Math.random() * 1025) + 1;
}

// Format helpers
export function formatPokemonId(id: number): string {
  return `#${id.toString().padStart(4, '0')}`;
}

export function formatPokemonName(name: string): string {
  return name.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
}

export function formatStatName(stat: string): string {
  const statNames: Record<string, string> = {
    'hp': 'HP',
    'attack': 'Attack',
    'defense': 'Defense',
    'special-attack': 'Sp. Atk',
    'special-defense': 'Sp. Def',
    'speed': 'Speed',
  };
  return statNames[stat] || stat;
}

export function calculateStatTotal(stats: { base_stat: number }[]): number {
  return stats.reduce((total, stat) => total + stat.base_stat, 0);
}

// Get sprite URL with fallback
export function getPokemonSprite(pokemon: Pokemon): string {
  return pokemon.sprites.other['official-artwork'].front_default || 
         pokemon.sprites.other.dream_world.front_default ||
         pokemon.sprites.front_default;
}

export function getPokemonSpriteAnimated(pokemon: Pokemon): string {
  return pokemon.sprites.front_default;
}
