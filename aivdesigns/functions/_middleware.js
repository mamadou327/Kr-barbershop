// Sends www.aivdesigns.co.uk to aivdesigns.co.uk so Google sees one address.
export async function onRequest({ request, next }) {
  const url = new URL(request.url);
  if (url.hostname === 'www.aivdesigns.co.uk') {
    url.hostname = 'aivdesigns.co.uk';
    url.protocol = 'https:';
    return Response.redirect(url.toString(), 301);
  }
  return next();
}
