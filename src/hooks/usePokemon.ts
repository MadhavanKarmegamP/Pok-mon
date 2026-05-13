import { useQuery } from '@tanstack/react-query';
import { 
  getPokemon, 
  getPokemonSpecies, 
  getEvolutionChain,
  getPokemonList,
  getMove,
  getAbility,
  getType,
} from '../api/pokeapi';

export function usePokemon(idOrName: string | number) {
  return useQuery({
    queryKey: ['pokemon', idOrName],
    queryFn: () => getPokemon(idOrName),
    enabled: !!idOrName,
    staleTime: 1000 * 60 * 60, // 1 hour
  });
}

export function usePokemonSpecies(idOrName: string | number) {
  return useQuery({
    queryKey: ['pokemon-species', idOrName],
    queryFn: () => getPokemonSpecies(idOrName),
    enabled: !!idOrName,
    staleTime: 1000 * 60 * 60,
  });
}

export function useEvolutionChain(id: number) {
  return useQuery({
    queryKey: ['evolution-chain', id],
    queryFn: () => getEvolutionChain(id),
    enabled: !!id,
    staleTime: 1000 * 60 * 60,
  });
}

export function usePokemonList(limit = 20, offset = 0) {
  return useQuery({
    queryKey: ['pokemon-list', limit, offset],
    queryFn: () => getPokemonList(limit, offset),
    staleTime: 1000 * 60 * 60,
  });
}

export function useMove(idOrName: string | number) {
  return useQuery({
    queryKey: ['move', idOrName],
    queryFn: () => getMove(idOrName),
    enabled: !!idOrName,
    staleTime: 1000 * 60 * 60,
  });
}

export function useAbility(idOrName: string | number) {
  return useQuery({
    queryKey: ['ability', idOrName],
    queryFn: () => getAbility(idOrName),
    enabled: !!idOrName,
    staleTime: 1000 * 60 * 60,
  });
}

export function useType(idOrName: string | number) {
  return useQuery({
    queryKey: ['type', idOrName],
    queryFn: () => getType(idOrName),
    enabled: !!idOrName,
    staleTime: 1000 * 60 * 60,
  });
}
