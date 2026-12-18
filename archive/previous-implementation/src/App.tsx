import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown, ArrowUp, ArrowUpRight, CalendarDays, Check, Church, Clock3, Download, Gift, Heart, MapPin, Phone } from 'lucide-react';
import { wedding, getRegistryUrl } from './config/wedding';
import { Navigation } from './components/Navigation';
import { Floral, Ornament } from './components/Floral';
import { Reveal } from './components/Reveal';
import { Gallery } from './components/Gallery';
import { getCountdown } from './lib/countdown';
import { downloadCalendar } from './lib/calendar';

function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const imageY = useTransform(scrollYProgress, [0, 1], ['0%', '7%']);
  return <section ref={ref} id="home" className="hero" aria-labelledby="hero-title">
    <div className="container hero-grid">
      <div className="hero-copy">
        <motion.div initial={reduced ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.1 }}>
          <p className="eyebrow hero-eyebrow"><span />With love & grateful hearts</p>
          <h1 id="hero-title"><span className="hero-bride">{wedding.couple.bride.firstName}</span><span className="hero-amp">&</span><span className="hero-groom">{wedding.couple.groom.firstName}</span></h1>
          <p className="hero-tagline">A love to cherish.<br />{' '}A lifetime to look forward to.</p>
        </motion.div>
        <motion.div initial={reduced ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.4 }}>
          <div className="hero-date"><span className="hero-date-numbers">{wedding.events[0].day} <i>&</i> {wedding.events[1].day}</span><span className="hero-date-label">{wedding.events[0].month.split(' ')[0].toUpperCase()}<br /><b>{wedding.events[0].month.split(' ')[1]}</b></span></div>
          <a className="button button-plum" href="#details">Celebrate with us <ArrowUpRight size={17} aria-hidden="true" /></a>
        </motion.div>
        <div className="hero-bottom"><span className="small-caps">Together, for His glory.</span><a href="#welcome" className="scroll-cue" aria-label="Scroll to discover our welcome"><span>Scroll to discover</span><ArrowDown size={15} aria-hidden="true" /></a></div>
      </div>
      <motion.div className="hero-visual" initial={reduced ? false : { opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}>
        <div className="hero-photo-frame"><motion.img src="/images/our-favourite-day.webp" alt="Favour and Oluwatobiloba standing together, with Favour holding white flowers" width="1600" height="1786" fetchPriority="high" style={{ y: reduced ? 0 : imageY }} /></div>
        <div className="hero-photo-outline" aria-hidden="true" />
        <Floral className="hero-floral" />
        <div className="wedding-seal" aria-label="Becoming the Fawoles"><svg viewBox="0 0 120 120" aria-hidden="true"><defs><path id="seal-circle" d="M60,60m-44,0a44,44 0 1,1 88,0a44,44 0 1,1 -88,0" /></defs><text><textPath href="#seal-circle" startOffset="0">BECOMING THE FAWOLES · JANUARY 2027 · </textPath></text></svg><span>F<i>&</i>O</span></div>
        <span className="hero-photo-caption">our forever, by God’s grace.</span>
      </motion.div>
    </div>
  </section>;
}

function Welcome() {
  return <section id="welcome" className="welcome section-space" aria-labelledby="welcome-title">
    <div className="container welcome-grid">
      <Reveal className="welcome-photos"><div className="welcome-photo"><img src="/images/a-day-with-you.webp" alt="Favour and Oluwatobiloba enjoying time together outdoors" width="1425" height="1900" loading="lazy" decoding="async" /></div><span className="photo-note">you, me & forever.</span><Floral className="welcome-floral" /></Reveal>
      <Reveal className="welcome-copy" delay={0.15}><p className="eyebrow">Dear family & friends</p><h2 id="welcome-title">Our joy is sweeter<br />with <em>you in it.</em></h2><Ornament /><p>{wedding.welcome}</p><p className="couple-signature">{wedding.couple.bride.firstName} <span>&</span> {wedding.couple.groom.firstName}</p><span className="small-caps">With all our love</span></Reveal>
    </div>
  </section>;
}

