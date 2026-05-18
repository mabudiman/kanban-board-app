'use client';

import { useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useBoardStore } from '@/store/boardStore';
import { Card } from '@/types';

export function useBoard(boardId: string | undefined) {
  const { setCards, addCard, updateCard, deleteCard } = useBoardStore();

  const fetchCards = useCallback(async () => {
    if (!boardId) return;
    const { data } = await supabase
      .from('cards')
      .select('*')
      .eq('board_id', boardId)
      .neq('column', 'cancelled')
      .order('order', { ascending: true });
    // Fetch cancelled separately so they don't get mixed in ordering
    const { data: cancelled } = await supabase
      .from('cards')
      .select('*')
      .eq('board_id', boardId)
      .eq('column', 'cancelled')
      .order('order', { ascending: true });
    setCards([...(data ?? []), ...(cancelled ?? [])] as Card[]);
  }, [boardId, setCards]);

  useEffect(() => {
    fetchCards();
  }, [fetchCards]);

  // Realtime: cards table
  useEffect(() => {
    if (!boardId) return;
    const channel = supabase
      .channel(`board-cards:${boardId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'cards',
          filter: `board_id=eq.${boardId}`,
        },
        (payload) => addCard(payload.new as Card)
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'cards',
          filter: `board_id=eq.${boardId}`,
        },
        (payload) => updateCard(payload.new.id, payload.new as Partial<Card>)
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'cards',
          filter: `board_id=eq.${boardId}`,
        },
        (payload) => deleteCard(payload.old.id)
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [boardId, addCard, updateCard, deleteCard]);

  return { refetch: fetchCards };
}
