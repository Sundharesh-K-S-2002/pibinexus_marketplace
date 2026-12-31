export function formatFullName(firstName, lastName, fallback = '') {
  const full = [firstName, lastName]
    .map((part) => (typeof part === 'string' ? part.trim() : ''))
    .filter(Boolean)
    .join(' ');
  return full || fallback;
}
