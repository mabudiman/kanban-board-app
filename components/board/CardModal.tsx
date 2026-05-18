'use client';

import { useState, useEffect } from 'react';
import { X, Trash2 } from 'lucide-react';
import { useAuth, useUser } from '@clerk/nextjs';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import { useBoardStore } from '@/store/boardStore';
import { Card, Comment, COLUMN_LABELS } from '@/types';
import { formatTimestamp, nextOrder } from '@/lib/utils';

interface CardModalProps {
  card: Card;
  boardId: string;
  onClose: () => void;
}

export default function CardModal({ card, boardId, onClose }: CardModalProps) {
  const { userId } = useAuth();
  const { user } = useUser();
  const { updateCard, moveCard, cards } = useBoardStore();

  const [title, setTitle] = useState(card.title);
  const [description, setDescription] = useState(card.description ?? '');
  const [color, setColor] = useState(card.color || '#ffffff');
  const [hexInput, setHexInput] = useState(card.color || '#ffffff');
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [deletingCommentId, setDeletingCommentId] = useState<string | null>(null);

  useEffect(() => {
    supabase
      .from('comments')
      .select('*')
      .eq('card_id', card.id)
      .order('created_at', { ascending: true })
      .then(({ data }) => {
        if (data) setComments(data as Comment[]);
      });
  }, [card.id]);

  const insertHistory = async (action: string) => {
    if (!userId) return;
    await supabase.from('history').insert({
      board_id: boardId,
      user_id: userId,
      action,
      entity_name: card.title,
      from_column: null,
      to_column: null,
      user_name: user?.fullName ?? user?.username ?? 'Unknown',
      user_avatar: user?.imageUrl ?? null,
    });
  };

  const saveTitle = async () => {
    const trimmed = title.trim() || card.title;
    if (trimmed === card.title) return;
    setTitle(trimmed);
    updateCard(card.id, { title: trimmed });
    const { error } = await supabase
      .from('cards')
      .update({ title: trimmed })
      .eq('id', card.id);
    if (error) {
      toast.error('Failed to save title');
      return;
    }
    await insertHistory(`Renamed card to '${trimmed}'`);
  };

  const saveDescription = async () => {
    if (description === (card.description ?? '')) return;
    updateCard(card.id, { description });
    const { error } = await supabase
      .from('cards')
      .update({ description })
      .eq('id', card.id);
    if (error) {
      toast.error('Failed to save description');
      return;
    }
    await insertHistory(`Updated description of card '${card.title}'`);
  };

  const saveColor = async (newColor: string) => {
    if (newColor === card.color) return;
    setColor(newColor);
    setHexInput(newColor);
    updateCard(card.id, { color: newColor });
    const { error } = await supabase
      .from('cards')
      .update({ color: newColor })
      .eq('id', card.id);
    if (error) {
      toast.error('Failed to save color');
      return;
    }
    await insertHistory(`Changed color of card '${card.title}'`);
  };

  const handleDelete = async () => {
    if (!userId) return;
    const cancelledCards = cards.filter((c) => c.column === 'cancelled');
    const order = nextOrder(cancelledCards.map((c) => c.order));
    moveCard(card.id, 'cancelled', order);
    await supabase
      .from('cards')
      .update({ column: 'cancelled', order })
      .eq('id', card.id);
    if (userId) {
      await supabase.from('history').insert({
        board_id: boardId,
        user_id: userId,
        action: `Deleted card '${card.title}' (moved to Cancelled)`,
        entity_name: card.title,
        from_column: card.column,
        to_column: 'cancelled',
        user_name: user?.fullName ?? user?.username ?? 'Unknown',
        user_avatar: user?.imageUrl ?? null,
      });
    }
    onClose();
  };

  const addComment = async () => {
    const trimmed = newComment.trim();
    if (!trimmed || !userId) return;

    const { data, error } = await supabase
      .from('comments')
      .insert({
        card_id: card.id,
        user_id: userId,
        content: trimmed,
        user_name: user?.fullName ?? user?.username ?? 'Unknown',
        user_avatar: user?.imageUrl ?? null,
      })
      .select()
      .single();

    if (error) {
      toast.error('Failed to post comment');
      return;
    }
    if (data) {
      setComments((prev) => [...prev, data as Comment]);
      updateCard(card.id, { comment_count: (card.comment_count ?? 0) + 1 });
      await insertHistory(`Added a comment on card '${card.title}'`);
    }
    setNewComment('');
  };

  const deleteComment = async (commentId: string) => {
    if (!userId) return;
    setComments((prev) => prev.filter((c) => c.id !== commentId));
    updateCard(card.id, {
      comment_count: Math.max((card.comment_count ?? 1) - 1, 0),
    });
    await supabase.from('comments').delete().eq('id', commentId);
    await insertHistory(`Deleted a comment on card '${card.title}'`);
    setDeletingCommentId(null);
  };

  const handleHexBlur = () => {
    if (/^#[0-9A-Fa-f]{6}$/.test(hexInput)) {
      saveColor(hexInput);
    } else {
      setHexInput(color);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white dark:bg-neutral-900 rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden">
        {/* Color strip */}
        <div className="h-2 rounded-t-xl shrink-0" style={{ backgroundColor: color }} />

        {/* Title */}
        <div className="flex items-start gap-2 px-4 pt-3 pb-2 shrink-0">
          <textarea
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={saveTitle}
            rows={1}
            className="text-lg font-semibold text-gray-900 dark:text-white resize-none flex-1 bg-transparent focus:outline-none focus:ring-1 focus:ring-teal-500 rounded px-1 -mx-1"
            aria-label="Card title"
          />
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 shrink-0 mt-1"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto flex-1 px-4 pb-4 space-y-4">
          {/* Column indicator */}
          <p className="text-xs text-gray-400">
            In <span className="font-medium text-gray-500">{COLUMN_LABELS[card.column]}</span>
          </p>

          {/* Description */}
          <div>
            <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onBlur={saveDescription}
              placeholder="Add a description..."
              rows={3}
              className="mt-1 w-full text-sm text-gray-700 dark:text-gray-300 bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-lg px-3 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          {/* Color picker */}
          <div>
            <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
              Color
            </label>
            <div className="mt-1 flex items-center gap-2">
              <input
                type="color"
                value={color}
                onChange={(e) => {
                  setColor(e.target.value);
                  setHexInput(e.target.value);
                }}
                onBlur={(e) => saveColor(e.target.value)}
                className="h-8 w-8 rounded cursor-pointer border border-neutral-300 dark:border-neutral-600 p-0.5 bg-white dark:bg-neutral-800"
                aria-label="Pick color"
              />
              <input
                type="text"
                value={hexInput}
                onChange={(e) => setHexInput(e.target.value)}
                onBlur={handleHexBlur}
                placeholder="#ffffff"
                maxLength={7}
                className="text-sm w-24 border border-neutral-300 dark:border-neutral-600 rounded px-2 py-1 bg-white dark:bg-neutral-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                aria-label="Hex color value"
              />
            </div>
          </div>

          {/* Meta info */}
          <div className="text-xs text-gray-400 space-y-0.5">
            <div className="flex items-center gap-1.5">
              <span>Created by</span>
              {card.creator_avatar && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={card.creator_avatar}
                  className="w-4 h-4 rounded-full"
                  alt=""
                />
              )}
              <span className="font-medium text-gray-500">
                {card.creator_name ?? 'Unknown'}
              </span>
            </div>
            <div>on {formatTimestamp(card.created_at)}</div>
          </div>

          {/* Delete */}
          {userId && (
            <div>
              {deleteConfirm ? (
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-gray-600 dark:text-gray-400">
                    Move to Cancelled?
                  </span>
                  <button
                    onClick={handleDelete}
                    className="text-red-600 font-semibold hover:underline"
                  >
                    Confirm
                  </button>
                  <button
                    onClick={() => setDeleteConfirm(false)}
                    className="text-gray-400 hover:underline"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setDeleteConfirm(true)}
                  className="flex items-center gap-1 text-sm text-red-400 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete card
                </button>
              )}
            </div>
          )}

          {/* Comments */}
          <div>
            <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
              Comments ({comments.length})
            </label>
            <div className="mt-2 space-y-3">
              {comments.map((comment) => (
                <div key={comment.id} className="flex gap-2 text-sm">
                  {comment.user_avatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={comment.user_avatar}
                      className="w-6 h-6 rounded-full shrink-0 mt-0.5"
                      alt=""
                    />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-neutral-300 shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1 bg-neutral-50 dark:bg-neutral-800 rounded-lg px-3 py-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-xs text-gray-700 dark:text-gray-200">
                        {comment.user_name ?? 'Unknown'}
                      </span>
                      <span className="text-[10px] text-gray-400 shrink-0">
                        {formatTimestamp(comment.created_at)}
                      </span>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 mt-1 text-sm break-words">
                      {comment.content}
                    </p>
                    {comment.user_id === userId && (
                      <div className="mt-1.5">
                        {deletingCommentId === comment.id ? (
                          <div className="flex items-center gap-2 text-xs">
                            <span className="text-gray-500">Delete?</span>
                            <button
                              onClick={() => deleteComment(comment.id)}
                              className="text-red-500 font-semibold hover:underline"
                            >
                              Yes
                            </button>
                            <button
                              onClick={() => setDeletingCommentId(null)}
                              className="text-gray-400 hover:underline"
                            >
                              No
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setDeletingCommentId(comment.id)}
                            className="text-xs text-gray-400 hover:text-red-500"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {userId && (
              <div className="mt-3 flex gap-2">
                <input
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      addComment();
                    }
                  }}
                  placeholder="Add a comment..."
                  className="flex-1 text-sm border border-neutral-300 dark:border-neutral-600 rounded-lg px-3 py-2 bg-white dark:bg-neutral-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
                <button
                  onClick={addComment}
                  className="text-sm bg-teal-600 text-white px-3 py-2 rounded-lg hover:bg-teal-700 font-medium shrink-0"
                >
                  Post
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
