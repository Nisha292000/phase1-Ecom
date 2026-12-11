/**
 * Centralized API Messages and Status Strings
 * Single source of truth for all backend controllers and middlewares.
 */
const MESSAGES = {
  // Common & Server
  COMMON: {
    SERVER_ERROR: 'Internal server error. Please try again later.',
    NOT_FOUND: 'Requested resource not found.',
    VALIDATION_ERROR: 'Invalid input data provided.',
    UNAUTHORIZED: 'Access denied. Please log in to continue.',
    FORBIDDEN: 'You do not have permission to perform this action.',
    BAD_REQUEST: 'Bad request. Please verify your inputs.',
  },

  // Authentication & Users
  AUTH: {
    REGISTER_SUCCESS: 'Account created successfully!',
    LOGIN_SUCCESS: 'Logged in successfully!',
    LOGOUT_SUCCESS: 'Logged out successfully.',
    INVALID_CREDENTIALS: 'Invalid email/phone or password.',
    USER_EXISTS: 'User with this email or phone already exists.',
    USER_NOT_FOUND: 'User account not found.',
    USER_DEACTIVATED: 'Your account has been deactivated. Please contact support.',
    PROFILE_UPDATED: 'Profile updated successfully.',
    ADDRESS_ADDED: 'Delivery address added successfully.',
    ADDRESS_UPDATED: 'Delivery address updated successfully.',
    ADDRESS_DELETED: 'Delivery address removed.',
    TOKEN_EXPIRED: 'Session expired. Please log in again.',
  },

  // Products
  PRODUCT: {
    NOT_FOUND: 'Product not found or is no longer available.',
    CREATED: 'Product created successfully.',
    UPDATED: 'Product updated successfully.',
    DELETED: 'Product deleted successfully.',
    SOFT_DELETED: 'Product has been deactivated/deleted safely.',
    RESTORED: 'Product restored successfully.',
    PRICE_MRP_ERROR: 'Selling price cannot be greater than original MRP.',
    OUT_OF_STOCK: 'Selected variant is out of stock.',
    SLUG_EXISTS: 'A product with this URL slug already exists.',
  },

  // Categories
  CATEGORY: {
    NOT_FOUND: 'Category not found.',
    CREATED: 'Category created successfully.',
    UPDATED: 'Category updated successfully.',
    DELETED: 'Category deleted successfully.',
  },

  // Cart & Wishlist
  CART: {
    ITEM_ADDED: 'Item added to your cart.',
    ITEM_REMOVED: 'Item removed from your cart.',
    QUANTITY_UPDATED: 'Cart quantity updated.',
    ITEM_UNAVAILABLE: 'One or more items in your cart are no longer available.',
    STOCK_LIMIT_EXCEEDED: 'Cannot add more items. Available stock reached.',
  },

  // Orders & COD Checkout
  ORDER: {
    PLACED_SUCCESS: 'Order placed successfully!',
    NOT_FOUND: 'Order not found.',
    STATUS_UPDATED: 'Order status updated successfully.',
    CANCEL_SUCCESS: 'Order cancelled successfully and inventory restored.',
    CANCEL_NOT_ALLOWED: 'Order cannot be cancelled as it has already been dispatched.',
    ALREADY_CANCELLED: 'This order is already cancelled.',
    DISPATCHED_CANNOT_CANCEL: 'Order has already been dispatched. Cancellation is not possible at this stage. Please decline delivery when the package arrives.',
    DELIVERED_CANNOT_CANCEL: 'Delivered orders cannot be cancelled. You can request a return instead.',
    CANCEL_STATUS_INVALID: (status) => `Order cannot be cancelled in status "${status}".`,
    RETURN_REQUESTED: 'Return request submitted successfully. Our support team will review it shortly.',
    RETURN_REASON_REQUIRED: 'Please select a reason for the return request.',
    RETURN_ALREADY_REQUESTED: 'A return request has already been submitted for this order and is under review.',
    RETURN_ONLY_DELIVERED: 'Returns can only be requested after the order has been delivered.',
    RETURN_WINDOW_EXPIRED: (days) => `The return window of ${days} days has passed since delivery.`,
    RETURN_PROCESSED: 'Return request status updated.',
    RETURN_APPROVED: 'Return request approved and inventory restored.',
    RETURN_REJECTED: 'Return request rejected successfully.',
    INVALID_STATUS: 'Invalid order status transition provided.',
    EMPTY_CART: 'Your cart is empty. Cannot place an order.',
    ADDRESS_REQUIRED: 'Please provide a complete delivery address with phone number and pincode.',
    UNAUTHORIZED: 'Access denied to this order.',
    ITEM_UNAVAILABLE: (title) => `Product "${title}" is no longer available. Please update your cart.`,
    INSUFFICIENT_STOCK: (title, stock) => `Insufficient stock for "${title}". Only ${stock} units available.`,
  },

  // Settings & Shipping
  SETTINGS: {
    FETCHED: 'Store settings retrieved successfully.',
    UPDATED: 'Store settings updated successfully.',
  },
};

module.exports = MESSAGES;
