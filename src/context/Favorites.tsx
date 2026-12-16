import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

const KEY = 'vit-eats:favorites:v1';

type Ctx = {
  outlets: string[];
  items: string[];
  toggleOutlet: (id: string) => void;
  toggleItem: (id: string) => void;
};

const FavoritesContext = createContext<Ctx | null>(null);

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const [outlets, setOutlets] = useState<string[]>([]);
  const [items, setItems] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) {
          const parsed = JSON.parse(raw);
          setOutlets(parsed.outlets ?? []);
          setItems(parsed.items ?? []);
        }
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (loaded) AsyncStorage.setItem(KEY, JSON.stringify({ outlets, items })).catch(() => {});
  }, [outlets, items, loaded]);

  const toggle = (list: string[], id: string) =>
    list.includes(id) ? list.filter((x) => x !== id) : [...list, id];

  const toggleOutlet = useCallback((id: string) => setOutlets((l) => toggle(l, id)), []);
  const toggleItem = useCallback((id: string) => setItems((l) => toggle(l, id)), []);

  return (
    <FavoritesContext.Provider value={{ outlets, items, toggleOutlet, toggleItem }}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error('useFavorites must be used inside FavoritesProvider');
  return ctx;
}
