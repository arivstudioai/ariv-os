export interface Task {
  id: string;
  user_id: string;
  content: string;
  priority: 'high' | 'medium' | 'low';
  status: 'pending' | 'completed';
  date: string;
  created_at: string;
}

export interface DailyLog {
  id: string;
  user_id: string;
  date: string;
  revenue_generated: number;
  notes: string;
  created_at: string;
}

export interface CategorizedTasks {
  high: string[];
  medium: string[];
  low: string[];
}
