/**
 * String Helper Utilities for Auto-Capitalization across E-Commerce Models & Controllers
 */

/**
 * Capitalizes the first letter of each word in a string (Title Case)
 * e.g., "rahul sharma" -> "Rahul Sharma", "floor mat" -> "Floor Mat", "car accessories" -> "Car Accessories"
 * Preserves uppercase acronyms like "BMW", "3D", etc.
 */
function capitalizeWords(str) {
  if (!str || typeof str !== 'string') return str || '';
  const trimmed = str.trim();
  if (!trimmed) return '';

  return trimmed
    .split(/\s+/)
    .map((word) => {
      if (!word) return '';
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(' ');
}

/**
 * Capitalizes only the very first letter of the overall string
 * e.g., "luxury 7d car mats" -> "Luxury 7d car mats"
 */
function capitalizeFirstLetter(str) {
  if (!str || typeof str !== 'string') return str || '';
  const trimmed = str.trim();
  if (!trimmed) return '';
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

module.exports = {
  capitalizeWords,
  capitalizeFirstLetter,
};
