export type User = {
  id: number;
  username: string;
  password_hash: string;
};

export type Devotional = {
  id: number;
  verse: string;
  content: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
};