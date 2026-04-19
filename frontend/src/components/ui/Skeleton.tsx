import React from 'react';

interface SkeletonProps {
  className?: string;
  rounded?: boolean;
  style?: React.CSSProperties;
}

export function Skeleton({ className = '', rounded = false, style }: SkeletonProps) {
  return (
    <div
      className={`skeleton ${rounded ? 'rounded-full' : 'rounded-lg'} ${className}`}
      style={style}
    />
  );
}

export function CardSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      <Skeleton className="w-full poster-ratio rounded-xl" />
      <div className="space-y-2 px-1">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
      </div>
    </div>
  );
}

export function WatchlistCardSkeleton() {
  return (
    <div className="bg-[#14141f] rounded-2xl overflow-hidden border border-white/5">
      <Skeleton className="w-full" style={{ aspectRatio: '2/3' }} />
      <div className="p-3 space-y-2">
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="h-3 w-2/5" />
      </div>
    </div>
  );
}

export function CategoryRowSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-6 w-48" />
      <div className="flex gap-4 overflow-hidden">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="shrink-0 w-36">
            <CardSkeleton />
          </div>
        ))}
      </div>
    </div>
  );
}

export function DetailModalSkeleton() {
  return (
    <div className="animate-pulse">
      <Skeleton className="w-full h-64 rounded-none" />
      <div className="p-6 space-y-4">
        <Skeleton className="h-8 w-2/3" />
        <div className="flex gap-2">
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-6 w-24 rounded-full" />
        </div>
        <Skeleton className="h-20 w-full" />
        <div className="flex gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="text-center space-y-2">
              <Skeleton className="w-14 h-14 rounded-full" />
              <Skeleton className="h-3 w-14" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
