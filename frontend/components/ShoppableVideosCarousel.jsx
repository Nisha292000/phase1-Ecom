'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  ExternalLink,
  Video,
  X,
} from 'lucide-react';
import Container from './Container';

export default function ShoppableVideosCarousel({ videos = [] }) {
  const sliderRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [isPaused, setIsPaused] = useState(false);

  // Active modal video for full-screen reel view
  const [activeModalVideo, setActiveModalVideo] = useState(null);

  const checkScroll = useCallback(() => {
    if (!sliderRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = sliderRef.current;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 10);
  }, []);

  // Smooth Auto-Scroll Effect
  useEffect(() => {
    if (!videos || videos.length <= 1 || isPaused || Boolean(activeModalVideo)) {
      return;
    }

    const interval = setInterval(() => {
      if (!sliderRef.current) return;
      const { scrollLeft, scrollWidth, clientWidth } = sliderRef.current;
      const maxScroll = scrollWidth - clientWidth;
      const step = Math.min(270, clientWidth * 0.85);

      if (scrollLeft + step >= maxScroll - 15) {
        // Smoothly loop back to start when reaching the end
        sliderRef.current.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        sliderRef.current.scrollBy({ left: step, behavior: 'smooth' });
      }
      setTimeout(checkScroll, 400);
    }, 3200);

    return () => clearInterval(interval);
  }, [videos, isPaused, activeModalVideo, checkScroll]);

  if (!videos || videos.length === 0) {
    return null;
  }

  const handleManualScroll = (direction) => {
    if (!sliderRef.current) return;
    const scrollAmount = Math.max(sliderRef.current.clientWidth * 0.75, 260);
    sliderRef.current.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
    setTimeout(checkScroll, 350);
  };

  return (
    <Container as="section" className="mt-4 sm:mt-5" aria-label="Shoppable Videos">
      {/* 1. Header Bar (Themed with common CSS tokens) */}
      <div className="flex items-center justify-between mb-2.5 sm:mb-3 pb-2 border-b border-[var(--theme-border)]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[var(--theme-video-icon-bg)] text-[var(--theme-video-icon-color)] flex items-center justify-center shrink-0">
            <Video className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-black text-[var(--theme-text-primary)] tracking-tight flex items-center gap-2">
              <span>Watch & Shop</span>
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[var(--theme-video-badge-bg)] text-[var(--theme-video-badge-text)] animate-pulse">
                Live Reels
              </span>
            </h2>
            <p className="text-xs sm:text-[13px] text-[var(--theme-text-secondary)] font-medium">
              See genuine car accessories tested, reviewed & installed in real vehicles
            </p>
          </div>
        </div>

        {/* Carousel Navigation Arrows */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleManualScroll('left')}
            disabled={!canScrollLeft}
            aria-label="Previous videos"
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => handleManualScroll('right')}
            disabled={!canScrollRight}
            aria-label="Next videos"
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. Auto-Scrollable Track of Shoppable Video Cards (Pauses on Hover / Touch) */}
      <div
        ref={sliderRef}
        onScroll={checkScroll}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setTimeout(() => setIsPaused(false), 2000)}
        className="flex items-stretch gap-3.5 sm:gap-4 overflow-x-auto scrollbar-none scroll-smooth pb-2 pt-1"
        style={{ scrollSnapType: 'x mandatory' }}
      >
        {videos.map((item) => (
          <ShoppableVideoCard
            key={item._id}
            videoItem={item}
            onOpenModal={() => {
              setIsPaused(true);
              setActiveModalVideo(item);
            }}
          />
        ))}
      </div>

      {/* 3. Fullscreen Video Modal (When user clicks a reel card) */}
      {activeModalVideo && (
        <VideoReelModal
          videoItem={activeModalVideo}
          onClose={() => {
            setActiveModalVideo(null);
            setIsPaused(false);
          }}
        />
      )}
    </Container>
  );
}

/**
 * Individual Shoppable Video Card (Vertical 9:16 aspect ratio)
 */
