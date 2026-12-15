// A quiet ignition/air rush, generated locally and unlocked by the rocket click.
export default function playRocketLaunchSound(duration = 2.3) {
 try {
  if (sessionStorage.getItem('atharva-entry-sound') === 'off') return;
 } catch { /* Storage is optional. */ }
 const Audio = window.AudioContext || window.webkitAudioContext;
 if (!Audio) return;
 let context;
 try {
  context = new Audio();
  void context.resume().catch(() => context.close().catch(() => {}));
  const start = context.currentTime;
  const buffer = context.createBuffer(1, context.sampleRate, context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const gain = context.createGain();
  source.buffer = buffer;
  source.loop = true;
  filter.type = 'lowpass';
  filter.Q.value = .55;
  filter.frequency.setValueAtTime(180, start);
  filter.frequency.exponentialRampToValueAtTime(1300, start + duration * .3);
  filter.frequency.exponentialRampToValueAtTime(160, start + duration);
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(.10, start + duration * .15);
  gain.gain.linearRampToValueAtTime(.07, start + duration * .45);
  gain.gain.exponentialRampToValueAtTime(.001, start + duration);
  source.connect(filter).connect(gain).connect(context.destination);
  source.start(start);
  source.stop(start + duration + .05);
  source.onended = () => {
   source.disconnect(); filter.disconnect(); gain.disconnect();
   if (context.state !== 'closed') void context.close().catch(() => {});
  };
  let stopped = false;
  return () => {
   if (stopped || context.state === 'closed') return;
   stopped = true;
   const now = context.currentTime;
   if (gain.gain.cancelAndHoldAtTime) gain.gain.cancelAndHoldAtTime(now);
   else {
    const volume = gain.gain.value;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(volume, now);
   }
   gain.gain.linearRampToValueAtTime(0, now + .08);
   source.stop(now + .1);
  };
 } catch {
  if (context) void context.close().catch(() => {});
 }
}
