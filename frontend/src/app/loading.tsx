// Global loading UI — shown during page transitions via Next.js Suspense
export default function Loading() {
  return (
    <div className="wrap py-14 animate-fade-in" role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">Loading…</span>

      {/* Page title skeleton */}
      <div className="mb-3 skeleton h-4 w-28 rounded-full" />
      <div className="mb-2 skeleton h-9 w-72 rounded-xl" />
      <div className="mb-10 skeleton h-4 max-w-md rounded-lg" />

      {/* Content card skeletons */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="rounded-2xl border border-slate-100 bg-white overflow-hidden shadow-card"
            style={{ animationDelay: `${i * 40}ms` }}>
            <div className="skeleton h-44 rounded-none" />
            <div className="p-5 space-y-3">
              <div className="skeleton h-4 w-3/4 rounded-lg" />
              <div className="skeleton h-3 w-full rounded-lg" />
              <div className="skeleton h-3 w-2/3 rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
