export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  type?: 'text' | 'code' | 'error';
}

export interface ChatState {
  messages: Message[];
  isStreaming: boolean;
  chatStarted: boolean;
  showChat: boolean;
  input: string;
  aborted: boolean;
}

export interface StreamingOptions {
  onStart?: () => void;
  onChunk?: (chunk: string) => void;
  onComplete?: (content: string) => void;
  onError?: (error: Error) => void;
}
