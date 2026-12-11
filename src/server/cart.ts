import type { APIRoute } from 'astro';
import { woo } from '../lib/commerce';
import { getEditorialProduct } from '../lib/editorial';
import { makeCartDestination, sellableChoices } from '../lib/woo';
import { productUrl } from '../data/catalog';

export const prerender = false;

export const POST: APIRoute = async ({ request, redirect }) => {
  const data = await request.formData().catch(() => null);
  const slug = data?.get('slug');
  const item = data?.get('item');
  if (typeof slug !== 'string' || typeof item !== 'string' || !/^\d+$/.test(item)) {
    return new Response('Solicitud de carrito inválida.', { status: 400 });
  }
  const editorial = await getEditorialProduct(slug);
  if (!editorial) return redirect('/tienda/', 303);

  const commerce = await woo.resolve(editorial);
  const current = sellableChoices(commerce).find((choice) => String(choice.id) === item);
  if (!current || !woo.cartUrl) return redirect(`${productUrl(editorial)}?carrito=no-disponible`, 303);

  return redirect(makeCartDestination(woo.cartUrl, current).href, 303);
};
