import React, {forwardRef, useEffect, useImperativeHandle, useRef, useState} from 'react';
import {flushSync} from 'react-dom';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import './campaign-film.css';

export const FILM_URL = '/media/campaign-film-v1.mp4';
const CampaignFilm = forwardRef(function CampaignFilm({prepare, onActive}, ref) {
  const host = useRef(null), video = useRef(null), closeButton = useRef(null);
  const active = useRef(false), enteredFullscreen = useRef(false), startedPreload = useRef(false);
  const cachedURL = useRef(''), abort = useRef(null), restore = useRef(null), closeRef = useRef(null);
  const [open, setOpen] = useState(false), [cached, setCached] = useState(false), [needsPlay, setNeedsPlay] = useState(false);

  function close() {
    if (!active.current) return;
    active.current = false;
    video.current.pause();
    const previous = restore.current;
    if (document.fullscreenElement === host.current) {
      if (previous.fullscreen?.isConnected) previous.fullscreen.requestFullscreen().catch(() => document.exitFullscreen().catch(() => {}));
      else document.exitFullscreen().catch(() => {});
    }
    flushSync(() => { setOpen(false); onActive(false); });
    if (cachedURL.current && video.current.src !== cachedURL.current) { video.current.src = cachedURL.current; video.current.preload = 'auto'; video.current.load(); }
    document.body.style.overflow = previous.overflow;
    gsap.globalTimeline.paused(previous.gsapPaused);
    window.scrollTo({top: previous.y, left: previous.x, behavior: 'instant'});
    previous.focus?.focus({preventScroll: true});
    // Restore the page after the native fullscreen resize has settled, without moving it.
    requestAnimationFrame(() => { ScrollTrigger.refresh(); window.scrollTo({top: previous.y, left: previous.x, behavior: 'instant'}); });
  }
  closeRef.current = close;
  function play() {
    if (active.current) return;
    const el = video.current;
    restore.current = {x: scrollX, y: scrollY, overflow: document.body.style.overflow, gsapPaused: gsap.globalTimeline.paused(), focus: document.activeElement, fullscreen: document.fullscreenElement === host.current ? restore.current?.fullscreen : document.fullscreenElement};
    active.current = true;
    enteredFullscreen.current = true;
    document.body.style.overflow = 'hidden';
    gsap.globalTimeline.pause();
    // A very early click can stream immediately while background prefetch finishes.
    if (!el.getAttribute('src')) { el.src = cachedURL.current || FILM_URL; el.preload = 'auto'; el.load(); }
    el.currentTime = 0;
    el.muted = false;
    el.volume = 1;
    flushSync(() => { setOpen(true); setNeedsPlay(false); onActive(true); });
    // Both calls stay in this click's activation; never await loading or a transition.
    el.play().catch(() => { if (active.current) setNeedsPlay(true); });
    try { host.current.requestFullscreen?.().then(() => { if (active.current && document.fullscreenElement === host.current) enteredFullscreen.current = true; }).catch(() => {}); } catch { /* Viewport overlay is already visible. */ }
    closeButton.current.focus({preventScroll: true});
  }
  useImperativeHandle(ref, () => ({play}), []);

  useEffect(() => {
    if (!prepare || startedPreload.current) return;
    startedPreload.current = true;
    const controller = new AbortController(); abort.current = controller;
    (async () => {
      const hero = document.querySelector('.hero-photo');
      if (hero) await hero.decode().catch(() => {});
      if (document.readyState !== 'complete') await new Promise(resolve => window.addEventListener('load', resolve, {once: true}));
      if (controller.signal.aborted) return;
      const response = await fetch(FILM_URL, {signal: controller.signal, cache: 'force-cache', priority: 'low'});
      if (!response.ok) throw new Error('Film prefetch failed');
      cachedURL.current = URL.createObjectURL(await response.blob());
      setCached(true);
      // Never swap the source under a running/finished film. Reuse this same element.
      if (!active.current) { video.current.src = cachedURL.current; video.current.preload = 'auto'; video.current.load(); }
    })().catch(() => { /* Direct ranged playback remains available if prefetch is interrupted. */ });
  }, [prepare]);
  useEffect(() => {
    const fullscreen = () => {
      if (!active.current) return;
      if (document.fullscreenElement === host.current) enteredFullscreen.current = true;
      else if (enteredFullscreen.current) closeRef.current();
    };
    const escape = event => {
      if (active.current && event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); closeRef.current(); }
    };
    document.addEventListener('fullscreenchange', fullscreen);
    document.addEventListener('keydown', escape, true);
    return () => {
      document.removeEventListener('fullscreenchange', fullscreen);
      document.removeEventListener('keydown', escape, true);
      abort.current?.abort();
      if (cachedURL.current) URL.revokeObjectURL(cachedURL.current);
      if (active.current && restore.current) { document.body.style.overflow = restore.current.overflow; gsap.globalTimeline.paused(restore.current.gsapPaused); }
    };
  }, []);
  return <div ref={host} className="campaign-film" hidden={!open} role="dialog" aria-modal="true" aria-label="CHUN HING campaign film" data-cached={cached}>
    <video ref={video} preload="none" playsInline controls={false} loop={false} disablePictureInPicture disableRemotePlayback
      onProgress={() => { const v = video.current; host.current.dataset.buffered = v.buffered.length ? v.buffered.end(v.buffered.length - 1).toFixed(2) : '0'; }} />
    {needsPlay && <button className="campaign-film-retry" onClick={() => { video.current.play().then(() => setNeedsPlay(false)).catch(() => setNeedsPlay(true)); }}>▶ 播放影片</button>}
    <button ref={closeButton} type="button" className="campaign-film-close" aria-label="關閉影片" onClick={close}>×</button>
  </div>;
});
export default CampaignFilm;
