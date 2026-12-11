export function safeHref(value: unknown) {
  if (typeof value !== 'string') return undefined;
  if (value.startsWith('/') && !value.startsWith('//') && !value.includes('\\')) return value;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : undefined;
  } catch {
    return undefined;
  }
}

export function publicHref(value: string) {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return value.startsWith('/') && !value.startsWith('//') ? `${base}${value}` : value;
}
