import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Team, TeamPokemon } from '../types/pokemon';

interface PokemonFilter {
  types: string[];
  generation: number | null;
  search: string;
  sortBy: 'id' | 'name' | 'stats';
  sortOrder: 'asc' | 'desc';
  legendary: boolean | null;
  mythical: boolean | null;
}

type ThemeOption = 'pokemon' | 'ocean' | 'forest' | 'galaxy' | 'sunset';

interface ThemeConfig {
  id: ThemeOption;
  name: string;
  primary: string;
  secondary: string;
  accent: string;
  gradient: string;
}

const THEMES: ThemeConfig[] = [
  { 
    id: 'pokemon', 
    name: 'Pokémon', 
    primary: 'red', 
    secondary: 'yellow', 
    accent: 'red-600',
    gradient: 'from-red-600 via-yellow-500 to-red-600'
  },
  { 
    id: 'ocean', 
    name: 'Ocean', 
    primary: 'blue', 
    secondary: 'cyan', 
    accent: 'blue-600',
    gradient: 'from-blue-600 via-cyan-500 to-blue-600'
  },
  { 
    id: 'forest', 
    name: 'Forest', 
    primary: 'green', 
    secondary: 'emerald', 
    accent: 'green-600',
    gradient: 'from-green-600 via-emerald-500 to-green-600'
  },
  { 
    id: 'galaxy', 
    name: 'Galaxy', 
    primary: 'purple', 
    secondary: 'pink', 
    accent: 'purple-600',
    gradient: 'from-purple-600 via-pink-500 to-purple-600'
  },
  { 
    id: 'sunset', 
    name: 'Sunset', 
    primary: 'orange', 
    secondary: 'rose', 
    accent: 'orange-600',
    gradient: 'from-orange-600 via-rose-500 to-orange-600'
  },
];

interface AppState {
  // Theme
  theme: 'light' | 'dark';
  colorTheme: ThemeOption;
  toggleTheme: () => void;
  setColorTheme: (theme: ThemeOption) => void;
  availableThemes: ThemeConfig[];
  
  // Pokemon Filters
  filters: PokemonFilter;
  setFilters: (filters: Partial<PokemonFilter>) => void;
  resetFilters: () => void;
  
  // Favorites
  favorites: number[];
  addFavorite: (id: number) => void;
  removeFavorite: (id: number) => void;
  isFavorite: (id: number) => boolean;
  
  // Teams
  teams: Team[];
  currentTeam: Team | null;
  createTeam: (name: string) => void;
  deleteTeam: (id: string) => void;
  setCurrentTeam: (team: Team | null) => void;
  addPokemonToTeam: (pokemon: TeamPokemon) => void;
  removePokemonFromTeam: (pokemonId: number) => void;
  updateTeamPokemon: (pokemonId: number, updates: Partial<TeamPokemon>) => void;
  
  // Collection
  collection: number[];
  addToCollection: (id: number) => void;
  removeFromCollection: (id: number) => void;
  isInCollection: (id: number) => boolean;
  
  // Shiny collection
  shinyCollection: number[];
  addShiny: (id: number) => void;
  removeShiny: (id: number) => void;
  hasShiny: (id: number) => boolean;
  
  // Recent searches
  recentSearches: string[];
  addRecentSearch: (query: string) => void;
  clearRecentSearches: () => void;
  
  // UI State
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

const defaultFilters: PokemonFilter = {
  types: [],
  generation: null,
  search: '',
  sortBy: 'id',
  sortOrder: 'asc',
  legendary: null,
  mythical: null,
};

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Theme
      theme: 'light',
      colorTheme: 'pokemon',
      toggleTheme: () => set((state) => ({ 
        theme: state.theme === 'light' ? 'dark' : 'light' 
      })),
      setColorTheme: (colorTheme) => set({ colorTheme }),
      availableThemes: THEMES,
      
