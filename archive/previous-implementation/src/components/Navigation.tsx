import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { navigation } from '../config/wedding';

export function Navigation() {
  const [active, setActive] = useState('home');
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const reduced = useReducedMotion();
  const menuRef = useRef<HTMLDialogElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const update = () => {
      setScrolled(window.scrollY > 25);
      let current = 'home';
      let nearestTop = -Infinity;
      for (const { id } of navigation) {
        const section = document.getElementById(id);
        const top = section?.getBoundingClientRect().top;
        if (top !== undefined && top <= window.innerHeight * 0.35 && top > nearestTop) {
          current = id;
          nearestTop = top;
        }
      }
      setActive(current);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  useEffect(() => {
    const dialog = menuRef.current;
    if (!dialog) return;
    if (open) {
      dialog.showModal();
      const previous = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        dialog.close();
        document.body.style.overflow = previous;
        buttonRef.current?.focus({ preventScroll: true });
      };
    }
  }, [open]);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 960px)');
    const close = () => { if (mq.matches) setOpen(false); };
    mq.addEventListener('change', close);
    return () => mq.removeEventListener('change', close);
  }, []);

  function navigate(id: string) {
    setOpen(false);
    setActive(id);
  }

  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="nav-inner">
        <a href="#home" className="brand" aria-label="F&O — Favour and Oluwatobiloba, home" onClick={() => navigate('home')}>F<span>&</span>O<i aria-hidden="true" /></a>
        <nav className="desktop-nav" aria-label="Main navigation">
          {navigation.map(({ id, label }) => <a key={id} href={`#${id}`} className={active === id ? 'is-active' : ''} aria-current={active === id ? 'location' : undefined} onClick={() => navigate(id)}>{label}</a>)}
        </nav>
        <a href="#details" className="nav-invite">You’re invited <ArrowUpRight size={14} aria-hidden="true" /></a>
        <button ref={buttonRef} className="menu-toggle" aria-label="Open navigation" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(true)}><Menu size={24} /></button>
      </div>
    </header>
    <dialog ref={menuRef} id="mobile-menu" className="mobile-menu" aria-label="Navigation" onCancel={() => setOpen(false)} onClick={e => { if (e.target === e.currentTarget) setOpen(false); }}>
      <div className="mobile-menu-content">
        <div className="mobile-menu-heading"><span className="eyebrow">Becoming the Fawoles</span><button autoFocus className="icon-button" aria-label="Close navigation" onClick={() => setOpen(false)}><X size={25} /></button></div>
        <AnimatePresence>{open && <motion.nav aria-label="Mobile navigation" initial="hidden" animate="visible" variants={{ visible: { transition: { staggerChildren: reduced ? 0 : 0.055 } } }}>
          {navigation.map(({ id, label }, index) => <motion.a key={id} href={`#${id}`} aria-current={active === id ? 'location' : undefined} onClick={() => navigate(id)} variants={{ hidden: { opacity: 0, y: reduced ? 0 : 15 }, visible: { opacity: 1, y: 0 } }}><span>0{index + 1}</span>{label}<ArrowUpRight size={21} /></motion.a>)}
        </motion.nav>}</AnimatePresence>
        <p className="mobile-menu-note">Two hearts. One beautiful beginning.</p>
      </div>
    </dialog>
  </>;
}
