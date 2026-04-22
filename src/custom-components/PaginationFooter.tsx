import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MetaData } from '@/types/UniversalType';

interface PaginationFooterProps {
  isLoading: boolean;
  meta: MetaData | null;
  page: number;
  limit: number;
  onPrev: () => void;
  onNext: () => void;
}

export default function PaginationFooter({
  isLoading,
  meta,
  page,
  limit,
  onPrev,
  onNext,
}: PaginationFooterProps) {
  if (isLoading || !meta || (meta.totalPages && meta.totalPages <= 0)) return null;

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-4 border-t border-slate-100 bg-white shadow-sm rounded-b-xl border-x">
      <span className="text-sm text-slate-500 text-center sm:text-left">
        Showing <span className="font-medium text-slate-900">{(page - 1) * limit + 1}</span> to{' '}
        <span className="font-medium text-slate-900">
          {Math.min(page * limit, meta.totalCount || 0)}
        </span>{' '}
        of <span className="font-medium text-slate-900">{meta.totalCount}</span> results
      </span>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={onPrev}
          disabled={page === 1 || isLoading}
          className="h-8 px-3 text-slate-600"
        >
          <ChevronLeft className="h-4 w-4 mr-1" /> Prev
        </Button>
        <div className="text-sm font-medium text-slate-700 px-2">
          Page {page} of {meta.totalPages}
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={onNext}
          disabled={(meta.totalPages !== undefined && page >= meta.totalPages) || isLoading}
          className="h-8 px-3 text-slate-600"
        >
          Next <ChevronRight className="h-4 w-4 ml-1" />
        </Button>
      </div>
    </div>
  );
}
