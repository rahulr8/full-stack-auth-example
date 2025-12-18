/**
 * Check if code is running in browser environment
 */
export const isBrowser = () => typeof window !== "undefined";

export const LOCAL_STORAGE_KEYS = {
  ACTIVE_ORG: "ACTIVE_ORG",
};

/**
 * Set a value in local storage with the specified key
 */
export const setLocalStorage = <T>(key: string, value: T): void => {
  if (!isBrowser()) return;

  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error("Error setting local storage:", error);
  }
};

/**
 * Get a value from local storage by key
 */
export const getLocalStorage = <T>(
  key: string,
  defaultValue?: T
): T | undefined => {
  if (!isBrowser()) return defaultValue;

  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error("Error getting local storage:", error);
    return defaultValue;
  }
};

/**
 * Remove a value from local storage by key
 */
export const removeLocalStorage = (key: string) => {
  if (!isBrowser()) return;

  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error("Error removing local storage:", error);
  }
};
