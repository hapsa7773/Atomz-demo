'use client';
import dynamic from 'next/dynamic';
import { Component, useEffect, useRef, useState, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { goTo } from './Nav';

const Showroom = dynamic(() => import('./three/Showroom'), { ssr: false });

/* if WebGL or a model file fails, show the showroom photograph and keep the store usable */
class Guard extends Component<{ onFail: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFail(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(true);
  const [gl, setGl] = useState(true);
  useEffect(() => {
    const c = document.createElement('canvas');
    if (!c.getContext('webgl2')) setGl(false);
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      ScrollTrigger.create({ trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: (s) => (progress.current = s.progress) });
      gsap.to('.hero-copy', { opacity: 0, y: -60, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: '35% top', scrub: true } });
      gsap.fromTo('.hero-end', { opacity: 0, y: 40 }, { opacity: 1, y: 0, ease: 'none', scrollTrigger: { trigger: root.current, start: '62% top', end: '82% top', scrub: true } });
    }, root);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(root.current!);
    return () => { ctx.revert(); io.disconnect(); };
  }, []);
  return (
    <section ref={root} className="relative h-[300svh]" aria-label="ATOMZ showroom">
      <div className="sticky top-0 h-svh overflow-hidden bg-[#1a1a19]">
        {gl ? <Guard onFail={() => setGl(false)}><Showroom progress={progress} active={visible} onReady={() => setReady(true)} /></Guard>
          : <img src="img/scene/showroom.webp" alt="ATOMZ garments hanging in the showroom" className="h-full w-full object-cover" />}
        <div className={`pointer-events-none absolute inset-0 grid place-items-center bg-ink transition-opacity duration-700 ${ready || !gl ? 'opacity-0' : ''}`}>
          <span className="display text-4xl">ATOMZ</span>
        </div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/5 to-ink/40" />
        <div className="hero-copy absolute inset-x-0 bottom-0 px-5 pb-10 md:px-10 md:pb-14">
          <h1 className="display text-[clamp(2.6rem,min(6.4vw,11svh),7.5rem)]">Wear your own<br />element.</h1>
          <div className="mt-6 flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
            <p className="max-w-sm text-base text-bone/80 md:text-lg">Redefining everyday fashion through individuality and expression.</p>
            <button onClick={() => goTo('collection')} className="btn btn-solid">EXPLORE COLLECTION</button>
          </div>
        </div>
        <div className="hero-end pointer-events-none absolute inset-x-0 bottom-0 px-5 pb-12 opacity-0 md:px-10">
          <p className="display text-[clamp(1.8rem,4vw,3.6rem)]">Cut loose.<br />Made to move.</p>
        </div>
      </div>
    </section>
  );
}
