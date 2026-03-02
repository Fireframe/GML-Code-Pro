export interface GMLSnippet {
  id?: number;
  title: string;
  prompt: string;
  code: string;
  category: string;
  created_at?: string;
}

export interface GMLHistory {
  id: number;
  prompt: string;
  code: string;
  created_at: string;
}

export type GMLCategory = 'Movimentação' | 'Combate' | 'Sistema' | 'UI' | 'IA' | 'Outros';

export const CATEGORIES: GMLCategory[] = ['Movimentação', 'Combate', 'Sistema', 'UI', 'IA', 'Outros'];
