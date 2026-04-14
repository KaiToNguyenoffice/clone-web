export interface PaginationParams {
  /** 1-indexed page, clamped to >= 1. */
  page: number;
  /** Items per page, clamped to [1, 100]. */
  pageSize: number;
  /** Prisma `skip` computed from page/pageSize. */
  skip: number;
  /** Prisma `take` equal to pageSize. */
  take: number;
  /**
   * True when the request explicitly asked for pagination (sent `?page=`).
   * Endpoints use this to stay backward-compatible with old clients that
   * expect a raw array — they omit `?page` and get the full list, while
   * new clients opt in and get `{ data, total, page, pageSize, totalPages }`.
   */
  isPaginated: boolean;
}

const MAX_PAGE_SIZE = 100;
const DEFAULT_PAGE_SIZE = 20;

/**
 * Parse `?page=` and `?pageSize=` off a request URL. Defaults are chosen
 * for admin tables; tune per-endpoint if needed. Invalid / missing values
 * fall back to the defaults so the endpoint never 400s on bad query params.
 */
export function parsePagination(url: string): PaginationParams {
  const { searchParams } = new URL(url);
  const rawPage = searchParams.get("page");
  const rawPageSize = searchParams.get("pageSize");

  const page = Math.max(1, Number(rawPage) || 1);
  const pageSize = Math.min(
    MAX_PAGE_SIZE,
    Math.max(1, Number(rawPageSize) || DEFAULT_PAGE_SIZE)
  );

  return {
    page,
    pageSize,
    skip: (page - 1) * pageSize,
    take: pageSize,
    isPaginated: rawPage !== null,
  };
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export function paginatedResponse<T>(
  data: T[],
  total: number,
  p: PaginationParams
): PaginatedResponse<T> {
  return {
    data,
    total,
    page: p.page,
    pageSize: p.pageSize,
    totalPages: Math.max(1, Math.ceil(total / p.pageSize)),
  };
}
