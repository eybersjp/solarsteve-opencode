import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

interface SearchInputProps {
  placeholder?: string;
  basePath: string;
  currentSearch?: string;
}

export function SearchInput({
  placeholder = "Search...",
  basePath,
  currentSearch,
}: SearchInputProps) {
  return (
    <form action={basePath} method="GET" className="flex items-center gap-2">
      <div className="relative flex-1 max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          name="search"
          placeholder={placeholder}
          defaultValue={currentSearch || ""}
          className="pl-9"
          aria-label={placeholder}
        />
      </div>
      <button
        type="submit"
        className="px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
      >
        Search
      </button>
      {currentSearch && (
        <a
          href={basePath}
          className="px-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          Clear
        </a>
      )}
    </form>
  );
}
