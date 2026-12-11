'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Ban, Sparkles, ImagePlus } from 'lucide-react';
import ImageUploadField from './ImageUploadField';
import {
  SECTION_ICON_PRESETS,
  SECTION_ICON_THEMES,
  SectionIconBadge,
  getSectionIconPreset,
  hasSectionIcon,
  isImageSectionIcon,
} from '../SectionIcon';

const FESTIVE_EMOJI_SAMPLES = ['🪔', '🎉', '🎆', '🎨', '🌙', '🎄', '🎁', '💐', '❤️', '🔥', '⭐', '🎊'];

const resolveIconMode = (iconValue) => {
  if (!hasSectionIcon(iconValue)) return 'none';
  if (getSectionIconPreset(iconValue)) return 'preset';
  return 'custom';
};

/**
 * Reusable global section icon selector used in Admin Store Settings and Special Sections manager.
 */
export default function SectionIconPicker({
  icon = '',
  iconColor = 'rose',
  applyToCategories = false,
  onChangeIcon,
  onChangeIconColor,
  onChangeApplyToCategories,
}) {
  const [iconMode, setIconMode] = useState(() => resolveIconMode(icon));
  const prevIconRef = useRef(icon);

  // Sync mode only when icon changes meaningfully from outside (e.g., initial API load or Clear)
  useEffect(() => {
    const prev = prevIconRef.current;
    prevIconRef.current = icon;
    if (prev === icon) return;

    const nextMode = resolveIconMode(icon);
    if (nextMode !== 'none' || hasSectionIcon(prev)) {
      setIconMode(nextMode);
    }
  }, [icon]);

  const activeIcon = hasSectionIcon(icon);

  const handleClear = () => {
    setIconMode('none');
    onChangeIcon('');
  };

  return (
    <div className="space-y-4">
      {/* Live Preview Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3">
        <div className="text-xs text-slate-600">
          <span className="font-bold text-slate-800 block">
            {activeIcon ? 'Active on All Home Sections' : 'Currently Clean (No Icon Shown)'}
          </span>
          <span className="text-[11px] text-slate-500">
            Setting this once applies automatically across every special section on your storefront.
          </span>
        </div>

        <div className="flex items-center gap-3 bg-white border border-slate-200 rounded-xl px-3.5 py-2 shrink-0">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Preview:
          </span>
          <div className="flex items-center gap-1.5">
            <SectionIconBadge icon={icon} iconColor={iconColor} size="md" />
            <span className="text-sm font-bold text-slate-900 tracking-tight">
              Floor Mat
            </span>
          </div>
          {activeIcon && (
            <button
              type="button"
              onClick={handleClear}
              className="ml-1 text-[11px] font-semibold text-rose-600 hover:underline cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Mode Switcher Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleClear}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
            iconMode === 'none'
              ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Ban className="w-3.5 h-3.5" />
          <span>No Icon (Default)</span>
        </button>

        <button
          type="button"
          onClick={() => setIconMode('preset')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
            iconMode === 'preset'
              ? 'bg-[#0066FF] text-white border-[#0066FF] shadow-xs'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Preset Icons</span>
        </button>

        <button
          type="button"
          onClick={() => setIconMode('custom')}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
            iconMode === 'custom'
              ? 'bg-[#0066FF] text-white border-[#0066FF] shadow-xs'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          <ImagePlus className="w-3.5 h-3.5" />
          <span>Custom Festival Image / Emoji</span>
        </button>
      </div>

      {/* Preset Icons Grid */}
      {iconMode === 'preset' && (
        <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-9 gap-2 p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
          {SECTION_ICON_PRESETS.map((preset) => {
            const IconComp = preset.icon;
            const isSelected = icon === preset.key;
            return (
              <button
                key={preset.key}
                type="button"
                onClick={() => onChangeIcon(preset.key)}
                className={`flex flex-col items-center justify-center gap-1.5 p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-blue-50 border-[#0066FF] text-[#0066FF] ring-2 ring-[#0066FF]/20'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900'
                }`}
              >
                <IconComp className="w-4 h-4 shrink-0" />
                <span className="text-[10px] font-semibold leading-tight truncate w-full">
                  {preset.label}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Custom Image Upload OR Festival Emoji */}
      {iconMode === 'custom' && (
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              Quick Festival Emoji or Any Symbol
            </label>
            <div className="flex flex-wrap items-center gap-2">
              {FESTIVE_EMOJI_SAMPLES.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => onChangeIcon(emoji)}
                  className={`w-9 h-9 rounded-xl border text-lg flex items-center justify-center transition-all cursor-pointer ${
                    icon === emoji
                      ? 'bg-blue-50 border-[#0066FF] ring-2 ring-[#0066FF]/20 scale-105'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                  title={`Use ${emoji}`}
                >
                  {emoji}
                </button>
              ))}
              <input
                type="text"
                maxLength={12}
                value={
                  activeIcon && !getSectionIconPreset(icon) && !isImageSectionIcon(icon)
                    ? icon
                    : ''
                }
                onChange={(e) => onChangeIcon(e.target.value)}
                placeholder="Or paste emoji..."
                className="w-36 bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-900 focus:ring-2 focus:ring-[#0066FF]"
              />
            </div>
          </div>

          <div className="border-t border-slate-200 pt-4">
            <ImageUploadField
              label="Or Upload Custom Festival Icon (PNG / WebP / URL)"
              sublabel="Square transparent icon recommended (auto-compressed & cloud optimized)"
              value={isImageSectionIcon(icon) ? icon : ''}
              onChange={(url) => onChangeIcon(url || '')}
              maxWidth={160}
              maxHeight={160}
              quality={0.9}
              folder="ecommerce/section-icons"
            />
          </div>
        </div>
      )}

      {/* Badge Background Palette + Category Heading Option */}
      {activeIcon && (
        <div className="space-y-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-600 mr-1">
              Badge Background:
            </span>
            {SECTION_ICON_THEMES.map((theme) => {
              const isActiveTheme = (iconColor || 'rose') === theme.key;
              return (
                <button
                  key={theme.key}
                  type="button"
                  onClick={() => onChangeIconColor(theme.key)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-semibold transition-all cursor-pointer ${
                    isActiveTheme
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span className={`w-3 h-3 rounded-full shrink-0 ${theme.swatchClass}`} />
                  <span>{theme.label}</span>
                </button>
              );
            })}
          </div>

          {typeof onChangeApplyToCategories === 'function' && (
            <label className="inline-flex items-center gap-2.5 text-xs font-semibold text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={Boolean(applyToCategories)}
                onChange={(e) => onChangeApplyToCategories(e.target.checked)}
                className="w-4 h-4 rounded text-[#0066FF] focus:ring-[#0066FF] cursor-pointer"
              />
              <span>Also display this festive icon next to the "Shop by Category" heading</span>
            </label>
          )}
        </div>
      )}
    </div>
  );
}