function ShoppableVideoCard({ videoItem, onOpenModal }) {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  const product = videoItem.product;

  const handleMouseEnter = () => {
    if (videoRef.current) {
      videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  const handleMouseLeave = () => {
    if (videoRef.current) {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const togglePlay = (e) => {
    e.stopPropagation();
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const toggleSound = (e) => {
    e.stopPropagation();
    if (!videoRef.current) return;
    videoRef.current.muted = !videoRef.current.muted;
    setIsMuted(videoRef.current.muted);
  };

  // Product price & cover image
  const displayPrice = product?.basePrice || 0;
  const originalPrice = product?.originalPrice || displayPrice;
  const productImg = product?.images?.[0] || videoItem.thumbnail || '';

  return (
    <div
      style={{ scrollSnapAlign: 'start' }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="group relative shrink-0 w-[220px] sm:w-[245px] md:w-[260px] aspect-[9/16] rounded-2xl overflow-hidden bg-slate-900 shadow-md hover:shadow-2xl transition-all duration-300 border border-[var(--theme-border)] select-none flex flex-col justify-between"
    >
      {/* Video Element */}
      <video
        ref={videoRef}
        src={videoItem.videoUrl}
        poster={videoItem.thumbnail || productImg}
        playsInline
        muted={isMuted}
        loop
        preload="metadata"
        className="absolute inset-0 w-full h-full object-cover cursor-pointer"
        onClick={onOpenModal}
      />

      {/* Top Overlay Bar */}
      <div className="relative z-10 p-3 flex items-center justify-between bg-gradient-to-b from-black/70 via-black/30 to-transparent pointer-events-none">
        {videoItem.badgeText ? (
          <span className="bg-[var(--theme-video-badge-bg)] text-[var(--theme-video-badge-text)] text-[10px] font-black uppercase px-2 py-0.5 rounded-md shadow-xs backdrop-blur-xs">
            {videoItem.badgeText}
          </span>
        ) : <span />}

        <div className="flex items-center gap-1.5 pointer-events-auto">
          <button
            type="button"
            onClick={toggleSound}
            aria-label="Toggle Audio"
            className="w-7 h-7 rounded-full bg-black/50 hover:bg-black/80 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-emerald-400" />}
          </button>

          <button
            type="button"
            onClick={togglePlay}
            aria-label="Play or Pause"
            className="w-7 h-7 rounded-full bg-black/50 hover:bg-black/80 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 translate-x-0.5" />}
          </button>
        </div>
      </div>

      {/* Center Play Icon Hint when paused */}
      {!isPlaying && (
        <div
          onClick={onOpenModal}
          className="absolute inset-0 m-auto w-12 h-12 rounded-full bg-black/40 hover:bg-[var(--theme-navbar-active)] text-white flex items-center justify-center backdrop-blur-xs transition-all duration-200 cursor-pointer pointer-events-auto z-10 shadow-lg"
          title="Click to play full reel"
        >
          <Play className="w-6 h-6 translate-x-0.5" />
        </div>
      )}

      {/* Bottom Floating Attached Product Pill Card */}
      <div className="relative z-10 p-2.5 bg-gradient-to-t from-black/90 via-black/60 to-transparent flex flex-col gap-1.5">
        <p className="text-white text-xs font-bold line-clamp-1 drop-shadow-sm px-0.5">
          {videoItem.title}
        </p>

        {product && (
          <Link
            href={`/product/${product.slug}`}
            className="flex items-center gap-2 p-2 bg-white/95 hover:bg-white rounded-xl shadow-lg transition-transform hover:scale-[1.02] cursor-pointer"
          >
            {productImg && (
              <img
                src={productImg}
                alt={product.title}
                className="w-11 h-11 rounded-lg object-contain bg-white border border-[var(--theme-border)] shrink-0"
              />
            )}
            <div className="flex-1 min-w-0">
              <h4 className="text-[11px] font-black text-slate-900 truncate leading-tight">
                {product.title}
              </h4>
              <div className="flex items-baseline gap-1.5 mt-0.5">
                <span className="text-xs font-black text-slate-900">
                  ₹{displayPrice.toLocaleString('en-IN')}
                </span>
                {originalPrice > displayPrice && (
                  <span className="text-[10px] text-slate-400 line-through">
                    ₹{originalPrice.toLocaleString('en-IN')}
                  </span>
                )}
              </div>
            </div>
            <div className="w-7 h-7 rounded-lg bg-[var(--theme-video-btn-bg)] hover:bg-[var(--theme-video-btn-hover)] text-white flex items-center justify-center shrink-0 transition-colors">
              <ShoppingBag className="w-3.5 h-3.5" />
            </div>
          </Link>
        )}
      </div>
    </div>
  );
}

/**
 * Fullscreen Interactive Reel Modal
 */
function VideoReelModal({ videoItem, onClose }) {
  const modalVideoRef = useRef(null);
  const product = videoItem.product;

  const displayPrice = product?.basePrice || 0;
  const originalPrice = product?.originalPrice || displayPrice;
  const productImg = product?.images?.[0] || videoItem.thumbnail || '';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-sm md:max-w-md aspect-[9/16] max-h-[85vh] bg-black rounded-3xl overflow-hidden shadow-2xl flex flex-col justify-between"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-black/60 hover:bg-black/90 text-white flex items-center justify-center cursor-pointer transition-colors shadow-lg"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Video Player */}
        <video
          ref={modalVideoRef}
          src={videoItem.videoUrl}
          autoPlay
          controls
          playsInline
          loop
          className="absolute inset-0 w-full h-full object-cover"
        />

        {/* Top Header */}
        <div className="relative z-10 p-4 bg-gradient-to-b from-black/80 to-transparent">
          <span className="bg-[var(--theme-video-badge-bg)] text-[var(--theme-video-badge-text)] text-xs font-black uppercase px-2.5 py-1 rounded-md">
            {videoItem.badgeText || 'Shoppable Video'}
          </span>
          <h3 className="text-white text-sm sm:text-base font-black mt-2 drop-shadow-md">
            {videoItem.title}
          </h3>
        </div>

        {/* Bottom Attached Product CTA */}
        {product && (
          <div className="relative z-10 p-4 bg-gradient-to-t from-black/95 via-black/70 to-transparent">
            <div className="p-3 bg-white rounded-2xl shadow-xl flex items-center gap-3">
              {productImg && (
                <img
                  src={productImg}
                  alt={product.title}
                  className="w-14 h-14 rounded-xl object-contain bg-white border border-[var(--theme-border)] shrink-0"
                />
              )}
              <div className="flex-1 min-w-0">
                <h4 className="text-xs sm:text-sm font-black text-slate-900 truncate">
                  {product.title}
                </h4>
                <div className="flex items-baseline gap-2 mt-0.5">
                  <span className="text-sm font-black text-slate-900">
                    ₹{displayPrice.toLocaleString('en-IN')}
                  </span>
                  {originalPrice > displayPrice && (
                    <span className="text-xs text-slate-400 line-through">
                      ₹{originalPrice.toLocaleString('en-IN')}
                    </span>
                  )}
                </div>
              </div>
              <Link
                href={`/product/${product.slug}`}
                onClick={onClose}
                className="px-3.5 py-2 bg-[var(--theme-video-btn-bg)] hover:bg-[var(--theme-video-btn-hover)] text-white text-xs font-extrabold rounded-xl shrink-0 flex items-center gap-1 transition-colors"
              >
                <span>Buy Now</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
