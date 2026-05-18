'use client';

import { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Card as CardType } from '@/types';
import { SortableCard } from './SortableCard';

interface CancelledColumnProps {
  cards: CardType[];
}

export default function CancelledColumn({ cards }: CancelledColumnProps) {
  const [expanded, setExpanded] = useState(false);
  const { setNodeRef, isOver } = useDroppable({ id: 'cancelled' });
  const sorted = [...cards].sort((a, b) => a.order - b.order);

  if (!expanded) {
    return (
      <div
        ref={setNodeRef}
        onClick={() => setExpanded(true)}
        className={`w-10 shrink-0 rounded-lg flex flex-col items-center justify-start pt-4 cursor-pointer transition-colors ${
          isOver
            ? 'bg-red-400/40 ring-2 ring-red-400'
            : 'bg-neutral-400/30 hover:bg-neutral-400/50 dark:bg-neutral-700/50 dark:hover:bg-neutral-600/60'
        }`}
        title="Cancelled — click to expand"
        role="button"
        aria-label="Expand cancelled column"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && setExpanded(true)}
      >
        <span
          className="text-white/80 text-xs font-semibold select-none"
          style={{
            writingMode: 'vertical-rl',
            textOrientation: 'mixed',
            transform: 'rotate(180deg)',
          }}
        >
          Cancelled ({cards.length})
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-col w-64 shrink-0 max-h-full">
      <div
        className="bg-neutral-500/30 rounded-t-lg px-3 py-2 cursor-pointer hover:bg-neutral-500/40 flex items-center justify-between"
        onClick={() => setExpanded(false)}
        role="button"
        aria-label="Collapse cancelled column"
      >
        <h2 className="text-white font-semibold text-sm">
          Cancelled
          <span className="ml-2 text-white/60 font-normal">{cards.length}</span>
        </h2>
        <span className="text-white/50 text-xs">Collapse</span>
      </div>
      <div
        ref={setNodeRef}
        className={`flex-1 rounded-b-lg p-2 flex flex-col gap-2 min-h-[80px] overflow-y-auto transition-colors ${
          isOver
            ? 'bg-red-200/60 dark:bg-red-900/30 ring-2 ring-red-400'
            : 'bg-neutral-200/60 dark:bg-neutral-700/60'
        }`}
      >
        <SortableContext
          items={sorted.map((c) => c.id)}
          strategy={verticalListSortingStrategy}
        >
          {sorted.map((card) => (
            <SortableCard key={card.id} card={card} boardId={card.board_id} />
          ))}
        </SortableContext>
        {sorted.length === 0 && (
          <p className="text-neutral-400 text-xs text-center mt-4 select-none">
            No cancelled cards
          </p>
        )}
      </div>
    </div>
  );
}
