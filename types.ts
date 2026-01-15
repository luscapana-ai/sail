export enum ViewState {
  HOME = 'HOME',
  ENCYCLOPEDIA = 'ENCYCLOPEDIA',
  MARKETPLACE = 'MARKETPLACE',
  NEWS = 'NEWS',
  CHAT = 'CHAT',
  VISION = 'VISION',
  VIDEO = 'VIDEO',
  TACTICS = 'TACTICS', // Thinking mode
  LOCATIONS = 'LOCATIONS', // Maps
  CHECKLIST = 'CHECKLIST'
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  isThinking?: boolean;
}

export interface EncyclopediaEntry {
  term: string;
  definition: string;
  history?: string;
  related?: string[];
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface MarketplaceItem {
  id: string | number;
  title: string;
  price: string;
  image: string;
  category?: string;
  description?: string;
}

export interface SearchGroundingResult {
  title: string;
  url: string;
}

export interface MapGroundingResult {
  title: string;
  address: string;
  placeId?: string;
  rating?: number;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
}

export interface ChecklistItem {
  task: string;
  category: string;
  isCompleted?: boolean;
}