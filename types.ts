
export type ViewState = 'home' | 'calls' | 'messages' | 'notes' | 'dashboard' | 'focus' | 'social' | 'friction' | 'search' | 'settings' | 'utilities';

export interface UsageData {
  screenTimeToday: number; // in seconds
  timeSaved: number; // in seconds
  lastUpdated: number; // timestamp
}

export interface AppConfig {
  id: ViewState;
  label: string;
  isEssential: boolean;
}
