'use client';

import { useState, useCallback, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { HistoryEntry } from '@/types';

const PAGE_SIZE = 20;

export function useHistory(boardId: string | undefined) {
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const pageRef = useRef(0);

  const fetchPage = useCallback(
    async (pageNum: number, replace = false) => {
      if (!boardId) return;
      setLoading(true);
      const { data } = await supabase
        .from('history')
        .select('*')
        .eq('board_id', boardId)
        .order('created_at', { ascending: false })
        .range(pageNum * PAGE_SIZE, (pageNum + 1) * PAGE_SIZE - 1);

      if (data) {
        setEntries((prev) => (replace ? (data as HistoryEntry[]) : [...prev, ...(data as HistoryEntry[])]));
        setHasMore(data.length === PAGE_SIZE);
        pageRef.current = pageNum;
      }
      setLoading(false);
    },
    [boardId]
  );

  const fetchMore = useCallback(() => {
    if (!loading && hasMore) fetchPage(pageRef.current + 1);
  }, [loading, hasMore, fetchPage]);

  const refresh = useCallback(() => {
    pageRef.current = 0;
    fetchPage(0, true);
  }, [fetchPage]);

  return { entries, hasMore, loading, fetchMore, refresh };
}
