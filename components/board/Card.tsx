'use client';

import { useState } from 'react';
import { MessageSquare, GripVertical } from 'lucide-react';
import { Card as CardType } from '@/types';
import { formatTimestamp } from '@/lib/utils';
import CardModal from './CardModal';

interface CardProps {
  card: CardType;
  isDragging?: boolean;
  dragHandleProps?: React.HTMLAttributes<HTMLElement>;
  boardId?: string;
}

export function Card({ card, isDragging, dragHandleProps, boardId }: CardProps) {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <div
        className={`relative rounded-lg shadow-sm cursor-pointer group transition-shadow hover:shadow-md ${
          isDragging ? 'shadow-xl ring-2 ring-white/50 rotate-1' : ''
        }`}
        style={{ backgroundColor: card.color || '#ffffff' }}
        onClick={() => !isDragging && setModalOpen(true)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && setModalOpen(true)}
        aria-label={`Open card: ${card.title}`}
      >
        {/* Drag handle */}
        <div
          className="absolute top-2 right-2 opacity-0 group-hover:opacity-60 transition-opacity cursor-grab active:cursor-grabbing text-gray-500"
          onClick={(e) => e.stopPropagation()}
          {...dragHandleProps}
          aria-label="Drag card"
        >
          <GripVertical className="h-4 w-4" />
        </div>

        <div className="p-3">
          <p className="font-medium text-sm text-gray-900 pr-6 leading-snug break-words">
            {card.title}
          </p>
          <div className="mt-2 flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1 text-xs text-gray-500">
              {card.creator_avatar && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={card.creator_avatar}
                  alt={card.creator_name ?? ''}
                  className="w-4 h-4 rounded-full"
                />
              )}
              <span className="max-w-[80px] truncate">{card.creator_name}</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-500">
              {(card.comment_count ?? 0) > 0 && (
                <span className="flex items-center gap-0.5">
                  <MessageSquare className="h-3 w-3" />
                  {card.comment_count}
                </span>
              )}
              <span className="text-[10px]">{formatTimestamp(card.created_at)}</span>
            </div>
          </div>
        </div>
      </div>

      {modalOpen && boardId && (
        <CardModal
          card={card}
          boardId={boardId}
          onClose={() => setModalOpen(false)}
        />
      )}
    </>
  );
}
