/**
 * Reads one saved value. Anything could be in storage, such as data from an
 * older version, so a value that isn't valid is ignored.
 */
export const readSaved = <T>(
  saved: unknown,
  key: string,
  isValid: (value: unknown) => value is T,
  fallback: T,
): T => {
  if (typeof saved !== "object" || saved === null) {
    return fallback;
  }

  const value: unknown = new Map<string, unknown>(Object.entries(saved)).get(
    key,
  );

  return isValid(value) ? value : fallback;
};
