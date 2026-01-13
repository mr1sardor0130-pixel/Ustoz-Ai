export interface Message {
  id: string;
  role: 'user' | 'bot';
  content: string;
}

export interface ChatState {
  messages: Message[];
  isLoading: boolean;
}