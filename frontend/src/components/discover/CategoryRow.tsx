import { useRef } from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { TMDBSearchResult } from '../../types';
import DiscoverCard from './DiscoverCard';
import { Skeleton } from '../ui/Skeleton';

interface CategoryRowProps {
  title: string;
  queryKey: string[];
  queryFn: () => Promise<{ results: TMDBSearchResult[] }>;
  mediaType?: 'movie' | 'tv';
}

export default function CategoryRow({ title, queryKey, queryFn, mediaType }: CategoryRowProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const { data, isLoading } = useQuery({
    queryKey,
    queryFn,
    staleTime: 1000 * 60 * 5,
  });

  const scroll = (direction: 'left' | 'right') => {
    if (!scrollRef.current) return;
    const amount = 320;
    scrollRef.current.scrollBy({
      left: direction === 'left' ? -amount : amount,
      behavior: 'smooth',
    });
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="group/row"
    >
      {/* Row header */}
      <div className="flex items-center justify-between mb-3 px-3 sm:px-6">
        <h2 className="text-sm font-bold text-text-primary tracking-tight">{title}</h2>
        {/* Scroll buttons: hidden on touch devices (native scroll), visible on hover for pointer devices */}
        <div className="items-center gap-1 hidden [@media(hover:hover)]:flex opacity-0 group-hover/row:opacity-100 transition-opacity">
          <button
            onClick={() => scroll('left')}
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/8 hover:bg-white/15 text-text-secondary transition-all touch-manipulation"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-3.5 h-3.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button
            onClick={() => scroll('right')}
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/8 hover:bg-white/15 text-text-secondary transition-all touch-manipulation"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-3.5 h-3.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      {/* Scroll container */}
      <div className="relative">
        {/* Left fade — hidden on mobile (first card must not be clipped) */}
        <div className="absolute left-0 top-0 bottom-0 hidden sm:block w-8 bg-gradient-to-r from-[#08080f] to-transparent z-10 pointer-events-none" />
        {/* Right fade */}
        <div className="absolute right-0 top-0 bottom-0 w-6 sm:w-8 bg-gradient-to-l from-[#08080f] to-transparent z-10 pointer-events-none" />

        <div
          ref={scrollRef}
          className="horizontal-scroll px-4 sm:px-6"
          style={{ paddingBottom: '8px' }}
        >
          {isLoading
            ? Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="shrink-0 w-28 sm:w-36">
                  <div className="poster-ratio rounded-xl overflow-hidden">
                    <Skeleton className="w-full h-full rounded-xl" />
                  </div>
                  <div className="mt-2 space-y-1.5 px-0.5">
                    <Skeleton className="h-3 w-4/5" />
                    <Skeleton className="h-2.5 w-2/5" />
                  </div>
                </div>
              ))
            : data?.results?.slice(0, 20).map((item) => (
                <DiscoverCard
                  key={item.id}
                  item={item}
                  mediaTypeProp={mediaType}
                />
              ))}
        </div>
      </div>
    </motion.section>
  );
}
