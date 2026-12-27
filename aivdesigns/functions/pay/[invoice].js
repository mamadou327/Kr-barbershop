// Short payment links for invoices: aivdesigns.co.uk/pay/<invoice number>
// To add one, put the invoice number in lower case and its Stripe payment link below.
const LINKS = {
  'ypa-2701': 'https://buy.stripe.com/fZu6oGgEf07m8BW6xZ4Vy01',
};

export async function onRequest({ params, next }) {
  const key = String(params.invoice).toLowerCase();
  if (!Object.hasOwn(LINKS, key)) return next();
  return new Response(null, {
    status: 302,
    headers: {
      Location: LINKS[key],
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });
}
