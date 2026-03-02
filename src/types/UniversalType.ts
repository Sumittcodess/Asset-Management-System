export interface MetaData {
  page?: number;
  limit?: number;
  totalCount?: number;
  total_count?: number; 
  total?: number;
  totalPages?: number;
  total_pages?: number; 
}

export interface ActionResponse<T = undefined> {
  success: boolean;
  message?: string;
  data?: T;
}