export type Priority = 'high' | 'medium' | 'low';

export type ColumnId = 'backlog' | 'in-progress' | 'review' | 'completed';

export interface Task {
  id: string;
  title: string;
  description: string;
  assignee: string;
  priority: Priority;
  tags: string[];
  columnId: ColumnId;
  createdAt: string;
}

export interface Column {
  id: ColumnId;
  title: string;
  color: string;
}
