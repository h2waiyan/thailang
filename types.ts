
export interface Flashcard {
  id: string;
  thai: string;
  myanmar: string;
  pronunciation?: string;
}

export interface FlashcardSet {
  id: string;
  title: string;
  category: string;
  cards: Flashcard[];
  createdAt: number;
}

export type ViewType = 'dashboard' | 'upload' | 'study';
