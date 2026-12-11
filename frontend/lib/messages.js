/**
 * Centralized User-Facing UI Messages
 * Single source of truth for frontend notifications, alerts, and toasts.
 */
export const UI_MESSAGES = {
  // Authentication & Profile
  AUTH: {
    LOGIN_REQUIRED: 'Please login to proceed with your order.',
    LOGIN_SUCCESS: 'Logged in successfully! Welcome back.',
    LOGOUT_SUCCESS: 'Logged out successfully.',
    REGISTER_SUCCESS: 'Account created successfully! Welcome to DeopersIndia.',
    SESSION_EXPIRED: 'Session expired. Please log in again.',
    PROFILE_UPDATED: 'Profile updated successfully.',
    ADDRESS_ADDED: 'New address added to your address book.',
    ADDRESS_UPDATED: 'Address updated successfully.',
    ADDRESS_DELETED: 'Address removed successfully.',
    DEFAULT_ADDRESS_UPDATED: 'Default delivery address updated.',
    ADDRESS_COPIED: 'Address copied to clipboard!',
    NAME_REQUIRED: 'Please enter your full name.',
    ADDRESS_FIELDS_REQUIRED: 'Please fill in all required address fields.',
    VALID_PHONE_REQUIRED: 'Please enter a valid 10-digit mobile number.',
    PASSWORDS_MISMATCH: 'Passwords do not match. Please check again.',
  },

  // Cart & Shopping Bag
  CART: {
    ITEM_ADDED: 'Item added to your shopping bag!',
    ITEM_REMOVED: 'Item removed from your cart.',
    QUANTITY_UPDATED: 'Cart quantity updated.',
    MAX_STOCK_REACHED: 'Maximum available stock limit reached.',
    SELECT_VARIANT_FIRST: 'Please select size and color before adding to cart.',
    ITEM_UNAVAILABLE: (title) => `Notice: "${title}" is no longer available and was removed from your cart.`,
    FREE_SHIPPING_UNLOCKED: 'Congratulations! You unlocked FREE Delivery.',
    ADD_MORE_FOR_FREE_SHIPPING: (remaining) => `Add ₹${remaining} more to get FREE Delivery!`,
  },

  // Wishlist
  WISHLIST: {
    ADDED: 'Saved to your Wishlist!',
    REMOVED: 'Removed from your Wishlist.',
    MOVED_TO_CART: 'Item moved from Wishlist to Cart!',
  },

  // Checkout & Orders
  CHECKOUT: {
    ORDER_PLACED_SUCCESS: 'Your order has been placed successfully! (Cash on Delivery)',
    SELECT_ADDRESS: 'Please select or add a delivery address to proceed.',
    PINCODE_REQUIRED: 'Please enter a valid 6-digit delivery pincode.',
    PHONE_REQUIRED: 'Please enter a valid 10-digit mobile number.',
    EMPTY_CART: 'Your cart is empty. Please add items to checkout.',
  },

  // Order Lifecycle
  ORDERS: {
    CANCEL_CONFIRM: 'Are you sure you want to cancel this order?',
    CANCEL_SUCCESS: 'Order cancelled successfully. Reserved stock has been restored.',
    CANCEL_FAILED: 'Failed to cancel order.',
    CANCEL_FAILED_DISPATCHED: 'This order has already been dispatched and cannot be cancelled online.',
    RETURN_SUBMITTED: 'Return request submitted successfully. Our support team will review it shortly.',
    RETURN_FAILED: 'Failed to submit return request.',
    CANCEL_REASONS: [
      'Ordered by mistake / Duplicate order',
      'Found better price / deal elsewhere',
      'Need to change delivery address or phone number',
      'Estimated delivery time is too long',
      'Item no longer needed / Changed my mind',
      'Other reason',
    ],
    RETURN_REASONS: [
      'Size / Fit issue (Too small or too large)',
      'Damaged or defective item received',
      'Received wrong item / wrong variant',
      'Product quality not as expected',
      'Item differs from website description',
      'Other reason',
    ],
  },

  // Admin Orders & Returns
  ADMIN_ORDERS: {
    FETCH_FAILED: 'Failed to load orders. Please refresh the page.',
    STATUS_UPDATED: 'Order status updated successfully.',
    STATUS_UPDATE_FAILED: 'Failed to update order status.',
    RETURN_APPROVED: 'Return request approved! Reserved stock restored to inventory.',
    RETURN_REJECTED: 'Return request rejected successfully.',
    RETURN_ACTION_FAILED: 'Failed to process return request.',
    REJECT_REASON_REQUIRED: 'Please provide feedback/reason for rejection.',
    SELECT_VALID_STATUS: 'Please select an order status.',
    COPY_ORDER_NUMBER: 'Order ID copied to clipboard!',
    NO_ORDERS_FOUND: 'No orders found matching your search or filter.',
    NO_RETURNS_FOUND: 'No return requests found.',
  },

  // Generic & Fallbacks
  COMMON: {
    SOMETHING_WENT_WRONG: 'Something went wrong. Please try again.',
    NETWORK_ERROR: 'Unable to connect to the server. Please check your internet.',
    SAVED_SUCCESSFULLY: 'Changes saved successfully!',
  },
};

export default UI_MESSAGES;
