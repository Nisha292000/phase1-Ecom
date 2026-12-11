/**
 * Helper utilities for resolving product colors, priority cover images, and matching variants.
 */

export function extractPlainObject(mapOrObj) {
  if (!mapOrObj) return {};
  if (mapOrObj instanceof Map) return Object.fromEntries(mapOrObj);
  if (typeof mapOrObj.entries === 'function') return Object.fromEntries(mapOrObj.entries());
  if (typeof mapOrObj === 'object' && !Array.isArray(mapOrObj)) return { ...mapOrObj };
  return {};
}

/**
 * Normalizes colorImages into a standard { [colorName: string]: string[] } format
 */
export function getColorImagesMap(productOrColorImages) {
  const raw =
    productOrColorImages?.colorImages !== undefined
      ? productOrColorImages.colorImages
      : productOrColorImages;

  const plain = extractPlainObject(raw);
  const result = {};

  for (const [color, imgs] of Object.entries(plain)) {
    const cleanColor = String(color || '').trim();
    if (!cleanColor) continue;
    if (Array.isArray(imgs)) {
      result[cleanColor] = imgs.filter((img) => typeof img === 'string' && img.trim());
    } else if (typeof imgs === 'string' && imgs.trim()) {
      result[cleanColor] = [imgs.trim()];
    } else {
      result[cleanColor] = [];
    }
  }

  return result;
}

/**
 * Gets the color attribute definition if present (name === 'Color' or 'Colour')
 */
export function getColorAttribute(product) {
  if (!product || !Array.isArray(product.attributes)) return null;
  return (
    product.attributes.find((a) => {
      const name = String(a?.name || '').trim().toLowerCase();
      return name === 'color' || name === 'colour';
    }) || null
  );
}

/**
 * Gets the list of available color names for a product
 */
export function getProductColors(product) {
  if (!product) return [];
  const colorAttr = getColorAttribute(product);
  if (colorAttr) {
    if (Array.isArray(colorAttr.options)) {
      return colorAttr.options.map((o) => String(o).trim()).filter(Boolean);
    }
    if (typeof colorAttr.options === 'string') {
      return colorAttr.options
        .split(',')
        .map((o) => o.trim())
        .filter(Boolean);
    }
  }
  // Fallback: check colorImages keys
  const colorImagesMap = getColorImagesMap(product);
  return Object.keys(colorImagesMap);
}

/**
 * Returns the highest priority / default color name for the product.
 * Returns null if the product has no colors defined.
 */
export function getPriorityColor(product) {
  if (!product) return null;

  // 1. Explicit defaultColor on product
  if (product.defaultColor && typeof product.defaultColor === 'string' && product.defaultColor.trim()) {
    return product.defaultColor.trim();
  }

  // 2. First element of colorPriority array
  if (Array.isArray(product.colorPriority) && product.colorPriority.length > 0) {
    const firstP = String(product.colorPriority[0] || '').trim();
    if (firstP) return firstP;
  }

  // 3. First option in Color attribute
  const colors = getProductColors(product);
  if (colors.length > 0) {
    return colors[0];
  }

  return null;
}

/**
 * Finds the active variant corresponding to the priority color
 */
export function getPriorityVariant(product) {
  if (!product || !Array.isArray(product.variants) || product.variants.length === 0) {
    return null;
  }

  const priorityColor = getPriorityColor(product);
  const activeVariants = product.variants.filter((v) => v.isActive !== false);

  if (priorityColor) {
    const lowerPriority = priorityColor.toLowerCase();
    const matched = activeVariants.find((v) => {
      const attrs = extractPlainObject(v.attributes);
      return Object.entries(attrs).some(([k, val]) => {
        const lowerK = k.toLowerCase();
        return (
          (lowerK === 'color' || lowerK === 'colour') &&
          String(val).trim().toLowerCase() === lowerPriority
        );
      });
    });

    if (matched) return matched;
  }

  // Fallback: first variant with stock > 0, or first variant
  return activeVariants.find((v) => Number(v.stock) > 0) || activeVariants[0] || null;
}

/**
 * Resolves the cover image for a product:
 * If a priority color is set, uses that color's first photo.
 * Otherwise falls back to variant image, first product showcase image, or placeholder.
 */
export function getProductCoverImage(product) {
  if (!product) {
    return 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop';
  }

  const priorityColor = getPriorityColor(product);
  const colorImagesMap = getColorImagesMap(product);

  // 1. If priority color has uploaded images in colorImages
  if (priorityColor && colorImagesMap[priorityColor]?.length > 0) {
    return colorImagesMap[priorityColor][0];
  }

  // 2. If priority variant has a specific image
  const priorityVariant = getPriorityVariant(product);
  if (priorityVariant?.image && typeof priorityVariant.image === 'string' && priorityVariant.image.trim()) {
    return priorityVariant.image.trim();
  }

  // 3. Primary showcase photos
  if (Array.isArray(product.images) && product.images.length > 0 && product.images[0]) {
    return product.images[0];
  }
  if (product.mainImage) {
    return product.mainImage;
  }

  return 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop';
}
