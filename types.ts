
export interface User {
  name: string;
  email: string;
  photo?: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  lastModified: number;
  tags: string[];
}

export interface Task {
  id: string;
  title: string;
  deadline: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
  image?: string;
}

export enum AppTab {
  CHAT = 'chat',
  NOTES = 'notes',
  TASKS = 'tasks',
  SCAN = 'scan'
}
