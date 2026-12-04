export interface User {
  id: number;
  name: string;
  email: string;
  created_at?: string;
}

export interface Post {
  id: number;
  user_id: number;
  title: string;
  content: string;
  author?: User;
  created_at: string;
  updated_at: string;
}

export interface PaginationMeta {
  current_page: number;
  from: number | null;
  last_page: number;
  per_page: number;
  to: number | null;
  total: number;
}

export interface PaginationLinks {
  first: string | null;
  last: string | null;
  prev: string | null;
  next: string | null;
}

export interface PaginatedResponse<T> {
  data: T[];
  links: PaginationLinks;
  meta: PaginationMeta;
}

export interface AuthResponse {
  message: string;
  user: User;
  token: string;
}

export interface ValidationErrors {
  [field: string]: string[];
}
