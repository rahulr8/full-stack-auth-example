/**
 * Email validation using a basic regex pattern
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Check if a string is not empty after trimming whitespace
 */
export const isNotEmpty = (value: string): boolean => {
  return value.trim() !== "";
};

/**
 * Check if password meets minimum length requirement
 */
export const isValidPasswordLength = (password: string): boolean => {
  return password.length >= 6;
};

/**
 * Validate login form fields
 */
export const isValidLoginForm = (email: string, password: string): boolean => {
  return isNotEmpty(email) && isValidEmail(email) && isNotEmpty(password);
};

/**
 * Validate reset password form fields
 */
export const isValidResetPasswordForm = (
  newPassword: string,
  confirmPassword: string
): boolean => {
  return (
    isNotEmpty(newPassword) &&
    isNotEmpty(confirmPassword) &&
    isValidPasswordLength(newPassword)
  );
};

/**
 * Validate reset password form fields for button enable/disable (without checking if passwords match)
 */
export const isValidResetPasswordFields = (
  newPassword: string,
  confirmPassword: string
): boolean => {
  return (
    isNotEmpty(newPassword) &&
    isNotEmpty(confirmPassword) &&
    isValidPasswordLength(newPassword)
  );
};
