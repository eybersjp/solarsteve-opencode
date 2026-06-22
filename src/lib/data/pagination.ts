export interface PaginatedResult<T> {
  data: T[];
  count: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface PaginationParams {
  page?: number;
  pageSize?: number;
  search?: string;
}

export function calculateRange(page: number, pageSize: number) {
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  return { from, to };
}

export function parsePaginationParams(params: {
  page?: string;
  pageSize?: string;
  search?: string;
}): PaginationParams {
  return {
    page: params.page ? Math.max(1, parseInt(params.page)) : 1,
    pageSize: params.pageSize ? Math.max(1, Math.min(100, parseInt(params.pageSize))) : 20,
    search: params.search || undefined,
  };
}
