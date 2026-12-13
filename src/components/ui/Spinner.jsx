import { LoaderCircle } from 'lucide-react';

export function PageLoader() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center" role="status">
      <LoaderCircle className="h-7 w-7 animate-spin text-emerald-600" aria-hidden="true" />
      <span className="sr-only">Loading…</span>
    </div>
  );
}
