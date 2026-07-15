export default function Loading() {
  return (
    <main className="p-6 max-w-7xl mx-auto space-y-4 animate-pulse">
      <div className="h-8 w-48 bg-muted rounded" />
      <div className="h-4 w-80 bg-muted rounded" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="border rounded-lg p-5 space-y-3">
            <div className="h-5 w-32 bg-muted rounded" />
            <div className="h-3 w-48 bg-muted rounded" />
            <div className="h-4 w-24 bg-muted rounded mt-4" />
          </div>
        ))}
      </div>
    </main>
  )
}
