import { GMLSnippet, GMLHistory } from '../types';

const LIB_KEY = 'gml_pro_library';
const HIST_KEY = 'gml_pro_history';

export const storageService = {
  // Library Methods
  getLibrary: (): GMLSnippet[] => {
    const data = localStorage.getItem(LIB_KEY);
    return data ? JSON.parse(data) : [];
  },

  saveToLibrary: (item: GMLSnippet): GMLSnippet => {
    const library = storageService.getLibrary();
    const newItem = { ...item, id: Date.now(), created_at: new Date().toISOString() };
    library.unshift(newItem);
    localStorage.setItem(LIB_KEY, JSON.stringify(library));
    return newItem;
  },

  deleteFromLibrary: (id: number) => {
    const library = storageService.getLibrary();
    const filtered = library.filter(item => item.id !== id);
    localStorage.setItem(LIB_KEY, JSON.stringify(filtered));
  },

  // History Methods
  getHistory: (): GMLHistory[] => {
    const data = localStorage.getItem(HIST_KEY);
    return data ? JSON.parse(data) : [];
  },

  saveToHistory: (prompt: string, code: string) => {
    const history = storageService.getHistory();
    const newItem: GMLHistory = {
      id: Date.now(),
      prompt,
      code,
      created_at: new Date().toISOString()
    };
    const updated = [newItem, ...history].slice(0, 20);
    localStorage.setItem(HIST_KEY, JSON.stringify(updated));
    return newItem;
  }
};
