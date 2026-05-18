'use client';

import { useTransition } from 'react';
import { useAuth, useUser, SignInButton, SignOutButton } from '@clerk/nextjs';
import { useRouter, usePathname } from 'next/navigation';
import { ChevronDown, History, Users, Moon, Sun, Loader2 } from 'lucide-react';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface HeaderProps {
  onHistoryClick?: () => void;
  onlineCount?: number;
  boardType?: 'shared' | 'private';
}

export default function Header({
  onHistoryClick,
  onlineCount,
  boardType,
}: HeaderProps) {
  const { isSignedIn } = useAuth();
  const { user } = useUser();
  const router = useRouter();
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [isPending, startTransition] = useTransition();

  const currentBoard = pathname === '/my-board' ? 'My Board' : 'Shared Board';

  const navigate = (path: string) => {
    startTransition(() => {
      router.push(path);
    });
  };

  return (
    <>
      {/* Top progress bar during navigation */}
      {isPending && (
        <div className="fixed top-0 left-0 right-0 z-[300] h-0.5 bg-white/20 overflow-hidden">
          <div className="h-full bg-white animate-[progress_1s_ease-in-out_infinite]" />
        </div>
      )}
      <header className="flex items-center justify-between px-4 py-2 bg-black/25 backdrop-blur-sm border-b border-white/10 shrink-0">
      {/* Left: board switcher */}
      <div className="flex items-center gap-3">
        {isSignedIn ? (
          <DropdownMenu>
            <DropdownMenuTrigger
              className="flex items-center gap-1 text-white font-semibold px-3 py-1.5 rounded-md hover:bg-white/10 transition-colors text-sm disabled:opacity-60"
            >
              {isPending
                ? <Loader2 className="h-4 w-4 animate-spin" />
                : currentBoard}
              <ChevronDown className="h-4 w-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => navigate('/')}>
                Shared Board
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate('/my-board')}>
                My Board
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <span className="text-white font-semibold px-2">Shared Board</span>
        )}
      </div>

      {/* Right: online count, history, theme, user */}
      <div className="flex items-center gap-2">
        {boardType === 'shared' && (onlineCount ?? 0) > 0 && (
          <span className="flex items-center gap-1 text-white/70 text-sm">
            <Users className="h-4 w-4" />
            {onlineCount} online
          </span>
        )}

        {onHistoryClick && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onHistoryClick}
            className="text-white hover:bg-white/10 gap-1"
          >
            <History className="h-4 w-4" />
            History
          </Button>
        )}

        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="text-white hover:bg-white/10"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </Button>

        {isSignedIn ? (
          <div className="flex items-center gap-2">
            <Avatar className="h-7 w-7">
              <AvatarImage src={user?.imageUrl} />
              <AvatarFallback>{user?.firstName?.[0] ?? 'U'}</AvatarFallback>
            </Avatar>
            <span className="text-white text-sm max-w-[120px] truncate hidden sm:block">
              {user?.fullName ?? user?.username}
            </span>
            <SignOutButton>
              <Button
                variant="ghost"
                size="sm"
                className="text-white hover:bg-white/10"
              >
                Log Out
              </Button>
            </SignOutButton>
          </div>
        ) : (
          <SignInButton mode="modal">
            <Button
              variant="ghost"
              size="sm"
              className="text-white hover:bg-white/10"
            >
              Log In
            </Button>
          </SignInButton>
        )}
      </div>
    </header>
    </>
  );
}
