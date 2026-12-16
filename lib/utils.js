/**
 * Merge conditional class names cleanly.
 * @param {...(string | false | null | undefined)} inputs
 * @returns {string}
 */
export function cn(...inputs) {
  return inputs.filter(Boolean).join(" ");
}

