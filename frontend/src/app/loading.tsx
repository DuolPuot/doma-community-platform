export default function Loading() {
  return (
    <div className="wrap py-12" role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">Loading page content</span>
      <div className="mb-8 h-8 w-56 animate-pulse rounded-lg bg-slate-200" />
      <div className="mb-10 h-4 max-w-2xl animate-pulse rounded bg-slate-200" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div key={item} className="overflow-hidden rounded-2xl border border-slate-100 bg-white">
            <div className="h-40 animate-pulse bg-slate-200" />
            <div className="space-y-3 p-5">
              <div className="h-4 w-3/4 animate-pulse rounded bg-slate-200" />
              <div className="h-3 w-full animate-pulse rounded bg-slate-100" />
              <div className="h-3 w-2/3 animate-pulse rounded bg-slate-100" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
