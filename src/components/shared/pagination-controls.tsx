import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationControlsProps {
  currentPage: number;
  totalPages: number;
  basePath: string;
  search?: string;
}

export function PaginationControls({
  currentPage,
  totalPages,
  basePath,
  search,
}: PaginationControlsProps) {
  if (totalPages <= 1) return null;

  function href(page: number) {
    const params = new URLSearchParams();
    params.set("page", String(page));
    if (search) params.set("search", search);
    return `${basePath}?${params.toString()}`;
  }

  return (
    <div className="flex items-center justify-between">
      <p className="text-sm text-muted-foreground">
        Page {currentPage} of {totalPages}
      </p>
      <div className="flex items-center gap-2">
        {currentPage > 1 ? (
          <a
            href={href(currentPage - 1)}
            className="inline-flex items-center justify-center px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm"
          >
            <ChevronLeft className="h-4 w-4" />
          </a>
        ) : (
          <span className="inline-flex items-center justify-center px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-300">
            <ChevronLeft className="h-4 w-4" />
          </span>
        )}
        {currentPage < totalPages ? (
          <a
            href={href(currentPage + 1)}
            className="inline-flex items-center justify-center px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm"
          >
            <ChevronRight className="h-4 w-4" />
          </a>
        ) : (
          <span className="inline-flex items-center justify-center px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-300">
            <ChevronRight className="h-4 w-4" />
          </span>
        )}
      </div>
    </div>
  );
}
