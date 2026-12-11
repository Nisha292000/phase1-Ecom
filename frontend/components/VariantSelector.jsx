'use client';

import React, { useState, useEffect } from 'react';

export default function VariantSelector({
  attributes = [],
  variants = [],
  colorImages = {},
  defaultColor = '',
  colorPriority = [],
  basePrice,
  onVariantChange,
}) {
  // Store selected key-value attributes, e.g. { Size: "7", Color: "Crimson Red" }
  const [selectedAttributes, setSelectedAttributes] = useState({});

  // Normalize color images map
  const normalizedColorImages = typeof colorImages?.entries === 'function'
    ? Object.fromEntries(colorImages)
    : colorImages || {};

  // Target priority color (from defaultColor, colorPriority[0], or first option of Color attribute)
  const targetColor =
    defaultColor ||
    (Array.isArray(colorPriority) && colorPriority[0]) ||
    (() => {
      const cAttr = attributes.find(
        (a) => a && a.name && (a.name.toLowerCase() === 'color' || a.name.toLowerCase() === 'colour')
      );
      return cAttr?.options?.[0] || '';
    })();

  // Pre-select default variant so customer can immediately order without clicking
  useEffect(() => {
    if (variants.length > 0) {
      let defaultVariant = null;

      // 1. If targetColor exists, try to find an active variant matching targetColor
      if (targetColor) {
        const lowerTarget = String(targetColor).toLowerCase();
        defaultVariant = variants.find((v) => {
          if (v.isActive === false) return false;
          const vAttrs =
            typeof v.attributes?.entries === 'function'
              ? Object.fromEntries(v.attributes)
              : v.attributes || {};
          return Object.entries(vAttrs).some(
            ([k, val]) =>
              (k.toLowerCase() === 'color' || k.toLowerCase() === 'colour') &&
              String(val).toLowerCase() === lowerTarget
          );
        });
      }

      // 2. Fallback to basePrice or first active variant
      if (!defaultVariant) {
        defaultVariant =
          variants.find((v) => v.isActive !== false && Number(v.price) === Number(basePrice)) ||
          variants.find((v) => v.isActive !== false) ||
          variants[0];
      }

      const initialAttrs =
        typeof defaultVariant.attributes?.entries === 'function'
          ? Object.fromEntries(defaultVariant.attributes)
          : defaultVariant.attributes || {};

      setSelectedAttributes(initialAttrs);
      if (onVariantChange) onVariantChange(defaultVariant, initialAttrs);
    } else if (attributes.length > 0) {
      const defaultAttrs = {};
      attributes.forEach((attr) => {
        if (attr.options?.length > 0) {
          const isColor =
            attr.name && (attr.name.toLowerCase() === 'color' || attr.name.toLowerCase() === 'colour');
          if (isColor && targetColor && attr.options.includes(targetColor)) {
            defaultAttrs[attr.name] = targetColor;
          } else {
            defaultAttrs[attr.name] = attr.options[0];
          }
        }
      });
      setSelectedAttributes(defaultAttrs);
      if (onVariantChange) onVariantChange(null, defaultAttrs);
    }
  }, [attributes, variants, basePrice, defaultColor, colorPriority]);

  const handleSelectOption = (attrName, optionValue) => {
    const updated = { ...selectedAttributes, [attrName]: optionValue };
    setSelectedAttributes(updated);

    // Find matching variant
    let matchedVariant = null;
    if (variants.length > 0) {
      matchedVariant = variants.find((variant) => {
        const variantAttrs =
          typeof variant.attributes?.entries === 'function'
            ? Object.fromEntries(variant.attributes)
            : variant.attributes || {};

        return Object.entries(updated).every(
          ([key, val]) => String(variantAttrs[key]) === String(val)
        );
      });
    }

    if (onVariantChange) {
      onVariantChange(matchedVariant || null, updated);
    }
  };

  if (!attributes || attributes.length === 0) {
    return null;
  }

  return (
    <div className="space-y-5 my-6">
      {attributes.map((attr) => {
        const currentSelected = selectedAttributes[attr.name];
        const isColorAttr =
          attr.name &&
          (attr.name.toLowerCase() === 'color' || attr.name.toLowerCase() === 'colour');

        let displayOptions = Array.isArray(attr.options) ? [...attr.options] : [];
        if (isColorAttr && Array.isArray(colorPriority) && colorPriority.length > 0) {
          displayOptions.sort((a, b) => {
            const idxA = colorPriority.indexOf(a);
            const idxB = colorPriority.indexOf(b);
            const posA = idxA !== -1 ? idxA : 999;
            const posB = idxB !== -1 ? idxB : 999;
            return posA - posB;
          });
        }

        return (
          <div key={attr.name} className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-slate-700 uppercase tracking-wider">
                Select {attr.name}:
              </span>
              <span className="text-blue-600 font-bold">
                {currentSelected || 'Choose'}
              </span>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {displayOptions.map((option) => {
                const isSelected = currentSelected === option;
                const colorOptionData = isColorAttr ? normalizedColorImages[option] : null;
                const colorThumbnail = Array.isArray(colorOptionData)
                  ? colorOptionData[0]
                  : colorOptionData;

                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => handleSelectOption(attr.name, option)}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold rounded-xl border transition-all ${
                      isSelected
                        ? 'bg-slate-900 border-slate-900 text-white shadow-sm ring-2 ring-slate-900/20'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-slate-400 hover:bg-slate-50'
                    }`}
                  >
                    {colorThumbnail && (
                      <span className="w-4 h-4 rounded-full overflow-hidden shrink-0 border border-slate-300 inline-block bg-slate-100">
                        <img
                          src={colorThumbnail}
                          alt={option}
                          className="w-full h-full object-cover"
                        />
                      </span>
                    )}
                    <span>{option}</span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
