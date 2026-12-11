'use client';

import React from 'react';
import {
  Flame,
  Sparkles,
  Gift,
  PartyPopper,
  Star,
  Heart,
  Snowflake,
  Sun,
  MoonStar,
  Flower2,
  Palette,
  Crown,
  Tag,
  Percent,
  Zap,
  Bell,
  Cake,
  ShoppingBag,
} from 'lucide-react';

export const SECTION_ICON_THEMES = [
  {
    key: 'rose',
    label: 'Rose',
    wrapperClass: 'bg-rose-50 text-rose-600',
    fillClass: 'fill-rose-500 text-rose-500',
    swatchClass: 'bg-rose-500',
  },
  {
    key: 'amber',
    label: 'Gold / Diwali',
    wrapperClass: 'bg-amber-50 text-amber-600',
    fillClass: 'fill-amber-500 text-amber-500',
    swatchClass: 'bg-amber-500',
  },
  {
    key: 'orange',
    label: 'Saffron',
    wrapperClass: 'bg-orange-50 text-orange-600',
    fillClass: 'fill-orange-500 text-orange-500',
    swatchClass: 'bg-orange-500',
  },
  {
    key: 'emerald',
    label: 'Festive Green',
    wrapperClass: 'bg-emerald-50 text-emerald-600',
    fillClass: 'fill-emerald-500 text-emerald-500',
    swatchClass: 'bg-emerald-500',
  },
  {
    key: 'blue',
    label: 'Store Blue',
    wrapperClass: 'bg-blue-50 text-[#0066FF]',
    fillClass: 'fill-[#0066FF] text-[#0066FF]',
    swatchClass: 'bg-[#0066FF]',
  },
  {
    key: 'cyan',
    label: 'Winter Ice',
    wrapperClass: 'bg-cyan-50 text-cyan-600',
    fillClass: 'fill-cyan-500 text-cyan-500',
    swatchClass: 'bg-cyan-500',
  },
  {
    key: 'purple',
    label: 'Holi / Royal',
    wrapperClass: 'bg-purple-50 text-purple-600',
    fillClass: 'fill-purple-500 text-purple-500',
    swatchClass: 'bg-purple-500',
  },
  {
    key: 'pink',
    label: 'Festive Pink',
    wrapperClass: 'bg-pink-50 text-pink-600',
    fillClass: 'fill-pink-500 text-pink-500',
    swatchClass: 'bg-pink-500',
  },
  {
    key: 'none',
    label: 'Transparent',
    wrapperClass: '!p-0 bg-transparent text-slate-800',
    fillClass: 'fill-slate-800 text-slate-800',
    swatchClass: 'bg-white border border-slate-300',
  },
];

export const SECTION_ICON_PRESETS = [
  { key: 'sparkles', label: 'Festive', icon: Sparkles, fillable: true },
  { key: 'flame', label: 'Hot Deal', icon: Flame, fillable: true },
  { key: 'gift', label: 'Gift / Box', icon: Gift },
  { key: 'party', label: 'Celebration', icon: PartyPopper },
  { key: 'flower', label: 'Puja / Spring', icon: Flower2 },
  { key: 'palette', label: 'Holi / Colors', icon: Palette },
  { key: 'moon', label: 'Moon / Eid', icon: MoonStar, fillable: true },
  { key: 'snowflake', label: 'Winter / Xmas', icon: Snowflake },
  { key: 'sun', label: 'Sun / Harvest', icon: Sun, fillable: true },
  { key: 'heart', label: 'Valentine', icon: Heart, fillable: true },
  { key: 'crown', label: 'VIP / Royal', icon: Crown, fillable: true },
  { key: 'star', label: 'Top Pick', icon: Star, fillable: true },
  { key: 'tag', label: 'Sale Tag', icon: Tag },
  { key: 'percent', label: 'Mega % Off', icon: Percent },
  { key: 'zap', label: 'Flash Deal', icon: Zap, fillable: true },
  { key: 'bell', label: 'Bell / Season', icon: Bell },
  { key: 'cake', label: 'Anniversary', icon: Cake },
  { key: 'bag', label: 'Shopping', icon: ShoppingBag },
];

export function hasSectionIcon(icon) {
  if (typeof icon !== 'string') return false;
  const trimmed = icon.trim();
  return Boolean(trimmed && trimmed.toLowerCase() !== 'none');
}

export function isImageSectionIcon(icon) {
  if (typeof icon !== 'string') return false;
  const trimmed = icon.trim();
  return (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('data:image/')
  );
}

export function getSectionIconPreset(icon) {
  if (typeof icon !== 'string') return null;
  const key = icon.trim().toLowerCase();
  return SECTION_ICON_PRESETS.find((preset) => preset.key === key) || null;
}

export function getSectionIconTheme(iconColor) {
  const key = typeof iconColor === 'string' ? iconColor.trim().toLowerCase() : 'rose';
  return SECTION_ICON_THEMES.find((theme) => theme.key === key) || SECTION_ICON_THEMES[0];
}

const SIZE_CLASSES = {
  sm: {
    pad: 'p-1 rounded-md',
    vector: 'w-3.5 h-3.5',
    image: 'w-4 h-4',
    emoji: 'text-sm',
  },
  md: {
    pad: 'p-1 sm:p-1.5 rounded-lg',
    vector: 'w-4 h-4 sm:w-5 sm:h-5',
    image: 'w-5 h-5 sm:w-6 sm:h-6',
    emoji: 'text-base sm:text-lg',
  },
  lg: {
    pad: 'p-2 sm:p-2.5 rounded-xl',
    vector: 'w-5 h-5 sm:w-6 sm:h-6',
    image: 'w-6 h-6 sm:w-7 sm:h-7',
    emoji: 'text-xl sm:text-2xl',
  },
};

/**
 * Renders the bare graphic (preset vector icon, uploaded image URL, or emoji)
 * when section.icon is non-empty. Returns null if no icon is configured.
 */
export function SectionIconGraphic({ icon, iconColor = 'rose', size = 'md' }) {
  if (!hasSectionIcon(icon)) return null;

  const trimmed = icon.trim();
  const dimensions = SIZE_CLASSES[size] || SIZE_CLASSES.md;
  const theme = getSectionIconTheme(iconColor);

  if (isImageSectionIcon(trimmed)) {
    return (
      <img
        src={trimmed}
        alt=""
        aria-hidden="true"
        className={`${dimensions.image} object-contain shrink-0 rounded-sm`}
      />
    );
  }

  const preset = getSectionIconPreset(trimmed);
  if (preset) {
    const IconComp = preset.icon;
    return (
      <IconComp
        aria-hidden="true"
        className={`${dimensions.vector} shrink-0 ${preset.fillable ? theme.fillClass : ''}`}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`${dimensions.emoji} leading-none inline-flex items-center justify-center select-none`}
    >
      {trimmed}
    </span>
  );
}

/**
 * Renders the styled icon badge box, or null when no icon is configured.
 */
export function SectionIconBadge({ icon, iconColor = 'rose', size = 'md', className = '' }) {
  if (!hasSectionIcon(icon)) return null;

  const dimensions = SIZE_CLASSES[size] || SIZE_CLASSES.md;
  const theme = getSectionIconTheme(iconColor);

  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 ${dimensions.pad} ${theme.wrapperClass} ${className}`}
    >
      <SectionIconGraphic icon={icon} iconColor={iconColor} size={size} />
    </span>
  );
}