function Countdown() {
  const [time, setTime] = useState(() => getCountdown(wedding.countdownDate));
  useEffect(() => {
    const timer = window.setInterval(() => setTime(getCountdown(wedding.countdownDate)), 1000);
    return () => window.clearInterval(timer);
  }, []);
  return <section className="countdown-band" aria-label="Countdown to the church wedding">
    <div className="container countdown-inner"><Reveal className="countdown-heading"><p className="eyebrow">The beginning of forever</p><h2>{time.complete ? <>Our forever <em>has begun.</em></> : <>Every second,<br />{' '}<em>a little closer.</em></>}</h2><p>{time.complete ? 'Thank you for celebrating our love.' : `Until our church wedding · ${new Date(wedding.countdownDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Lagos' })}`}</p></Reveal>
      {time.complete ? <Reveal className="countdown-celebration"><Heart size={45} strokeWidth={1} /><p>Together in love.<br />United in Christ.</p></Reveal> : <Reveal className="countdown-units"><div className="countdown-timer" role="timer" aria-label={`${time.days} days, ${time.hours} hours, ${time.minutes} minutes until the church wedding`}>{(['days', 'hours', 'minutes', 'seconds'] as const).map(unit => <div className="countdown-unit" key={unit}><span>{String(time[unit]).padStart(2, '0')}</span><span className="small-caps">{unit}</span></div>)}</div><span className="countdown-footnote">A lifetime of love is worth the wait.</span></Reveal>}
    </div>
  </section>;
}

