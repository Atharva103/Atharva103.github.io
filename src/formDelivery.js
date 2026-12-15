export const FORM_PROVIDER = import.meta.env?.VITE_FORM_PROVIDER === 'netlify' ? 'netlify' : 'formsubmit';
export const DELIVERY_NAME = FORM_PROVIDER === 'netlify' ? 'Netlify' : 'FormSubmit';
export const DELIVERY_PRIVACY_URL = FORM_PROVIDER === 'netlify' ? 'https://www.netlify.com/privacy/' : 'https://formsubmit.co/privacy.pdf';

// URL-encoded form posts avoid the extra CORS preflight required by JSON.
// Never retry a POST automatically: a missing reply can still mean it was received.
export async function deliverForm(fields, { signal, kind = 'contact', provider = FORM_PROVIDER } = {}) {
 const netlify = provider === 'netlify';
 const body = netlify ? new URLSearchParams({
  'form-name': kind === 'thought' ? 'life-thought' : 'portfolio-contact',
  'bot-field': '', message: fields.message, subject: fields._subject,
  source_page: fields._url,
  ...(kind === 'contact' ? { name: fields.name, email: fields.email } : { approximate_origin: fields.approximate_origin })
 }) : new URLSearchParams(fields);
 const response = await fetch(netlify ? '/' : 'https://formsubmit.co/ajax/atharva10103@gmail.com', {
  method: 'POST', headers: { Accept: 'application/json' },
  credentials: netlify ? 'same-origin' : 'omit', referrerPolicy: 'no-referrer', signal, body
 });
 if (netlify) {
  if (!response.ok) throw new Error(`Netlify did not accept the message (HTTP ${response.status}). Check form detection and deployment setup.`);
  return;
 }
 const result = await response.json().catch(() => null);
 if (!response.ok || (result?.success !== true && result?.success !== 'true')) {
  throw new Error(typeof result?.message === 'string' ? result.message : `FormSubmit did not accept the request (HTTP ${response.status}).`);
 }
}

export function deliveryError(error, aborted) {
 if (aborted) return `${DELIVERY_NAME} did not reply in time. Delivery is unconfirmed; retrying may send a duplicate.`;
 if (error instanceof TypeError) return `Could not reach ${DELIVERY_NAME}. Check your connection or browser extensions.`;
 return error.message || 'The submission service could not accept the message.';
}
