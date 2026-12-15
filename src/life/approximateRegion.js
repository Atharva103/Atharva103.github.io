const unavailable = 'Unavailable (location lookup failed or was blocked)';
const clean = value => typeof value === 'string'
 ? value.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 100) : '';

// Invoked only when the visitor sends the disclosed form. Retain only coarse
// place names, never the response's raw IP, coordinates, postal code or device data.
export default async function approximateRegion(signal) {
 const lookup = new AbortController();
 const abort = () => lookup.abort();
 if (signal?.aborted) return unavailable;
 signal?.addEventListener('abort', abort, { once: true });
 const timeout = setTimeout(abort, 3000);
 try {
  const response = await fetch('https://free.freeipapi.com/api/v1/json', {
   signal: lookup.signal, credentials: 'omit', referrerPolicy: 'no-referrer',
   headers: { Accept: 'application/json' }
  });
  if (!response.ok) return unavailable;
  const data = await response.json();
  const places = [...new Set([data.cityName, data.regionName, data.countryName].map(clean).filter(Boolean))];
  return places.length ? `${places.join(', ')} (IP-based estimate; may be inaccurate)` : unavailable;
 } catch {
  return unavailable;
 } finally {
  clearTimeout(timeout);
  signal?.removeEventListener('abort', abort);
 }
}
