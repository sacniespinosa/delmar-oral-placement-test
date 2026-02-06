
export enum AppState {
  LANDING = 'LANDING',
  TESTING = 'TESTING',
  COMPLETED = 'COMPLETED'
}

export interface TranscriptionItem {
  role: 'user' | 'ai';
  text: string;
}

export interface AudioConfig {
  sampleRate: number;
  channels: number;
}
