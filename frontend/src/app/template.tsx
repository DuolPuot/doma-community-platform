// Template wraps every page and runs on every navigation.
// The page-enter class applies a subtle fade+lift animation
// that makes navigation feel instant and polished.
export default function PageTemplate({ children }: { children: React.ReactNode }) {
  return (
    <div className="page-enter min-h-0 flex-1 flex flex-col">
      {children}
    </div>
  )
}
