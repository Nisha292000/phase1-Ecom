export const API_BASE_URL = (
  typeof window !== 'undefined' &&
  window.location.hostname &&
  window.location.hostname !== 'localhost' &&
  window.location.hostname !== '127.0.0.1' &&
  (process.env.NEXT_PUBLIC_API_URL || '').includes('localhost')
)
  ? (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api')
      .replace('localhost', window.location.hostname)
      .replace(/\/+$/, '')
  : (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace(/\/+$/, '');

const DEFAULT_FETCH_OPTIONS = { cache: 'no-store' };

export async function fetchStoreSettings(customOptions = {}) {
  try {
    const res = await fetch(`${API_BASE_URL}/settings`, { ...DEFAULT_FETCH_OPTIONS, ...customOptions });
    if (!res.ok) throw new Error('Failed to fetch settings');
    const json = await res.json();
    return json.data;
  } catch (error) {
    console.warn('Notice: Unable to fetch store settings, using defaults:', error.message || error);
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
  if (!slug) return null;
  try {
    const cleanSlug = encodeURIComponent(String(slug).trim().toLowerCase());
    const res = await fetch(`${API_BASE_URL}/products/${cleanSlug}`, { ...DEFAULT_FETCH_OPTIONS, ...customOptions });
    if (res.status === 404) {
      return null;
    }
    if (!res.ok) {
      console.warn(`[fetchProductBySlug] Non-OK status ${res.status} for slug "${slug}"`);
      return null;
    }
    const json = await res.json();
    return json.data || null;
  } catch (error) {
    console.warn(`[fetchProductBySlug] Network error for slug "${slug}":`, error.message || error);
    return null;
  }
}

export async function fetchBanners(location = '', customOptions = {}) {
  try {
    const url = location ? `${API_BASE_URL}/banners?location=${location}` : `${API_BASE_URL}/banners`;
    const res = await fetch(url, { ...DEFAULT_FETCH_OPTIONS, ...customOptions });
    if (!res.ok) {
      console.warn(`[fetchBanners] Non-OK status ${res.status}`);
      return [];
    }
    const json = await res.json();
    return json.data || [];
  } catch (error) {
    console.warn('Error fetching banners:', error.message || error);
    return [];
  }
}

export async function fetchSpecialSections(customOptions = {}) {
  try {
    const res = await fetch(`${API_BASE_URL}/special-sections`, { ...DEFAULT_FETCH_OPTIONS, ...customOptions });
    if (!res.ok) {
      console.warn(`[fetchSpecialSections] Non-OK status ${res.status}`);
      return [];
    }
    const json = await res.json();
    return json.data || [];
  } catch (error) {
    console.warn('Error fetching special sections:', error.message || error);
    return [];
  }
}

export async function fetchShoppableVideos(customOptions = {}) {
  try {
    const res = await fetch(`${API_BASE_URL}/videos`, { ...DEFAULT_FETCH_OPTIONS, ...customOptions });
    if (!res.ok) {
      console.warn(`[fetchShoppableVideos] Non-OK status ${res.status}`);
      return [];
    }
    const json = await res.json();
    return json.data || [];
  } catch (error) {
    console.warn('Error fetching shoppable videos:', error.message || error);
    return [];
  }
}

export async function fetchSpecialSectionBySlug(slug, customOptions = {}) {
  if (!slug) return null;
  try {
    const cleanSlug = encodeURIComponent(String(slug).trim().toLowerCase());
    const res = await fetch(`${API_BASE_URL}/special-sections/${cleanSlug}`, { ...DEFAULT_FETCH_OPTIONS, ...customOptions });
    if (res.status === 404) {
      return null;
    }
    if (!res.ok) {
      console.warn(`[fetchSpecialSectionBySlug] Non-OK status ${res.status} for slug "${slug}"`);
      return null;
    }
    const json = await res.json();
    return json.data || null;
  } catch (error) {
    console.warn(`[fetchSpecialSectionBySlug] Network error for slug "${slug}":`, error.message || error);
    return null;
  }
}

export async function fetchPageContent(slug, customOptions = {}) {
  if (!slug) return null;
  try {
    const cleanSlug = encodeURIComponent(String(slug).trim().toLowerCase());
    const res = await fetch(`${API_BASE_URL}/pages/${cleanSlug}`, { ...DEFAULT_FETCH_OPTIONS, ...customOptions });
    if (res.status === 404) {
      return null;
    }
    if (!res.ok) {
      console.warn(`[fetchPageContent] Non-OK status ${res.status} for page "${slug}"`);
      return null;
    }
    const json = await res.json();
    return json.data || null;
  } catch (error) {
    console.warn(`[fetchPageContent] Network error for page "${slug}":`, error.message || error);
    return null;
  }
}

// Customer Authentication & Address Book API Helpers

export async function registerCustomer(data) {
  const res = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Registration failed');
  return json;
}

export async function loginCustomer(data) {
  const res = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Login failed');
  return json;
}

export async function fetchCustomerProfile(token) {
  const res = await fetch(`${API_BASE_URL}/auth/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: 'no-store',
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to fetch profile');
  return json.user;
}

export async function addCustomerAddress(token, addressData) {
  const res = await fetch(`${API_BASE_URL}/auth/address`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(addressData),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to add address');
  return json.addresses;
}

export async function updateCustomerAddress(token, addressId, addressData) {
  const res = await fetch(`${API_BASE_URL}/auth/address/${addressId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(addressData),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to update address');
  return json.addresses;
}

export async function deleteCustomerAddress(token, addressId) {
  const res = await fetch(`${API_BASE_URL}/auth/address/${addressId}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to delete address');
  return json.addresses;
}

export async function setDefaultCustomerAddress(token, addressId) {
  const res = await fetch(`${API_BASE_URL}/auth/address/${addressId}/default`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to set default address');
  return json.addresses;
}

export async function updateCustomerProfile(token, profileData) {
  const res = await fetch(`${API_BASE_URL}/auth/profile`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(profileData),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to update profile');
  return json.user;
}

export async function validateCartApi(items = []) {
  try {
    const res = await fetch(`${API_BASE_URL}/products/validate-cart`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ items }),
      cache: 'no-store',
    });
    if (!res.ok) {
      throw new Error('Failed to validate cart items');
    }
    const json = await res.json();
    return json;
  } catch (error) {
    console.error('Error validating cart:', error);
    return null;
  }
}

export async function createOrderApi(token, orderPayload) {
  const res = await fetch(`${API_BASE_URL}/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(orderPayload),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to place order');
  return json;
}

export async function fetchMyOrdersApi(token) {
  const res = await fetch(`${API_BASE_URL}/orders/my-orders`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: 'no-store',
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to fetch orders');
  return json.orders || [];
}

export async function fetchOrderDetailsApi(token, idOrNumber) {
  const res = await fetch(`${API_BASE_URL}/orders/${idOrNumber}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: 'no-store',
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to fetch order details');
  return json.order;
}

export async function cancelOrderApi(token, idOrNumber, reason) {
  const res = await fetch(`${API_BASE_URL}/orders/${idOrNumber}/cancel`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ reason }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to cancel order');
  return json;
}

export async function requestReturnApi(token, idOrNumber, { reason, comments }) {
  const res = await fetch(`${API_BASE_URL}/orders/${idOrNumber}/return-request`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ reason, comments }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to submit return request');
  return json;
}

export async function fetchAdminOrdersApi(adminToken, params = {}) {
  const query = new URLSearchParams();
  if (params.status && params.status !== 'All') query.set('status', params.status);
  if (params.tab) query.set('tab', params.tab);
  if (params.search) query.set('search', params.search);
  if (params.page) query.set('page', params.page);
  if (params.limit) query.set('limit', params.limit);

  const res = await fetch(`${API_BASE_URL}/orders/admin/all?${query.toString()}`, {
    headers: {
      Authorization: `Bearer ${adminToken}`,
    },
    cache: 'no-store',
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to fetch admin orders');
  return json;
}

export async function updateAdminOrderStatusApi(adminToken, idOrNumber, { orderStatus, adminNotes }) {
  const res = await fetch(`${API_BASE_URL}/orders/admin/${idOrNumber}/status`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({ orderStatus, adminNotes }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to update order status');
  return json;
}

export async function handleAdminReturnApi(adminToken, idOrNumber, { action, adminNotes }) {
  const res = await fetch(`${API_BASE_URL}/orders/admin/${idOrNumber}/return`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({ action, adminNotes }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to process return request');
  return json;
}

// Persistent MongoDB Cart APIs (User-Isolated)

export async function fetchCartApi(token) {
  const res = await fetch(`${API_BASE_URL}/cart`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: 'no-store',
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to load cart');
  return json;
}

export async function addToCartApi(token, itemPayload) {
  const res = await fetch(`${API_BASE_URL}/cart/items`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(itemPayload),
    cache: 'no-store',
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to add item to cart');
  return json;
}

export async function updateCartQuantityApi(token, itemPayload) {
  const res = await fetch(`${API_BASE_URL}/cart/items`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(itemPayload),
    cache: 'no-store',
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to update cart quantity');
  return json;
}

export async function removeFromCartApi(token, itemPayload) {
  const res = await fetch(`${API_BASE_URL}/cart/items`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(itemPayload),
    cache: 'no-store',
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to remove item from cart');
  return json;
}

export async function clearCartApi(token) {
  const res = await fetch(`${API_BASE_URL}/cart`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: 'no-store',
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to clear cart');
  return json;
}

// Persistent MongoDB Wishlist APIs (User-Isolated)

export async function fetchWishlistApi(token) {
  const res = await fetch(`${API_BASE_URL}/wishlist`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: 'no-store',
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to load wishlist');
  return json;
}

export async function addToWishlistApi(token, itemPayload) {
  const res = await fetch(`${API_BASE_URL}/wishlist/items`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(itemPayload),
    cache: 'no-store',
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to add to wishlist');
  return json;
}

export async function toggleWishlistApi(token, itemPayload) {
  const res = await fetch(`${API_BASE_URL}/wishlist/toggle`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(itemPayload),
    cache: 'no-store',
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to update wishlist');
  return json;
}

export async function removeFromWishlistApi(token, itemPayload) {
  const res = await fetch(`${API_BASE_URL}/wishlist/items`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(itemPayload),
    cache: 'no-store',
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to remove from wishlist');
  return json;
}

export async function clearWishlistApi(token) {
  const res = await fetch(`${API_BASE_URL}/wishlist`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: 'no-store',
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || 'Failed to clear wishlist');
  return json;
}



