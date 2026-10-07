export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace(/\/+$/, '');

const DEFAULT_FETCH_OPTIONS = { cache: 'no-store' };

export async function fetchStoreSettings(customOptions = {}) {
  try {
    const res = await fetch(`${API_BASE_URL}/settings`, { ...DEFAULT_FETCH_OPTIONS, ...customOptions });
    if (!res.ok) throw new Error('Failed to fetch settings');
    const json = await res.json();
    return json.data;
  } catch (error) {
    console.error('Error fetching settings:', error);
    return null;
  }
}

export async function fetchCategories(customOptions = {}) {
  try {
    const res = await fetch(`${API_BASE_URL}/categories`, { ...DEFAULT_FETCH_OPTIONS, ...customOptions });
    if (!res.ok) throw new Error('Failed to fetch categories');
    const json = await res.json();
    return json.data || [];
  } catch (error) {
    console.error('Error fetching categories:', error);
    return [];
  }
}

export async function fetchProducts(queryParams = '', customOptions = {}) {
  try {
    const res = await fetch(`${API_BASE_URL}/products${queryParams}`, { ...DEFAULT_FETCH_OPTIONS, ...customOptions });
    if (!res.ok) throw new Error('Failed to fetch products');
    const json = await res.json();
    return json;
  } catch (error) {
    console.error('Error fetching products:', error);
    return { data: [], total: 0 };
  }
}

export async function fetchFeaturedProducts(customOptions = {}) {
  try {
    const res = await fetch(`${API_BASE_URL}/products/featured`, { ...DEFAULT_FETCH_OPTIONS, ...customOptions });
    if (!res.ok) throw new Error('Failed to fetch featured products');
    const json = await res.json();
    return json.data || [];
  } catch (error) {
    console.error('Error fetching featured products:', error);
    return [];
  }
}

export async function fetchProductBySlug(slug, customOptions = {}) {
  try {
    const res = await fetch(`${API_BASE_URL}/products/${slug}`, { ...DEFAULT_FETCH_OPTIONS, ...customOptions });
    if (!res.ok) throw new Error('Failed to fetch product');
    const json = await res.json();
    return json.data || null;
  } catch (error) {
    console.error(`Error fetching product ${slug}:`, error);
    return null;
  }
}

export async function fetchBanners(location = '', customOptions = {}) {
  try {
    const url = location ? `${API_BASE_URL}/banners?location=${location}` : `${API_BASE_URL}/banners`;
    const res = await fetch(url, { ...DEFAULT_FETCH_OPTIONS, ...customOptions });
    if (!res.ok) throw new Error('Failed to fetch banners');
    const json = await res.json();
    return json.data || [];
  } catch (error) {
    console.error('Error fetching banners:', error);
    return [];
  }
}

export async function fetchSpecialSections(customOptions = {}) {
  try {
    const res = await fetch(`${API_BASE_URL}/special-sections`, { ...DEFAULT_FETCH_OPTIONS, ...customOptions });
    if (!res.ok) throw new Error('Failed to fetch special sections');
    const json = await res.json();
    return json.data || [];
  } catch (error) {
    console.error('Error fetching special sections:', error);
    return [];
  }
}

export async function fetchSpecialSectionBySlug(slug, customOptions = {}) {
  try {
    const res = await fetch(`${API_BASE_URL}/special-sections/${slug}`, { ...DEFAULT_FETCH_OPTIONS, ...customOptions });
    if (!res.ok) throw new Error('Failed to fetch special section');
    const json = await res.json();
    return json.data || null;
  } catch (error) {
    console.error(`Error fetching special section ${slug}:`, error);
    return null;
  }
}
