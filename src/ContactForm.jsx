import { useEffect, useRef, useState } from 'react';
import { deliverForm, deliveryError } from './formDelivery';

const recipient = 'atharva10103@gmail.com';

export default function ContactForm() {
 const [status, setStatus] = useState('idle');
 const [errorDetail, setErrorDetail] = useState('');
 const request = useRef(null);
 const sending = status === 'sending';
 useEffect(() => () => { request.current?.abort(); request.current = null; }, []);

 const submit = async event => {
  event.preventDefault();
  if (request.current) return;
  const form = event.currentTarget;
  const values = new FormData(form);
  if (values.get('_honey')) return;
  for (const field of ['name', 'message']) {
   if (!String(values.get(field) || '').trim()) {
    form.elements.namedItem(field).setCustomValidity('Please enter a value.');
    form.reportValidity();
    return;
   }
  }
  const name = String(values.get('name')).trim();
  const email = String(values.get('email')).trim();
  const controller = new AbortController();
  request.current = controller;
  setStatus('sending');
  setErrorDetail('');
  const timeout = window.setTimeout(() => controller.abort(), 15000);
  try {
   await deliverForm({
     name, email, message: String(values.get('message')).trim(),
     _replyto: email, _subject: `Portfolio enquiry from ${name}`,
     _template: 'table', _captcha: 'false', _honey: '', _url: window.location.href
   }, { signal: controller.signal });
   if (request.current !== controller) return;
   form.reset();
   setStatus('success');
  } catch (error) {
   if (request.current === controller) {
    setErrorDetail(deliveryError(error, controller.signal.aborted));
    setStatus('error');
   }
  } finally {
   window.clearTimeout(timeout);
   if (request.current === controller) request.current = null;
  }
 };
 const clearStatus = () => { if (!request.current) setStatus('idle'); };

 return <form onSubmit={submit} aria-busy={sending}>
  <div className="form-heading"><span>Start a conversation</span><h3>Tell me a little about your idea.</h3></div>
  <label htmlFor="contact-name">Name</label>
  <input id="contact-name" required name="name" autoComplete="name" maxLength={120} placeholder="Your name" readOnly={sending} onInput={event => { event.currentTarget.setCustomValidity(''); clearStatus(); }} />
  <label htmlFor="contact-email">Email</label>
  <input id="contact-email" required type="email" name="email" autoComplete="email" maxLength={254} placeholder="you@example.com" readOnly={sending} onInput={clearStatus} />
  <label htmlFor="contact-message">Message</label>
  <textarea id="contact-message" required name="message" rows={4} maxLength={2000} placeholder="What are you building?" readOnly={sending} onInput={event => { event.currentTarget.setCustomValidity(''); clearStatus(); }} />
  <input type="text" name="_honey" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ display: 'none' }} />
  <button className="button button-primary" type="submit" disabled={sending}>{sending ? 'Sending…' : 'Send message'} <span className="icon-mark" aria-hidden="true">↗</span></button>
  <p className="form-note">Your message will be sent directly to my inbox.</p>
  {status !== 'idle' && <p className={`form-note form-feedback is-${status}`} role="status" aria-live="polite">
   {sending && 'Sending your message…'}
   {status === 'success' && 'Message submitted. Thank you — I’ll get back to you soon.'}
   {status === 'error' && <>Could not confirm delivery. {errorDetail} Your message is still here. You can also email <a href={`mailto:${recipient}`}>{recipient}</a> directly.</>}
  </p>}
 </form>;
}
