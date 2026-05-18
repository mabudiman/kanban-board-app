'use client';

import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { useHistory } from '@/hooks/useHistory';
import { formatTimestamp } from '@/lib/utils';

interface HistoryModalProps {
  boardId: string;
  onClose: () => void;
}

export default function HistoryModal({ boardId, onClose }: HistoryModalProps) {
  const { entries, hasMore, loading, fetchMore, refresh } =
    useHistory(boardId);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Infinite scroll via IntersectionObserver
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading) fetchMore();
      },
      { threshold: 0.1 }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, loading, fetchMore]);

  return (
    <div
      className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white dark:bg-neutral-900 rounded-xl shadow-2xl w-full max-w-md max-h-[80vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-200 dark:border-neutral-700 shrink-0">
          <h2 className="font-semibold text-gray-900 dark:text-white">
            Board History
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
            aria-label="Close history"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 p-4">
          {entries.length === 0 && !loading && (
            <p className="text-sm text-gray-400 text-center py-8">
              No activity yet
            </p>
          )}

          <div className="space-y-4">
            {entries.map((entry) => (
              <div key={entry.id} className="flex gap-3">
                {entry.user_avatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={entry.user_avatar}
                    className="w-7 h-7 rounded-full shrink-0 mt-0.5"
                    alt=""
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-neutral-300 dark:bg-neutral-600 shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    <span className="font-medium text-gray-700 dark:text-gray-300">
                      {entry.user_name ?? 'Unknown'}
                    </span>
                    {' · '}
                    {formatTimestamp(entry.created_at)}
                  </div>
                  <p className="text-sm text-gray-700 dark:text-gray-300 mt-0.5">
                    {entry.action}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div ref={sentinelRef} className="h-1 mt-2" />

          {loading && (
            <p className="text-xs text-gray-400 text-center py-2">
              Loading...
            </p>
          )}

          {!hasMore && entries.length > 0 && (
            <p className="text-xs text-gray-300 dark:text-gray-600 text-center py-2">
              — End of history —
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
