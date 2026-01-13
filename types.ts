
export type TabType = 'chats' | 'tasks' | 'team' | 'notifications';

export interface User {
  id: string;
  name: string;
  avatar: string;
  status: 'online' | 'offline' | 'busy';
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: Date;
  type: 'text' | 'image' | 'video';
  mediaUrl?: string;
}

export interface ChatGroup {
  id: string;
  name: string;
  memberIds: string[];
  lastMessage?: string;
  lastActive: Date;
  isGroup: boolean;
  createdBy: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  dueTime: string;
  assignedToIds: string[];
  status: 'pending' | 'completed';
  progress: number; // 0 to 100
  createdBy: string;
}
