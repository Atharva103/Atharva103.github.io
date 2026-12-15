import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import approximateRegion from './approximateRegion';
import { deliverForm, deliveryError, DELIVERY_NAME, DELIVERY_PRIVACY_URL } from '../formDelivery';
import './anonymous-thought.css';

const WORD_LIMIT = 200;
const countWords = value => value.trim() ? value.trim().split(/\s+/u).length : 0;

export default function AnonymousThought({ onClose }) {
 const dialog = useRef(null), title = useRef(null), request = useRef(null);
 const [message, setMessage] = useState(''), [status, setStatus] = useState('idle');
 const [errorDetail, setErrorDetail] = useState('');
 const words = countWords(message), sending = status === 'sending';
 const tooLong = words > WORD_LIMIT;
 const close = useRef(onClose);
 close.current = onClose;
 useEffect(() => {
  const previousFocus = document.activeElement;
  const previousOverflow = document.documentElement.style.overflow;
  const element = dialog.current;
  element.showModal();
  title.current?.focus({ preventScroll: true });
  document.documentElement.style.overflow = 'hidden';
  const cancel = event => { event.preventDefault(); close.current(); };
  element.addEventListener('cancel', cancel);
  return () => {
   request.current?.abort(); request.current = null;
   element.removeEventListener('cancel', cancel);
   element.close();
   document.documentElement.style.overflow = previousOverflow;
   if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus({ preventScroll: true });
  };
 }, []);

 const submit = async event => {
  event.preventDefault();
  if (request.current || !message.trim() || tooLong) return;
  if (new FormData(event.currentTarget).get('_honey')) return;
  const controller = new AbortController();
  request.current = controller;
  const timeout = setTimeout(() => controller.abort(), 15000);
  setStatus('sending');
  setErrorDetail('');
  try {
   const region = await approximateRegion(controller.signal);
   if (controller.signal.aborted) throw new DOMException('Request cancelled', 'AbortError');
   await deliverForm({
     message: message.trim(), approximate_origin: region, _subject: 'Anonymous thought — Life portfolio',
     _template: 'table', _captcha: 'false', _honey: '',
     _url: `${location.origin}${location.pathname}#life`
   }, { signal: controller.signal, kind: 'thought' });
   if (request.current !== controller) return;
   setMessage(''); setStatus('success');
  } catch (error) {
   if (request.current === controller) {
    setErrorDetail(deliveryError(error, controller.signal.aborted));
    setStatus('error');
   }
  } finally {
   clearTimeout(timeout);
   if (request.current === controller) request.current = null;
  }
 };

 return createPortal(<dialog className="anonymous-thought" ref={dialog} aria-labelledby="anonymous-thought-title">
  <div className="anonymous-thought-shell">
   <button className="anonymous-thought-back" type="button" onClick={onClose}><span aria-hidden="true">←</span> Back to the view</button>
   <div className="anonymous-thought-content">
    <p className="anonymous-thought-eyebrow">A little beyond the spoken.</p>
    <h2 id="anonymous-thought-title" ref={title} tabIndex={-1}>A thought,<br/><em>without a name.</em></h2>
    <form onSubmit={submit} aria-busy={sending}>
     <label htmlFor="anonymous-message">Write your thoughts…</label>
     <textarea id="anonymous-message" name="message" required rows={6} maxLength={3000} value={message} readOnly={sending}
      placeholder="Whatever’s on your mind."
      aria-describedby="anonymous-word-count anonymous-privacy" aria-invalid={tooLong || undefined}
      onChange={event => { setMessage(event.target.value); if (!request.current) setStatus('idle'); }} />
     <p id="anonymous-privacy" className="anonymous-thought-privacy">Send me an anonymous message—share what you think about me, or anything on your mind, without revealing who you are.</p>
     <div className="anonymous-thought-actions">
      <small id="anonymous-word-count" data-invalid={tooLong || undefined}>{words} / {WORD_LIMIT} words</small>
      <button type="submit" disabled={sending || !words || tooLong}>{sending ? 'Sending…' : 'Send thought'} <span aria-hidden="true">↗</span></button>
     </div>
     <input type="text" name="_honey" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ display: 'none' }} />
     {status !== 'idle' && <p className="anonymous-thought-feedback" role="status" aria-live="polite" data-error={status === 'error' || undefined}>
      {sending && 'Sending your thought…'}
      {status === 'success' && 'Your thought has been submitted. Thank you for leaving a little of your world here.'}
      {status === 'error' && <>Could not confirm delivery. {errorDetail} Your thought is still here — please try again.</>}
     </p>}
    </form>
   </div>
  </div>
 </dialog>, document.body);
}
