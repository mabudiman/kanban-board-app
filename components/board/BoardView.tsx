'use client';

import { useState } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
} from '@dnd-kit/core';
import { useBoard } from '@/hooks/useBoard';
import { useBoardStore } from '@/store/boardStore';
import { supabase } from '@/lib/supabase';
import { useAuth, useUser } from '@clerk/nextjs';
import Column from './Column';
import CancelledColumn from './CancelledColumn';
import Header from '../layout/Header';
import HistoryModal from './HistoryModal';
import { Card } from './Card';
import { useOnlineUsers } from '@/hooks/useOnlineUsers';
import { COLUMNS, COLUMN_LABELS, ColumnType, Card as CardType } from '@/types';

interface BoardViewProps {
  boardId: string;
  boardType: 'shared' | 'private';
}

export default function BoardView({ boardId, boardType }: BoardViewProps) {
  const { cards, moveCard } = useBoardStore();
  const { userId } = useAuth();
  const { user } = useUser();
  const [activeCard, setActiveCard] = useState<CardType | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const onlineCount = useOnlineUsers(
    boardType === 'shared' ? boardId : undefined
  );

  useBoard(boardId);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const card = cards.find((c) => c.id === event.active.id);
    setActiveCard(card ?? null);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    setActiveCard(null);
    const { active, over } = event;
    if (!over || !userId) return;

    const draggedCard = cards.find((c) => c.id === active.id);
    if (!draggedCard) return;

    let targetColumn: ColumnType;
    let targetOrder: number;

    const overCard = cards.find((c) => c.id === over.id);
    if (overCard) {
      targetColumn = overCard.column;
      targetOrder = overCard.order;
    } else {
      targetColumn = over.id as ColumnType;
      const colCards = cards.filter((c) => c.column === targetColumn);
      targetOrder =
        colCards.length > 0
          ? Math.max(...colCards.map((c) => c.order)) + 1000
          : 1000;
    }

    if (
      draggedCard.column === targetColumn &&
      draggedCard.order === targetOrder
    )
      return;

    const fromColumn = draggedCard.column;
    moveCard(draggedCard.id, targetColumn, targetOrder);

    await supabase
      .from('cards')
      .update({ column: targetColumn, order: targetOrder })
      .eq('id', draggedCard.id);

    const fromLabel = COLUMN_LABELS[fromColumn];
    const toLabel = COLUMN_LABELS[targetColumn];
    const action =
      targetColumn === 'cancelled'
        ? `Deleted card '${draggedCard.title}' (moved to Cancelled)`
        : fromColumn === 'cancelled'
        ? `Restored card '${draggedCard.title}' to ${toLabel}`
        : `Moved card '${draggedCard.title}' from ${fromLabel} → ${toLabel}`;

    await supabase.from('history').insert({
      board_id: boardId,
      user_id: userId,
      action,
      entity_name: draggedCard.title,
      from_column: fromColumn,
      to_column: targetColumn,
      user_name: user?.fullName ?? user?.username ?? 'Unknown',
      user_avatar: user?.imageUrl ?? null,
    });
  };

  return (
    <div className="flex flex-col h-screen bg-teal-700 dark:bg-teal-900">
      <Header
        onHistoryClick={() => setHistoryOpen(true)}
        onlineCount={onlineCount}
        boardType={boardType}
      />
      <div className="flex-1 overflow-x-auto overflow-y-hidden">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="flex gap-3 p-4 h-full items-start min-w-max">
            {COLUMNS.map((col) => (
              <Column
                key={col}
                column={col}
                boardId={boardId}
                cards={cards.filter((c) => c.column === col)}
              />
            ))}
            <CancelledColumn
              cards={cards.filter((c) => c.column === 'cancelled')}
            />
          </div>
          <DragOverlay>
            {activeCard && <Card card={activeCard} isDragging />}
          </DragOverlay>
        </DndContext>
      </div>

      {historyOpen && (
        <HistoryModal
          boardId={boardId}
          onClose={() => setHistoryOpen(false)}
        />
      )}
    </div>
  );
}
