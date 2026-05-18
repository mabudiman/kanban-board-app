export type ColumnType =
  | 'backlog'
  | 'todo'
  | 'in_progress'
  | 'review'
  | 'done'
  | 'cancelled';

export interface Board {
  id: string;
  type: 'shared' | 'private';
  owner_id: string | null;
  created_at: string;
}

export interface Card {
  id: string;
  board_id: string;
  column: ColumnType;
  title: string;
  description: string | null;
  color: string;
  created_by: string;
  created_at: string;
  order: number;
  comment_count?: number;
  creator_name?: string | null;
  creator_avatar?: string | null;
}

export interface Comment {
  id: string;
  card_id: string;
  user_id: string;
  content: string;
  created_at: string;
  user_name?: string | null;
  user_avatar?: string | null;
}

export interface HistoryEntry {
  id: string;
  board_id: string;
  user_id: string;
  action: string;
  entity_name: string;
  from_column: string | null;
  to_column: string | null;
  created_at: string;
  user_name?: string | null;
  user_avatar?: string | null;
}

export const COLUMNS: ColumnType[] = [
  'backlog',
  'todo',
  'in_progress',
  'review',
  'done',
];

export const COLUMN_LABELS: Record<ColumnType, string> = {
  backlog: 'Backlog',
  todo: 'To Do',
  in_progress: 'In Progress',
  review: 'Review',
  done: 'Done',
  cancelled: 'Cancelled',
};
