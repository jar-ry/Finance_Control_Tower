export default function Loading() {
  return (
    <main className="p-6 max-w-7xl mx-auto space-y-6 animate-pulse">
      <div className="h-8 w-64 bg-muted rounded" />
      <div className="h-4 w-96 bg-muted rounded" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="border rounded-lg p-4 space-y-2">
            <div className="h-3 w-20 bg-muted rounded" />
            <div className="h-8 w-28 bg-muted rounded" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="border rounded-lg p-4 h-72 bg-muted/30" />
        <div className="border rounded-lg p-4 h-72 bg-muted/30" />
      </div>
    </main>
  )
}
