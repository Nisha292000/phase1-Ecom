'use client';

import React, { useState, useEffect, useRef } from 'react';
import { ImageOff, Loader2 } from 'lucide-react';

/**
 * CommonImage - Universal Image component with built-in instant loading state,
 * shimmer skeleton, loader spinner, error fallback, and smooth fade-in.
 */
export default function CommonImage({
  src,
  alt = 'Image',
  className = '',
  wrapperClassName = '',
  aspectRatio,
  objectFit = 'contain',
  priority = false,
  fallbackSrc,
  showSpinner = true,
  onClick,
  fill = false,
  sizes,
  quality,
  unoptimized,
  placeholder,
  blurDataURL,
  ...rest
}) {
  const [loadedSrc, setLoadedSrc] = useState(null);
  const [isError, setIsError] = useState(false);
  const imgRef = useRef(null);

  // Instant zero-millisecond loading check:
  // If src exists and has not yet completed loading, show loader immediately on frame 1
  const isLoading = Boolean(src) && loadedSrc !== src;

  // Reset error state whenever src changes
  useEffect(() => {
    setIsError(false);
    if (!src) {
      setLoadedSrc(null);
      return;
    }

    // Fast-path: if cached in browser memory on mount
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setLoadedSrc(src);
    }
  }, [src]);

  const handleLoad = () => {
    setLoadedSrc(src);
    setIsError(false);
  };

  const handleError = () => {
    setLoadedSrc(src);
    setIsError(true);
  };

  const objectFitClass =
    objectFit === 'cover'
      ? 'object-cover'
      : objectFit === 'fill'
      ? 'object-fill'
      : 'object-contain';

  return (
    <div
      className={`relative overflow-hidden bg-slate-100/80 ${fill ? 'w-full h-full' : ''} ${wrapperClassName}`}
      style={aspectRatio ? { aspectRatio } : undefined}
      onClick={onClick}
    >
      {/* 1. Shimmer Skeleton & Loader Spinner (Active from Frame 1) */}
      {isLoading && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-100/90 transition-opacity duration-200">
          {/* Subtle animated shimmer background */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/60 to-transparent -translate-x-full animate-[shimmer_1.2s_infinite]" />
          
          {showSpinner && (
            <div className="relative z-10 flex flex-col items-center justify-center gap-1.5 p-2 text-slate-400">
              <Loader2 className="w-5 h-5 sm:w-6 sm:h-6 animate-spin text-blue-600" />
            </div>
          )}
        </div>
      )}

      {/* 2. Error Fallback state */}
      {isError ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-50 text-slate-400 p-2 text-center select-none">
          <ImageOff className="w-6 h-6 stroke-[1.5] text-slate-300" />
          <span className="text-[10px] mt-1 font-medium text-slate-400">Image unavailable</span>
        </div>
      ) : (
        /* 3. Rendered Image with smooth reveal */
        <img
          ref={imgRef}
          key={src}
          src={src || fallbackSrc}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding={priority ? 'sync' : 'async'}
          onLoad={handleLoad}
          onError={handleError}
          className={`w-full h-full ${objectFitClass} select-none transition-all duration-300 ${
            isLoading ? 'opacity-0 scale-[0.98]' : 'opacity-100 scale-100'
          } ${className}`}
          {...rest}
        />
      )}
    </div>
  );
}
