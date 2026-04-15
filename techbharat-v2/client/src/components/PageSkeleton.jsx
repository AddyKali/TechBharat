import { useEffect } from 'react';
import { motion } from 'framer-motion';

/**
 * PageSkeleton — Full-page loading skeleton that mimics the homepage layout.
 * Shows while data is being fetched to prevent layout shift and provide
 * a premium loading experience.
 */
export default function PageSkeleton() {
  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      {/* Navbar skeleton */}
      <div className="h-16 flex items-center justify-between px-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="skeleton w-9 h-9 rounded-lg" />
          <div className="flex flex-col gap-1">
            <div className="skeleton w-24 h-4 rounded" />
            <div className="skeleton w-16 h-2.5 rounded" />
          </div>
        </div>
        <div className="hidden md:flex items-center gap-2">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="skeleton w-16 h-8 rounded-full" />
          ))}
        </div>
        <div className="hidden md:flex items-center gap-3">
          <div className="skeleton w-14 h-4 rounded" />
          <div className="skeleton w-32 h-10 rounded-full" />
        </div>
      </div>

      {/* Hero skeleton */}
      <div className="max-w-7xl mx-auto px-6 pt-10 pb-20">
        {/* Badge */}
        <div className="flex justify-center mb-6">
          <div className="skeleton w-64 h-9 rounded-full" />
        </div>

        {/* Headline */}
        <div className="flex flex-col items-center gap-3 mb-6">
          <div className="skeleton w-[70%] max-w-2xl h-14 rounded-xl" />
          <div className="skeleton w-[40%] max-w-xs h-14 rounded-xl" />
        </div>

        {/* Subtitle */}
        <div className="flex flex-col items-center gap-2 mb-10">
          <div className="skeleton w-[60%] max-w-lg h-5 rounded" />
          <div className="skeleton w-[50%] max-w-md h-5 rounded" />
        </div>

        {/* CTA buttons */}
        <div className="flex gap-4 justify-center mb-16">
          <div className="skeleton w-48 h-14 rounded-full" />
          <div className="skeleton w-44 h-14 rounded-full" />
        </div>

        {/* Social proof */}
        <div className="flex justify-center gap-6 mb-14">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="skeleton w-32 h-5 rounded" />
          ))}
        </div>

        {/* Video marquee skeleton */}
        <div className="flex gap-5 overflow-hidden mb-5">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="skeleton flex-shrink-0 w-[280px] h-[360px] rounded-[20px]" />
          ))}
        </div>
        <div className="flex gap-5 overflow-hidden">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="skeleton flex-shrink-0 w-[280px] h-[360px] rounded-[20px]" />
          ))}
        </div>
      </div>

      {/* Stats skeleton */}
      <div className="py-16 px-6" style={{ background: 'var(--bg-soft)' }}>
        <div className="max-w-6xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-5">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl p-6 flex flex-col items-center gap-3">
              <div className="skeleton w-12 h-12 rounded-2xl" />
              <div className="skeleton w-20 h-8 rounded" />
              <div className="skeleton w-28 h-4 rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
