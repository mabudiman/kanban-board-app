'use client';

import { useDroppable } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Card as CardType, COLUMN_LABELS, ColumnType } from '@/types';
import { SortableCard } from './SortableCard';
import AddCardInput from './AddCardInput';

interface ColumnProps {
  column: ColumnType;
  cards: CardType[];
  boardId: string;
}

export default function Column({ column, cards, boardId }: ColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: column });
  const sorted = [...cards].sort((a, b) => a.order - b.order);

  return (
    <div className="flex flex-col w-64 shrink-0 max-h-full">
      <div className="bg-white/15 rounded-t-lg px-3 py-2">
        <h2 className="text-white font-semibold text-sm">
          {COLUMN_LABELS[column]}
          <span className="ml-2 text-white/60 font-normal">{cards.length}</span>
        </h2>
      </div>
      <div
        ref={setNodeRef}
        className={`flex-1 bg-neutral-100 dark:bg-neutral-800 rounded-b-lg p-2 flex flex-col gap-2 min-h-[80px] overflow-y-auto transition-colors ${
          isOver ? 'bg-neutral-200 dark:bg-neutral-700' : ''
        }`}
      >
        <SortableContext
          items={sorted.map((c) => c.id)}
          strategy={verticalListSortingStrategy}
        >
          {sorted.map((card) => (
            <SortableCard key={card.id} card={card} boardId={boardId} />
          ))}
        </SortableContext>
        {sorted.length === 0 && (
          <p className="text-neutral-400 dark:text-neutral-500 text-xs text-center mt-4 select-none">
            Drop cards here
          </p>
        )}
        <AddCardInput column={column} boardId={boardId} />
      </div>
    </div>
  );
}
