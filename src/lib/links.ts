import { site } from '../data/site';

export const productionOrigin = 'https://voltcanarias.com';

export function productionUrl(path: string) {
  return new URL(path, productionOrigin).href;
}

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

export function whatsappHref(message?: string) {
  const number = `https://wa.me/${site.whatsapp}`;
  return message ? `${number}?text=${encodeURIComponent(message)}` : number;
}
