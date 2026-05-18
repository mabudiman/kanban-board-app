export default function BoardSkeleton() {
  return (
    <div className="flex flex-col h-screen bg-teal-700 dark:bg-teal-900 animate-pulse">
      {/* Header skeleton */}
      <div className="h-[44px] bg-black/25 shrink-0 flex items-center px-4 gap-3 border-b border-white/10">
        <div className="w-28 h-6 bg-white/20 rounded-md" />
        <div className="flex-1" />
        <div className="w-20 h-6 bg-white/20 rounded-md" />
        <div className="w-8 h-8 bg-white/20 rounded-full" />
        <div className="w-16 h-6 bg-white/20 rounded-md" />
      </div>

      {/* Columns skeleton */}
      <div className="flex gap-3 p-4 flex-1 overflow-hidden">
        {['Backlog', 'To Do', 'In Progress', 'Review', 'Done'].map((col) => (
          <div key={col} className="flex flex-col w-64 shrink-0">
            {/* Column header */}
            <div className="bg-white/15 rounded-t-lg px-3 py-2">
              <div className="w-20 h-4 bg-white/30 rounded" />
            </div>
            {/* Column body */}
            <div className="bg-neutral-100/80 dark:bg-neutral-800/80 rounded-b-lg p-2 flex flex-col gap-2 flex-1">
              {[...Array(col === 'Backlog' ? 2 : col === 'To Do' ? 3 : 1)].map((_, i) => (
                <div
                  key={i}
                  className="bg-white dark:bg-neutral-700 rounded-lg p-3 shadow-sm"
                  style={{ opacity: 1 - i * 0.15 }}
                >
                  <div className="h-4 bg-neutral-200 dark:bg-neutral-600 rounded w-3/4 mb-2" />
                  <div className="h-3 bg-neutral-100 dark:bg-neutral-600/60 rounded w-1/2" />
                </div>
              ))}
            </div>
          </div>
        ))}
        {/* Cancelled strip */}
        <div className="w-10 shrink-0 rounded-lg bg-neutral-400/30 dark:bg-neutral-700/50" />
      </div>
    </div>
  );
}
