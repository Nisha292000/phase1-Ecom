import { UI_MESSAGES } from './messages';

/**
 * Safely extracts a user-readable error message from various error formats
 * (Axios responses, Fetch JSON, JS Error instances, or raw strings).
 *
 * @param {*} error - Caught error object or response
 * @param {string} [fallbackMessage] - Fallback message if nothing found
 * @returns {string} Human-readable error message
 */
export function getErrorMessage(error, fallbackMessage = UI_MESSAGES.COMMON.SOMETHING_WENT_WRONG) {
  if (!error) return fallbackMessage;

  // If already a plain string
  if (typeof error === 'string') return error;

  // Axios or Fetch response data message
  if (error.response?.data?.message) {
    return error.response.data.message;
  }

  // Direct error.data.message
  if (error.data?.message) {
    return error.data.message;
  }

  // Standard JS Error message
  if (error.message && typeof error.message === 'string') {
    // Avoid showing raw network errors
    if (error.message.includes('Network Error') || error.message.includes('Failed to fetch')) {
      return UI_MESSAGES.COMMON.NETWORK_ERROR;
    }
    return error.message;
  }

  return fallbackMessage;
}

/**
 * One-liner to show an error toast extracting the exact backend message.
 * Supports both signatures:
 *   showErrorToast(toast, error, title)
 *   showErrorToast(error, title)
 *
 * @param {Object|*} toastOrError - toast instance from useToast() OR error directly
 * @param {*} [errorOrTitle] - error object or optional title string
 * @param {string} [maybeTitle='Error'] - optional title
 */
export function showErrorToast(toastOrError, errorOrTitle, maybeTitle = 'Error') {
  let toastInstance = null;
  let rawError = null;
  let title = 'Error';

  if (toastOrError && typeof toastOrError.error === 'function') {
    toastInstance = toastOrError;
    rawError = errorOrTitle;
    title = maybeTitle || 'Error';
  } else {
    rawError = toastOrError;
    title = typeof errorOrTitle === 'string' ? errorOrTitle : maybeTitle || 'Error';
    if (typeof window !== 'undefined' && window.__appToast && typeof window.__appToast.error === 'function') {
      toastInstance = window.__appToast;
    }
  }

  const message = getErrorMessage(rawError);

  if (toastInstance && typeof toastInstance.error === 'function') {
    toastInstance.error(message, title);
  } else if (typeof window !== 'undefined' && window.__appToast && typeof window.__appToast.error === 'function') {
    window.__appToast.error(message, title);
  } else {
    console.error(`[Toast Error] ${title ? `${title}: ` : ''}${message}`);
  }
}

/**
 * One-liner to show a success toast.
 * Supports both signatures:
 *   showSuccessToast(toast, message, title)
 *   showSuccessToast(message, title)
 *
 * @param {Object|string} toastOrMessage - toast instance from useToast() OR message string directly
 * @param {string} [messageOrTitle] - success message string or optional title
 * @param {string} [maybeTitle='Success'] - optional title
 */
export function showSuccessToast(toastOrMessage, messageOrTitle, maybeTitle = 'Success') {
  let toastInstance = null;
  let message = '';
  let title = 'Success';

  if (toastOrMessage && typeof toastOrMessage.success === 'function') {
    toastInstance = toastOrMessage;
    message = messageOrTitle;
    title = maybeTitle || 'Success';
  } else {
    message = typeof toastOrMessage === 'string' ? toastOrMessage : String(toastOrMessage || '');
    title = typeof messageOrTitle === 'string' ? messageOrTitle : maybeTitle || 'Success';
    if (typeof window !== 'undefined' && window.__appToast && typeof window.__appToast.success === 'function') {
      toastInstance = window.__appToast;
    }
  }

  if (toastInstance && typeof toastInstance.success === 'function') {
    toastInstance.success(message, title);
  } else if (typeof window !== 'undefined' && window.__appToast && typeof window.__appToast.success === 'function') {
    window.__appToast.success(message, title);
  } else {
    console.log(`[Toast Success] ${title ? `${title}: ` : ''}${message}`);
  }
}

export default {
  getErrorMessage,
  showErrorToast,
  showSuccessToast,
};
