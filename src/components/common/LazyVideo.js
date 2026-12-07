'use client';
import { useEffect, useRef, useState } from 'react';

/**
 * A muted, looping banner video that downloads nothing until
 *  - the page has finished loading (so it never slows the first view), and
 *  - it is on screen (or close to it), and
 *  - `active` is true (carousels pass false for slides that are not showing).
 * Once started it stays loaded. Banner videos are 8-10 MB each, so this keeps
 * the home page light on mobile data.
 */
export default function LazyVideo({ src, active = true, videoRef, className, style, ...rest }) {
  const ownRef = useRef(null);
  const [load, setLoad] = useState(false);

  const setRefs = (node) => {
    ownRef.current = node;
    if (typeof videoRef === 'function') videoRef(node);
    else if (videoRef) videoRef.current = node;
  };

  useEffect(() => {
    if (load || !active || !src) return undefined;
    const el = ownRef.current;
    if (!el) return undefined;

    let io = null;
    const watch = () => {
      if (typeof IntersectionObserver === 'undefined') { setLoad(true); return; }
      io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setLoad(true);
          io.disconnect();
        }
      }, { rootMargin: '200px 0px' });
      io.observe(el);
    };

    if (document.readyState === 'complete') watch();
    else window.addEventListener('load', watch, { once: true });

    return () => {
      window.removeEventListener('load', watch);
      io?.disconnect();
    };
  }, [load, active, src]);

  return (
    <video
      ref={setRefs}
      src={load ? src : undefined}
      autoPlay
      loop
      muted
      playsInline
      preload={load ? 'auto' : 'none'}
      className={className}
      style={style}
      {...rest}
    />
  );
}