      // Pokemon Filters
      filters: defaultFilters,
      setFilters: (filters) => set((state) => ({ 
        filters: { ...state.filters, ...filters } 
      })),
      resetFilters: () => set({ filters: defaultFilters }),
      
      // Favorites
      favorites: [],
      addFavorite: (id) => set((state) => ({ 
        favorites: [...state.favorites, id] 
      })),
      removeFavorite: (id) => set((state) => ({ 
        favorites: state.favorites.filter(f => f !== id) 
      })),
      isFavorite: (id) => get().favorites.includes(id),
      
      // Teams
      teams: [],
      currentTeam: null,
      createTeam: (name) => {
        const newTeam: Team = {
          id: Date.now().toString(),
          name,
          pokemon: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        set((state) => ({ 
          teams: [...state.teams, newTeam],
          currentTeam: newTeam,
        }));
      },
      deleteTeam: (id) => set((state) => ({
        teams: state.teams.filter(t => t.id !== id),
        currentTeam: state.currentTeam?.id === id ? null : state.currentTeam,
      })),
      setCurrentTeam: (team) => set({ currentTeam: team }),
      addPokemonToTeam: (pokemon) => set((state) => {
        if (!state.currentTeam || state.currentTeam.pokemon.length >= 6) return state;
        if (state.currentTeam.pokemon.some(p => p.id === pokemon.id)) return state;
        
        const updatedTeam = {
          ...state.currentTeam,
          pokemon: [...state.currentTeam.pokemon, pokemon],
          updatedAt: new Date(),
        };
        return {
          currentTeam: updatedTeam,
          teams: state.teams.map(t => t.id === updatedTeam.id ? updatedTeam : t),
        };
      }),
      removePokemonFromTeam: (pokemonId) => set((state) => {
        if (!state.currentTeam) return state;
        
        const updatedTeam = {
          ...state.currentTeam,
          pokemon: state.currentTeam.pokemon.filter(p => p.id !== pokemonId),
          updatedAt: new Date(),
        };
        return {
          currentTeam: updatedTeam,
          teams: state.teams.map(t => t.id === updatedTeam.id ? updatedTeam : t),
        };
      }),
      updateTeamPokemon: (pokemonId, updates) => set((state) => {
        if (!state.currentTeam) return state;
        
        const updatedTeam = {
          ...state.currentTeam,
          pokemon: state.currentTeam.pokemon.map(p => 
            p.id === pokemonId ? { ...p, ...updates } : p
          ),
          updatedAt: new Date(),
        };
        return {
          currentTeam: updatedTeam,
          teams: state.teams.map(t => t.id === updatedTeam.id ? updatedTeam : t),
        };
      }),
      
      // Collection
      collection: [],
      addToCollection: (id) => set((state) => ({ 
        collection: [...state.collection, id] 
      })),
      removeFromCollection: (id) => set((state) => ({ 
        collection: state.collection.filter(c => c !== id) 
      })),
      isInCollection: (id) => get().collection.includes(id),
      
      // Shiny collection
      shinyCollection: [],
      addShiny: (id) => set((state) => ({ 
        shinyCollection: [...state.shinyCollection, id] 
      })),
      removeShiny: (id) => set((state) => ({ 
        shinyCollection: state.shinyCollection.filter(s => s !== id) 
      })),
      hasShiny: (id) => get().shinyCollection.includes(id),
      
      // Recent searches
      recentSearches: [],
      addRecentSearch: (query) => set((state) => {
        const searches = [query, ...state.recentSearches.filter(s => s !== query)].slice(0, 10);
        return { recentSearches: searches };
      }),
      clearRecentSearches: () => set({ recentSearches: [] }),
      
      // UI State
      sidebarOpen: false,
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
    }),
    {
      name: 'pokemon-universe-storage',
      partialize: (state) => ({
        theme: state.theme,
        colorTheme: state.colorTheme,
        favorites: state.favorites,
        teams: state.teams,
        collection: state.collection,
        shinyCollection: state.shinyCollection,
        recentSearches: state.recentSearches,
      }),
    }
  )
);