function Details() {
  const [saved, setSaved] = useState<string | null>(null);
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timeout.current) clearTimeout(timeout.current); }, []);
  return <section id="details" className="details section-space" aria-labelledby="details-title">
    <div className="container"><Reveal className="section-heading centered"><p className="eyebrow">Save these beautiful dates</p><h2 id="details-title">Two celebrations.<br /><em>One beautiful beginning.</em></h2><p>We would be honoured to have you with us.</p></Reveal>
      <div className="events-grid">{wedding.events.map((event, index) => <Reveal className="event" key={event.id} delay={index * 0.1}>
        <div className="event-top"><span className="event-index">0{index + 1}</span>{index === 0 ? <Heart size={25} strokeWidth={1.1} aria-hidden="true" /> : <Church size={27} strokeWidth={1.1} aria-hidden="true" />}</div>
        <p className="eyebrow">{index === 0 ? 'Rooted in love & tradition' : 'Joined together in Christ'}</p><h3>{event.title}</h3>
        <div className="event-date"><span>{event.day}</span><div><b>{event.weekday}</b><span>{event.month}</span></div></div>
        <div className="event-info"><p><Clock3 size={16} aria-hidden="true" /><time dateTime={event.date}>{event.time} <small>WAT</small></time></p><p><MapPin size={17} aria-hidden="true" /><span><strong>{event.venue}</strong><br />{event.address}</span></p></div>
        <div className="event-actions"><a className="text-link" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.mapsQuery)}`} target="_blank" rel="noopener noreferrer">Get directions <ArrowUpRight size={16} aria-hidden="true" /><span className="sr-only"> to {event.venue} (opens in a new tab)</span></a><button className="calendar-button" onClick={() => { downloadCalendar(event); setSaved(event.id); if (timeout.current) clearTimeout(timeout.current); timeout.current = setTimeout(() => setSaved(null), 3500); }} aria-label={`${saved === event.id ? 'Downloaded' : 'Add to calendar'}: ${event.title}`}>{saved === event.id ? <Check size={16} aria-hidden="true" /> : <CalendarDays size={16} aria-hidden="true" />}<span>{saved === event.id ? 'Downloaded' : 'Add to calendar'}</span></button></div>
      </Reveal>)}</div>
      <Reveal className="dress-code"><div><p className="eyebrow">A little inspiration</p><h3>Colours of the day</h3></div><div className="colour-list">{wedding.colours.map(colour => <div className="colour-item" key={colour.name}><span className="colour-swatch" style={{ background: colour.hex }} /><span>{colour.name}</span></div>)}</div><span className="dress-code-note">Purple, white &<br />a touch of champagne.</span></Reveal>
      <p className="details-note">All times are in {wedding.timezone}. {wedding.reception || 'Reception details will be shared here when available.'}</p>
    </div>
  </section>;
}

function Programme() {
  return <section id="programme" className="programme section-space" aria-labelledby="programme-title">
    <div className="container programme-grid"><Reveal className="programme-intro"><p className="eyebrow">The days we’ll remember</p><h2 id="programme-title">A celebration<br />of <em>love & faith.</em></h2><p>Two days to come together, honour our families, and celebrate the beginning of our marriage.</p><a href="/invitation.pdf" download="Favour-and-Oluwatobiloba-invitation.pdf" className="text-link">Keep the invitation <Download size={16} aria-hidden="true" /></a><Floral className="programme-floral" /></Reveal>
      <div className="programme-content"><div className="timeline">{wedding.events.map((event, index) => <Reveal className="timeline-item" key={event.id} delay={index * 0.12}><span className="timeline-dot" aria-hidden="true" /><p className="eyebrow">{event.day} January 2027 <span>·</span> {event.time} WAT</p><h3>{event.title}</h3><p>{event.venue}<br />{event.address}</p></Reveal>)}</div>
        <Reveal className="order-of-service">{wedding.programme.length > 0 ? <><p className="eyebrow">Order of service</p><ol className="service-list">{wedding.programme.map((item, index) => <li key={`${index}-${item.title}`}><span>{String(index + 1).padStart(2, '0')}</span><div>{item.time && <time>{item.time}</time>}<h4>{item.title}</h4>{item.description && <p>{item.description}</p>}{item.participant && <p>{item.participant}</p>}</div></li>)}</ol></> : <><span className="status-dot" aria-hidden="true" /><div><h4>The finer details, coming soon.</h4><p>The full wedding programme and order of service will be shared here. Please check back closer to the day.</p></div></>}</Reveal>
      </div>
    </div>
  </section>;
}

function Registry() {
  const registryUrl = getRegistryUrl();
  return <section id="registry" className="registry section-space" aria-labelledby="registry-title"><div className="container registry-grid"><Reveal className="registry-visual"><div className="gift-art" aria-hidden="true"><div className="gift-art-border" /><Gift size={86} strokeWidth={0.65} /><span>A little love<br />for our new beginning.</span><Floral /></div></Reveal><Reveal className="registry-copy" delay={0.1}><p className="eyebrow">Your presence is our present</p><h2 id="registry-title">A new chapter.<br /><em>A grateful heart.</em></h2><p>{wedding.registry.message}</p>{registryUrl ? <a className="button button-plum" href={registryUrl} target="_blank" rel="noopener noreferrer">View gift registry <ArrowUpRight size={17} aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span></a> : <><button className="button button-coming-soon" disabled><Gift size={17} aria-hidden="true" />Gift registry coming soon</button><p className="registry-note">We’ll share our registry right here once it’s ready.</p></>}</Reveal></div></section>;
}

function FamiliesAndFooter() {
  return <>
    <section className="families section-space" aria-labelledby="families-title"><div className="container"><Reveal className="section-heading centered"><p className="eyebrow">Together with our families</p><h2 id="families-title">Surrounded by <em>love.</em></h2><p>With grateful hearts, our families request the honour<br className="desktop-break" /> of your presence at the solemnization of our Holy Matrimony.</p></Reveal><div className="families-grid"><Reveal><p className="eyebrow">The bride’s family</p>{wedding.families.bride.map(name => <p className="family-name" key={name}>{name}</p>)}</Reveal><span className="families-amp" aria-hidden="true">&</span><Reveal delay={0.12}><p className="eyebrow">The groom’s family</p>{wedding.families.groom.map(name => <p className="family-name" key={name}>{name}</p>)}</Reveal></div><Reveal className="verse"><Ornament /><blockquote>“{wedding.verse}”</blockquote><cite>{wedding.verseReference}</cite></Reveal></div></section>
    <section className="rsvp-section" aria-labelledby="rsvp-title"><div className="container rsvp-grid"><Reveal><p className="eyebrow">We’d love to see you</p><h2 id="rsvp-title">A little hello.<br /><em>A lot of love.</em></h2><p>For RSVPs and any questions about the celebrations,<br className="desktop-break" /> please reach out to our family representatives.</p></Reveal><div className="contacts">{wedding.contacts.map((contact, index) => <Reveal className="contact" key={contact.tel} delay={index * 0.1}><div><p className="eyebrow">{contact.family}</p><h3>{contact.name}</h3><a href={`tel:${contact.tel}`}>{contact.phone}</a></div><a className="contact-call" href={`tel:${contact.tel}`} aria-label={`Call ${contact.name}`}><Phone size={18} strokeWidth={1.5} /></a></Reveal>)}</div></div></section>
    <footer className="footer"><div className="container"><Reveal className="footer-main"><Floral className="footer-floral footer-floral-left" /><p className="eyebrow">Thank you for being part of our story</p><h2>Here’s to <em>forever.</em></h2><p className="footer-names">Favour <span>&</span> Oluwatobiloba</p><p className="footer-tagline">{wedding.tagline}</p>{wedding.hashtag && <p className="footer-hashtag">{wedding.hashtag}</p>}<Floral className="footer-floral footer-floral-right" /></Reveal><div className="footer-bottom"><span>Becoming the Fawoles · 2027</span><span>Made with love <Heart size={11} aria-hidden="true" /></span><a href="#home">Back to the beginning <ArrowUp size={14} aria-hidden="true" /></a></div></div></footer>
  </>;
}

export default function App() {
  return <><Navigation /><main id="main"><Hero /><Welcome /><Countdown /><Details /><Programme /><Registry /><Gallery /><FamiliesAndFooter /></main></>;
}
