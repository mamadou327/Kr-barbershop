// Sends www.aivdesigns.co.uk to aivdesigns.co.uk so Google sees one address.
// Also sends /Manda, /MANDA and the like to /manda/ (addresses here are case-sensitive).
export async function onRequest({ request, next }) {
  const url = new URL(request.url);
  let moved = false;
  if (url.hostname === 'www.aivdesigns.co.uk') {
    url.hostname = 'aivdesigns.co.uk';
    url.protocol = 'https:';
    moved = true;
  }
  const p = url.pathname;
  if (/^\/manda(\/|$)/i.test(p) && !p.startsWith('/manda')) {
    url.pathname = '/manda' + (p.slice(6) || '/');
    moved = true;
  }
  if (moved) return Response.redirect(url.toString(), 301);
  return next();
}
