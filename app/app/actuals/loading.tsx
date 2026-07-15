export default function Loading() {
  return (
    <main className="p-6 max-w-7xl mx-auto space-y-4 animate-pulse">
      <div className="h-8 w-48 bg-muted rounded" />
      <div className="h-4 w-80 bg-muted rounded" />
      <div className="border rounded-lg p-4 space-y-3">
        {[...Array(12)].map((_, i) => (
          <div key={i} className="h-6 bg-muted rounded" />
        ))}
      </div>
    </main>
  )
}
