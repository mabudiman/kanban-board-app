export const dynamic = 'force-dynamic';

import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { createServerSupabase } from '@/lib/supabase-server';
import BoardView from '@/components/board/BoardView';

async function getOrCreatePrivateBoard(userId: string): Promise<string> {
  const db = createServerSupabase();
  const { data } = await db
    .from('boards')
    .select('id')
    .eq('type', 'private')
    .eq('owner_id', userId)
    .single();

  if (data) return data.id;

  const { data: created } = await db
    .from('boards')
    .insert({ type: 'private', owner_id: userId })
    .select('id')
    .single();

  return created!.id;
}

export default async function MyBoardPage() {
  const { userId } = await auth();
  if (!userId) redirect('/');

  const boardId = await getOrCreatePrivateBoard(userId);
  return <BoardView boardId={boardId} boardType="private" />;
}
