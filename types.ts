export interface TagItem {
  id: string;
  en: string; // English text for prompt
  tr: string; // Turkish text for UI
}

export interface AnalysisCategory {
  id: string;
  nameTr: string;
  items: TagItem[];
}

export interface AnalysisResult {
  hasFace: boolean;
  categories: AnalysisCategory[];
}

export interface GeneratedPrompts {
  en: string;
  tr: string;
}

export interface TagSelection {
  [categoryId: string]: string[]; // Array of TagItem IDs
}