'use client';

import { useState, useRef } from 'react';
import { Plus } from 'lucide-react';
import { useAuth, useUser } from '@clerk/nextjs';
import { supabase } from '@/lib/supabase';
import { useBoardStore } from '@/store/boardStore';
import { nextOrder } from '@/lib/utils';
import { ColumnType, Card, COLUMN_LABELS } from '@/types';

interface AddCardInputProps {
  column: ColumnType;
  boardId: string;
}

export default function AddCardInput({ column, boardId }: AddCardInputProps) {
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState('');
  const { isSignedIn, userId } = useAuth();
  const { user } = useUser();
  const { cards, addCard } = useBoardStore();
  const inputRef = useRef<HTMLInputElement>(null);

  const handleOpen = () => {
    setAdding(true);
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const handleAdd = async () => {
    const trimmed = title.trim();
    if (!trimmed || !userId) return;

    const colCards = cards.filter((c) => c.column === column);
    const order = nextOrder(colCards.map((c) => c.order));

    const { data } = await supabase
      .from('cards')
      .insert({
        board_id: boardId,
        column,
        title: trimmed,
        color: '#ffffff',
        created_by: userId,
        order,
        creator_name: user?.fullName ?? user?.username ?? 'Unknown',
        creator_avatar: user?.imageUrl ?? null,
      })
      .select()
      .single();

    if (data) {
      addCard(data as Card);
      await supabase.from('history').insert({
        board_id: boardId,
        user_id: userId,
        action: `Created card '${trimmed}' in ${COLUMN_LABELS[column]}`,
        entity_name: trimmed,
        from_column: null,
        to_column: column,
        user_name: user?.fullName ?? user?.username ?? 'Unknown',
        user_avatar: user?.imageUrl ?? null,
      });
    }

    setTitle('');
    setAdding(false);
  };

  const handleCancel = () => {
    setAdding(false);
    setTitle('');
  };

  if (!isSignedIn) return null;

  if (!adding) {
    return (
      <button
        onClick={handleOpen}
        className="flex items-center gap-1 text-xs text-neutral-500 dark:text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 px-1 py-1 rounded hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors w-full mt-1"
      >
        <Plus className="h-3 w-3" />
        Add a card
      </button>
    );
  }

  return (
    <div className="flex flex-col gap-1 mt-1">
      <input
        ref={inputRef}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') handleAdd();
          if (e.key === 'Escape') handleCancel();
        }}
        placeholder="Card title..."
        className="text-sm rounded border border-neutral-300 dark:border-neutral-600 px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white dark:bg-neutral-900 dark:text-white"
      />
      <div className="flex gap-1">
        <button
          onClick={handleAdd}
          className="text-xs bg-teal-600 text-white px-3 py-1.5 rounded hover:bg-teal-700 font-medium"
        >
          Add
        </button>
        <button
          onClick={handleCancel}
          className="text-xs text-neutral-500 dark:text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 px-2 py-1.5 rounded hover:bg-neutral-200 dark:hover:bg-neutral-700"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
