'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useUser } from '@clerk/nextjs';

export function useOnlineUsers(boardId: string | undefined) {
  const [count, setCount] = useState(0);
  const { user } = useUser();

  useEffect(() => {
    if (!boardId || !user) return;

    const channel = supabase.channel(`presence:${boardId}`, {
      config: { presence: { key: user.id } },
    });

    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        setCount(Object.keys(state).length);
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({
            user_id: user.id,
            online_at: new Date().toISOString(),
          });
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [boardId, user]);

  return count;
}
