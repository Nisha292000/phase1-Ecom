const crypto = require('crypto');

const ALPHANUMERIC_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const DIGITS = '0123456789';
const STOP_WORDS = new Set([
  'THE', 'AND', 'FOR', 'WITH', 'OF', 'IN', 'TO', 'A', 'AN', 'ON', 'BY', 'OR', 'AT', 'FROM',
]);

/**
 * Generates a 3-letter uppercase abbreviation from any product title.
 * Industry-independent: works for Fashion, Car Accessories, Courses, Electronics, etc.
 *
 * Examples:
 * - "Premium Floor Mats" -> "PFM"
 * - "Car Key Shell" -> "CKS"
 * - "Digital Marketing Course" -> "DMC"
 * - "Leather Seat Cover" -> "LSC"
 * - "Air Fryer" -> "AFR"
 * - "Laptop" -> "LAP"
 */
function getProductPrefixCode(title = '') {
  const rawTokens = String(title || '')
    .trim()
    .split(/[\s\-_\/,&+.|()[\]{}:;'"]+/)
    .filter(Boolean);

  const alphaWords = rawTokens
    .map((token) => token.replace(/[^a-zA-Z]/g, '').toUpperCase())
    .filter(Boolean);

  const meaningfulWords = alphaWords.filter((w) => !STOP_WORDS.has(w));
  const words = meaningfulWords.length >= 2 ? meaningfulWords : alphaWords;

  if (words.length >= 3) {
    return `${words[0][0]}${words[1][0]}${words[2][0]}`;
  }

  if (words.length === 2) {
    const thirdChar = words[1][1] || words[0][1] || 'X';
    return `${words[0][0]}${words[1][0]}${thirdChar}`;
  }

  if (words.length === 1) {
    return words[0].slice(0, 3).padEnd(3, 'X');
  }

  return 'PRD';
}

/**
 * Generates N random alphanumeric characters (A-Z, 0-9),
 * guaranteeing a true mix of both letters and numbers.
 */
function generateRandomAlphanumeric(length = 6) {
  let result = '';
  let hasLetter = false;
  let hasDigit = false;

  for (let i = 0; i < length; i++) {
    const char = ALPHANUMERIC_CHARS[crypto.randomInt(0, ALPHANUMERIC_CHARS.length)];
    if (char >= 'A' && char <= 'Z') hasLetter = true;
    else hasDigit = true;
    result += char;
  }

  // Ensure mixed alphanumeric code (never pure letters or pure digits)
  if (!hasLetter) {
    const pos = crypto.randomInt(0, length);
    const letter = LETTERS[crypto.randomInt(0, LETTERS.length)];
    result = result.substring(0, pos) + letter + result.substring(pos + 1);
  }
  if (!hasDigit) {
    const pos = crypto.randomInt(0, length);
    const digit = DIGITS[crypto.randomInt(0, DIGITS.length)];
    result = result.substring(0, pos) + digit + result.substring(pos + 1);
  }

  return result;
}

/**
 * Checks whether a given SKU already exists anywhere in the database
 * (top-level product.sku OR any variant's variants.sku across all products).
 */
async function isSkuExistsInDb(ProductModel, sku, excludeProductId = null) {
  if (!sku) return false;
  const cleanSku = String(sku).trim().toUpperCase();
  if (!cleanSku) return false;

  const query = {
    $or: [{ sku: cleanSku }, { 'variants.sku': cleanSku }],
  };

  if (excludeProductId && /^[0-9a-fA-F]{24}$/.test(String(excludeProductId))) {
    query._id = { $ne: excludeProductId };
  }

  const existing = await ProductModel.findOne(query).select('_id').lean();
  return Boolean(existing);
}

/**
 * Generates a single globally unique SKU in format XXX-YYYYYY
 * and verifies database uniqueness before returning.
 */
async function generateUniqueSku(ProductModel, title, options = {}) {
  const {
    excludeProductId = null,
    usedSkusSet = new Set(),
    maxAttempts = 50,
  } = options;

  const prefix = getProductPrefixCode(title);

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const suffix = generateRandomAlphanumeric(6);
    const candidate = `${prefix}-${suffix}`;

    if (usedSkusSet.has(candidate)) {
      continue;
    }

    const exists = await isSkuExistsInDb(ProductModel, candidate, excludeProductId);
    if (!exists) {
      usedSkusSet.add(candidate);
      return candidate;
    }
  }

  throw new Error('Failed to generate a globally unique SKU after maximum attempts');
}

/**
 * Generates a batch of N globally unique SKUs (ideal for Variant Matrix generation)
 * using 1 prefetch query to optimize performance across network DBs.
 */
async function generateUniqueSkuBatch(ProductModel, title, count = 1, options = {}) {
  const {
    excludeProductId = null,
    excludeSkus = [],
  } = options;

  const prefix = getProductPrefixCode(title);
  const usedSkusSet = new Set(
    (Array.isArray(excludeSkus) ? excludeSkus : [])
      .filter(Boolean)
      .map((s) => String(s).trim().toUpperCase())
  );

  // Prefetch any existing SKUs in DB starting with this prefix for fast O(1) duplicate avoidance
  const prefixRegex = new RegExp(`^${prefix}-`, 'i');
  const existingDocs = await ProductModel.find({
    $or: [{ sku: prefixRegex }, { 'variants.sku': prefixRegex }],
  })
    .select('sku variants.sku')
    .lean();

  for (const doc of existingDocs) {
    if (doc.sku) usedSkusSet.add(String(doc.sku).trim().toUpperCase());
    if (Array.isArray(doc.variants)) {
      for (const v of doc.variants) {
        if (v.sku) usedSkusSet.add(String(v.sku).trim().toUpperCase());
      }
    }
  }

  const safeCount = Math.min(Math.max(1, Number(count) || 1), 500);
  const results = [];

  for (let i = 0; i < safeCount; i++) {
    const sku = await generateUniqueSku(ProductModel, title, {
      excludeProductId,
      usedSkusSet,
    });
    results.push(sku);
  }

  return results;
}

module.exports = {
  getProductPrefixCode,
  generateRandomAlphanumeric,
  isSkuExistsInDb,
  generateUniqueSku,
  generateUniqueSkuBatch,
};
