'use client';

import { ClerkLoading, ClerkLoaded } from '@clerk/nextjs';

export default function BoardLoadingOverlay() {
  return (
    <>
      <ClerkLoading>
        <div className="fixed inset-0 bg-teal-800 flex flex-col items-center justify-center z-[200]">
          <Spinner />
          <p className="text-white/80 text-sm mt-3 font-medium">Checking session...</p>
        </div>
      </ClerkLoading>
      <ClerkLoaded>{null}</ClerkLoaded>
    </>
  );
}

export function Spinner({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const dim = size === 'sm' ? 'w-5 h-5' : size === 'lg' ? 'w-12 h-12' : 'w-8 h-8';
  const border = size === 'sm' ? 'border-2' : 'border-[3px]';
  return (
    <div
      className={`${dim} ${border} border-white/20 border-t-white rounded-full animate-spin`}
      role="status"
      aria-label="Loading"
    />
  );
}
