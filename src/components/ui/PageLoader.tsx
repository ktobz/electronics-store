export function PageLoader() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8" aria-busy="true">
      <div className="h-8 w-48 animate-pulse rounded-lg bg-mist-200" />
      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="overflow-hidden rounded-2xl border border-noir-100">
            <div className="aspect-square w-full animate-pulse bg-mist-200" />
            <div className="space-y-3 p-4">
              <div className="h-3 w-1/3 animate-pulse rounded bg-mist-200" />
              <div className="h-4 w-3/4 animate-pulse rounded bg-mist-200" />
              <div className="h-6 w-1/2 animate-pulse rounded bg-mist-200" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
