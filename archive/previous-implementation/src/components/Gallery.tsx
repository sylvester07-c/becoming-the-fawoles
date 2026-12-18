import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowUpRight, ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { wedding } from '../config/wedding';
import { Reveal } from './Reveal';

export function Gallery() {
  const [expanded, setExpanded] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const lastTrigger = useRef<HTMLButtonElement | null>(null);
  const reduced = useReducedMotion();
  const isOpen = selected !== null;
  const photos = expanded ? wedding.gallery : wedding.gallery.slice(0, 6);

  useEffect(() => {
    if (!isOpen) return;
    const dialog = dialogRef.current;
    dialog?.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      dialog?.close();
      document.body.style.overflow = previous;
      lastTrigger.current?.focus({ preventScroll: true });
    };
  }, [isOpen]);

  const change = (step: number) => setSelected(index => index === null ? null : (index + step + wedding.gallery.length) % wedding.gallery.length);
  const photo = selected !== null ? wedding.gallery[selected] : null;

  return <section id="gallery" className="gallery section-space" aria-labelledby="gallery-title">
    <div className="container">
      <Reveal className="section-heading gallery-heading"><div><p className="eyebrow">A little glimpse of us</p><h2 id="gallery-title">Love in the <em>little things.</em></h2></div><p>The big days are ahead.<br />These are the moments along the way.</p></Reveal>
      <div className="photo-grid">
        {photos.map((item, index) => <Reveal key={item.src} className={`photo-item photo-item-${index + 1}`} delay={(index % 3) * 0.07}>
          <button className="photo-button" aria-label={`View photo ${index + 1}: ${item.caption}`} onClick={event => { lastTrigger.current = event.currentTarget; setSelected(index); }}>
            <img src={item.src} alt={item.alt} width={index === 4 ? 1400 : 900} height={index === 4 ? 924 : 1200} loading="lazy" decoding="async" style={{ objectPosition: item.position }} />
            <span className="photo-overlay"><span>{item.caption}</span><Expand size={19} aria-hidden="true" /></span>
          </button>
          <span className="photo-number">0{index + 1}</span>
        </Reveal>)}
      </div>
      {!expanded && <Reveal className="gallery-more"><button className="text-link" onClick={() => setExpanded(true)}>A few more moments <ArrowDown size={16} aria-hidden="true" /></button><span>6 of {wedding.gallery.length} photographs</span></Reveal>}
      {expanded && <p className="gallery-end">Every moment, better together. <ArrowUpRight size={15} aria-hidden="true" /></p>}
    </div>
    <dialog className="lightbox" ref={dialogRef} aria-label="Photo gallery" onCancel={() => setSelected(null)} onClick={e => { if (e.target === e.currentTarget) setSelected(null); }} onKeyDown={e => { if (e.key === 'ArrowLeft') { e.preventDefault(); change(-1); } if (e.key === 'ArrowRight') { e.preventDefault(); change(1); } }}>
      <div className="lightbox-top"><span className="eyebrow">Favour & Oluwatobiloba</span><button autoFocus className="icon-button" aria-label="Close photo" onClick={() => setSelected(null)}><X size={25} /></button></div>
      <button className="lightbox-prev icon-button" aria-label="Previous photo" onClick={() => change(-1)}><ChevronLeft size={30} /></button>
      <figure className="lightbox-figure">
        <AnimatePresence mode="wait">{photo && <motion.img key={photo.src} src={photo.src} alt={photo.alt} initial={{ opacity: reduced ? 1 : 0 }} animate={{ opacity: 1 }} exit={{ opacity: reduced ? 1 : 0 }} transition={{ duration: 0.15 }} />}</AnimatePresence>
        <figcaption aria-live="polite">{photo?.caption}<span>{(selected ?? 0) + 1} / {wedding.gallery.length}</span></figcaption>
      </figure>
      <button className="lightbox-next icon-button" aria-label="Next photo" onClick={() => change(1)}><ChevronRight size={30} /></button>
      <p className="lightbox-hint">Use the arrow keys to explore · Esc to close</p>
    </dialog>
  </section>;
}
