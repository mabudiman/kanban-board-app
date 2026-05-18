export const dynamic = 'force-dynamic';

import { createServerSupabase } from '@/lib/supabase-server';
import BoardView from '@/components/board/BoardView';

async function getOrCreateSharedBoard(): Promise<string> {
  const db = createServerSupabase();
  const { data } = await db
    .from('boards')
    .select('id')
    .eq('type', 'shared')
    .single();

  if (data) return data.id;

  const { data: created } = await db
    .from('boards')
    .insert({ type: 'shared', owner_id: null })
    .select('id')
    .single();

  return created!.id;
}

export default async function SharedBoardPage() {
  const boardId = await getOrCreateSharedBoard();
  return <BoardView boardId={boardId} boardType="shared" />;
}
