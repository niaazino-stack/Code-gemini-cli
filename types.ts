export enum Role {
  USER = 'user',
  MODEL = 'model',
  SYSTEM = 'system'
}

export interface Message {
  id: string;
  role: Role;
  content: string;
  timestamp: Date;
  isThinking?: boolean;
  thoughtProcess?: string;
  groundingSources?: { title: string; uri: string }[];
}

export enum ViewMode {
  CODE = 'code',
  PREVIEW = 'preview',
  DIFF = 'diff'
}

export interface IntegrationState {
  github: boolean;
  supabase: boolean;
}

export interface AppConfig {
  modelName: string;
  useSearch: boolean;
  thinkingMode: boolean;
  serverUrl: string;
  mcpEnabled: boolean;
}

export interface GeneratedFile {
  filename: string;
  language: string;
  content: string;
}