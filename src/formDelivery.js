const configuredProvider = import.meta.env?.VITE_FORM_PROVIDER;
export const FORM_PROVIDER = ['netlify', 'netlify-relay'].includes(configuredProvider) ? configuredProvider : 'formsubmit';
export const DELIVERY_NAME = FORM_PROVIDER !== 'formsubmit' ? 'Netlify' : 'FormSubmit';
export const DELIVERY_PRIVACY_URL = FORM_PROVIDER !== 'formsubmit' ? 'https://www.netlify.com/privacy/' : 'https://formsubmit.co/privacy.pdf';

// URL-encoded form posts avoid the extra CORS preflight required by JSON.
// Never retry a POST automatically: a missing reply can still mean it was received.
export async function deliverForm(fields, { signal, kind = 'contact', provider = FORM_PROVIDER } = {}) {
 if (provider === 'netlify-relay') return deliverThroughNetlify(fields, { signal, kind });
 const netlify = provider === 'netlify';
 const body = netlify ? new URLSearchParams({
  'form-name': kind === 'thought' ? 'life-thought' : 'portfolio-contact',
  'bot-field': '', message: fields.message, subject: fields._subject,
  source_page: fields._url,
  ...(kind === 'contact' ? { name: fields.name, email: fields.email } : {})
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

// GitHub Pages cannot run a form backend. The trusted Netlify frame makes
// the same same-origin submission used by the working Netlify portfolio.
function deliverThroughNetlify(fields, { signal, kind }) {
 return new Promise((resolve, reject) => {
  if (signal?.aborted) { reject(new DOMException('Request cancelled', 'AbortError')); return; }
  const origin = 'https://atharvame.netlify.app';
  const frame = document.createElement('iframe');
  const id = crypto.randomUUID();
  let sent = false;
  frame.hidden = true;
  frame.title = 'Secure form delivery';
  frame.setAttribute('aria-hidden', 'true');
  frame.src = `${origin}/form-relay.html`;
  const cleanup = () => {
   window.removeEventListener('message', receive);
   signal?.removeEventListener('abort', abort);
   frame.remove();
  };
  const fail = error => { cleanup(); reject(error); };
  const abort = () => fail(new DOMException('Request cancelled', 'AbortError'));
  const receive = event => {
   if (event.origin !== origin || event.source !== frame.contentWindow) return;
   const data = event.data;
   if (data?.type === 'atharva:form-ready' && !sent) {
    sent = true;
    frame.contentWindow.postMessage({ type: 'atharva:form-send', id, kind, fields }, origin);
   } else if (data?.type === 'atharva:form-result' && data.id === id && sent) {
    cleanup();
    if (data.ok === true) resolve();
    else reject(new Error(data.error || 'Netlify could not accept the message.'));
   }
  };
  frame.addEventListener('error', () => fail(new Error('Could not load the message service. Please try again.')), { once: true });
  window.addEventListener('message', receive);
  signal?.addEventListener('abort', abort, { once: true });
  document.body.append(frame);
 });
}
