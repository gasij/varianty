import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Zap } from 'lucide-react';

export function Reveal({ children, className = '' }) {
  const ref = useRef(null);
  const reduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (reduceMotion || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setVisible(true);
      observer.disconnect();
    }, { rootMargin: '0px 0px -24px' });
    observer.observe(node);
    return () => observer.disconnect();
  }, [reduceMotion]);

  const hidden = !visible && !reduceMotion && 'IntersectionObserver' in window;
  return <div ref={ref} className={`reveal ${className}`} data-reveal={hidden ? 'waiting' : 'shown'}>{children}</div>;
}

export function Wordmark() {
  return <span className="wordmark"><Zap aria-hidden="true" size={27} strokeWidth={2.5} /><span>VOLT<span className="wordmark-dot">.</span></span></span>;
}

export function Preloader({ onReady }) {
  const reduceMotion = useReducedMotion();
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (reduceMotion) {
      setReady(true);
      onReady();
      return;
    }

    let mounted = true;
    let finish;
    const start = performance.now();
    const interval = window.setInterval(() => {
      setProgress(Math.min(92, Math.floor((performance.now() - start) / 8)));
    }, 40);

    function complete() {
      if (!mounted || finish !== undefined) return;
      window.clearInterval(interval);
      setProgress(100);
      finish = window.setTimeout(() => {
        setReady(true);
        onReady();
      }, 120);
    }

    const deadline = window.setTimeout(complete, 1100);
    const image = document.querySelector('.hero-image img');
    Promise.all([
      new Promise((resolve) => window.setTimeout(resolve, 330)),
      image?.decode().catch(() => undefined),
    ]).then(complete);

    return () => {
      mounted = false;
      window.clearTimeout(deadline);
      window.clearTimeout(finish);
      window.clearInterval(interval);
    };
  }, [onReady, reduceMotion]);

  return (
    <AnimatePresence>
      {!ready && !reduceMotion && (
        <motion.div className="preloader" exit={{ opacity: 0 }} transition={{ duration: 0.35 }} aria-hidden="true">
          <Wordmark />
          <div className="preloader-track"><span style={{ transform: `scaleX(${progress / 100})` }} /></div>
          <span className="preloader-percent">{progress}%</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function CustomCursor() {
  const ref = useRef(null);

  useEffect(() => {
    const media = window.matchMedia('(pointer: fine) and (hover: hover) and (prefers-reduced-motion: no-preference)');
    const node = ref.current;
    let frame = 0;
    function move(event) {
      if (!media.matches || event.pointerType !== 'mouse') return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        node.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
        node.dataset.active = String(Boolean(event.target.closest('a, button, select, [data-interactive]')));
        node.dataset.visible = 'true';
        document.documentElement.dataset.customCursor = 'true';
      });
    }
    function hide() {
      cancelAnimationFrame(frame);
      node.dataset.visible = 'false';
      delete document.documentElement.dataset.customCursor;
    }
    document.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', hide);
    window.addEventListener('blur', hide);
    return () => {
      hide();
      document.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', hide);
      window.removeEventListener('blur', hide);
    };
  }, []);

  return <div ref={ref} className="cursor" aria-hidden="true"><div /></div>;
}

function canMove(event) {
  return event.pointerType === 'mouse' && window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
}

function track(event, xName, yName, scaleX, scaleY) {
  if (!canMove(event)) return;
  const { currentTarget, clientX, clientY } = event;
  const rect = currentTarget.getBoundingClientRect();
  const x = (clientX - rect.x) / rect.width - 0.5;
  const y = (clientY - rect.y) / rect.height - 0.5;
  currentTarget.style.setProperty(xName, (x * scaleX).toFixed(2));
  currentTarget.style.setProperty(yName, (y * scaleY).toFixed(2));
}

export function MagneticLink({ children, className = '', ...props }) {
  return (
    <a
      className={`magnetic ${className}`}
      onPointerMove={(event) => track(event, '--mag-x', '--mag-y', 14, 11)}
      onPointerLeave={({ currentTarget }) => {
        currentTarget.style.removeProperty('--mag-x');
        currentTarget.style.removeProperty('--mag-y');
      }}
      {...props}
    >
      <span>{children}</span>
    </a>
  );
}

export const tilt = {
  onPointerMove: (event) => track(event, '--tilt-y', '--tilt-x', 11, -11),
  onPointerLeave: ({ currentTarget }) => {
    currentTarget.style.removeProperty('--tilt-x');
    currentTarget.style.removeProperty('--tilt-y');
  },
};
