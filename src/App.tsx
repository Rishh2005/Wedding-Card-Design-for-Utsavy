import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type PointerEvent } from 'react';
import {
  TRANSLATIONS,
  WEDDING_CONFIG,
  cropStyle,
  formatTime12,
  gcalLink,
  ymdOffset,
  type Lang,
  type WishItem,
} from './data/weddingData';

interface RsvpRecord {
  n: string;
  at: string;
  g: string;
  ev: string[];
  f: string;
  m: string;
}

const SLICE_INDICES = Array.from({ length: 10 }, (_, i) => i);

const WEDDING_DATE_UTC = new Date(`${WEDDING_CONFIG.date}T00:00:00Z`);

const WED_MONTH = WEDDING_DATE_UTC.toLocaleDateString('en-IN', { month: 'long', timeZone: 'UTC' });
const WED_YEAR = WEDDING_DATE_UTC.getUTCFullYear();
const WED_DAY = WEDDING_DATE_UTC.getUTCDate();

function cssVarDelay(d: number): CSSProperties {
  return { ['--d' as string]: d };
}

function cssVarSlice(n: number): CSSProperties {
  return { ['--n' as string]: n };
}

export default function App() {
  const [lang, setLang] = useState<Lang>('en');
  const [heroOpened, setHeroOpened] = useState(false);
  const [mandalaSpinning, setMandalaSpinning] = useState(false);

  // Scroll-driven Gate Refs
  const gateRef = useRef<HTMLDivElement | null>(null);
  const gateFrameRef = useRef<HTMLDivElement | null>(null);
  const gateArchRef = useRef<HTMLDivElement | null>(null);
  const gateTextRef = useRef<HTMLDivElement | null>(null);
  const gateBtnRef = useRef<HTMLDivElement | null>(null);
  const gateTargetRef = useRef(0);
  const gateCurrentRef = useRef(0);
  const heroOpenedRef = useRef(false);
  const gateAutoScrollRef = useRef<number | null>(null);

  // Page 5: Interactive Story Card Swipe Deck
  const [storyIdx, setStoryIdx] = useState(0);
  const [dragX, setDragX] = useState(0);
  const [isDraggingCard, setIsDraggingCard] = useState(false);
  const [flyingDir, setFlyingDir] = useState<'left' | 'right' | null>(null);
  const cardDragStartRef = useRef<{ x: number; pointerId: number } | null>(null);
  const swipeTimerRef = useRef<number | null>(null);

  // Page 7: Move-down entry + Left-to-Right Cursor/Scroll Panorama (Rang Rajasthan)
  const culRunwayRef = useRef<HTMLDivElement | null>(null);
  const culStickyRef = useRef<HTMLDivElement | null>(null);
  const culTrackRef = useRef<HTMLDivElement | null>(null);
  const culPanTargetRef = useRef(0);
  const culPanCurrentRef = useRef(0);
  const culMeterRef = useRef<HTMLElement | null>(null);
  const culCursorActiveRef = useRef(false);

  // Page 9: Engagement Gallery 3D Book Flip Album
  const [bookPage, setBookPage] = useState(0);
  const [isSpreadBook, setIsSpreadBook] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 720px)').matches : true
  );
  const bookSwipeRef = useRef<{ x: number; pointerId: number } | null>(null);

  // Blessings wall state
  const [customWishes, setCustomWishes] = useState<WishItem[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('w') || '[]') as WishItem[];
    } catch {
      return [];
    }
  });
  const [wishName, setWishName] = useState('');
  const [wishMsg, setWishMsg] = useState('');
  const [pendingWish, setPendingWish] = useState<WishItem | null>(null);
  const [wishStage, setWishStage] = useState<'idle' | 'folding' | 'boxing' | 'flying'>('idle');
  const [focusedTile, setFocusedTile] = useState<{ group: number; idx: number } | null>(null);
  const [justArrived, setJustArrived] = useState(false);
  const wishTimersRef = useRef<number[]>([]);

  // RSVP state
  const [savedRsvp, setSavedRsvp] = useState<RsvpRecord | null>(() => {
    try {
      return JSON.parse(localStorage.getItem('rsvp') || 'null') as RsvpRecord | null;
    } catch {
      return null;
    }
  });
  const [rsvpStep, setRsvpStep] = useState<0 | 1>(0);
  const [rsvpName, setRsvpName] = useState(() => savedRsvp?.n || '');
  const [rsvpNameError, setRsvpNameError] = useState(false);
  const [rsvpAttend, setRsvpAttend] = useState('Joyfully attending');
  const [rsvpGuests, setRsvpGuests] = useState('1');
  const [rsvpEvents, setRsvpEvents] = useState<string[]>(() => WEDDING_CONFIG.events.map((e) => e.en));
  const [rsvpFood, setRsvpFood] = useState('Jain / Sattvik (no onion, no garlic)');
  const [rsvpMessage, setRsvpMessage] = useState('');
  const [showThankPopup, setShowThankPopup] = useState(false);
  const [khammaBurst, setKhammaBurst] = useState(false);

  // Refs
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const motesRunningRef = useRef(false);
  const rsvpNameInputRef = useRef<HTMLInputElement | null>(null);
  const khammaTimerRef = useRef<number | null>(null);

  const reduceMotion =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const t = <K extends keyof (typeof TRANSLATIONS)['en']>(k: K) => TRANSLATIONS[lang][k];
  const groomName = WEDDING_CONFIG.groom[lang];
  const brideName = WEDDING_CONFIG.bride[lang];
  const famIndex = lang === 'hi' ? 1 : 0;

  // Web Audio Synthesis (Bell + Shehnai)
  const getAudioCtx = () => {
    if (!audioCtxRef.current) {
      const AudioCtor =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      audioCtxRef.current = new AudioCtor();
    }
    return audioCtxRef.current;
  };

  const playTone = (freq: number, vol: number, dur: number) => {
    try {
      const a = getAudioCtx();
      const o = a.createOscillator();
      const g = a.createGain();
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, a.currentTime);
      g.gain.exponentialRampToValueAtTime(vol, a.currentTime + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
      o.connect(g).connect(a.destination);
      o.start();
      o.stop(a.currentTime + dur + 0.1);
    } catch {
      // Ignore audio autoplay block errors
    }
  };

  const playBell = () => {
    [523, 784, 1046, 1568].forEach((f, k) => {
      window.setTimeout(() => playTone(f, 0.12 / (k + 1), 2.4), k * 170);
    });
  };

  const playShehnai = () => {
    try {
      const a = getAudioCtx();
      const notes = [262, 277, 330, 349, 392, 349, 330, 392];
      const o = a.createOscillator();
      const g = a.createGain();
      const b = a.createBiquadFilter();
      const l = a.createOscillator();
      const lg = a.createGain();
      o.type = 'sawtooth';
      b.type = 'bandpass';
      b.frequency.value = 1100;
      b.Q.value = 1.4;
      l.frequency.value = 5.5;
      lg.gain.value = 6;
      l.connect(lg).connect(o.frequency);
      notes.forEach((f, i) => o.frequency.setValueAtTime(f, a.currentTime + i * 0.34));
      g.gain.setValueAtTime(0.0001, a.currentTime);
      g.gain.exponentialRampToValueAtTime(0.07, a.currentTime + 0.3);
      g.gain.setValueAtTime(0.07, a.currentTime + 2.4);
      g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + 3.3);
      o.connect(b).connect(g).connect(a.destination);
      o.start();
      l.start();
      o.stop(a.currentTime + 3.4);
      l.stop(a.currentTime + 3.4);
    } catch {
      // Ignore audio errors
    }
  };

  // Authentic Rajasthani "Khamma Ghani" spoken + Raga Maand folk welcome sound
  const playKhammaGhani = () => {
    setKhammaBurst(false);
    window.requestAnimationFrame(() => setKhammaBurst(true));
    if (khammaTimerRef.current !== null) window.clearTimeout(khammaTimerRef.current);
    khammaTimerRef.current = window.setTimeout(() => {
      setKhammaBurst(false);
      khammaTimerRef.current = null;
    }, 1600);

    try {
      const a = getAudioCtx();
      if (a.state === 'suspended') {
        void a.resume();
      }
      const now = a.currentTime;
      [196, 293.66].forEach((freq) => {
        const osc = a.createOscillator();
        const gain = a.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.035, now + 0.15);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.9);
        osc.connect(gain).connect(a.destination);
        osc.start(now);
        osc.stop(now + 2.0);
      });
      const phrase = [
        { f: 392.0, t: 0.0, d: 0.42 },
        { f: 440.0, t: 0.14, d: 0.42 },
        { f: 493.88, t: 0.28, d: 0.5 },
        { f: 587.33, t: 0.46, d: 0.7 },
        { f: 659.25, t: 0.68, d: 0.55 },
        { f: 783.99, t: 0.88, d: 1.1 },
      ];
      phrase.forEach(({ f, t: offset, d }) => {
        const osc = a.createOscillator();
        const gain = a.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + offset);
        gain.gain.setValueAtTime(0.0001, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.11, now + offset + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + d);
        osc.connect(gain).connect(a.destination);
        osc.start(now + offset);
        osc.stop(now + offset + d + 0.05);
      });
    } catch {
      // Ignore audio autoplay errors
    }

    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const voices = window.speechSynthesis.getVoices();
        const hiVoice = voices.find((v) => v.lang.toLowerCase().startsWith('hi'));
        const utter = new SpeechSynthesisUtterance(hiVoice ? 'खम्मा घणी' : 'Khamma Ghani');
        utter.lang = hiVoice ? hiVoice.lang : 'hi-IN';
        if (hiVoice) utter.voice = hiVoice;
        utter.rate = 0.86;
        utter.pitch = 0.96;
        utter.volume = 1;
        window.speechSynthesis.speak(utter);
      }
    } catch {
      // Ignore speech synthesis errors
    }
  };

  // Floating gold motes particle loop
  const startMotes = () => {
    if (reduceMotion || motesRunningRef.current) return;
    const cv = canvasRef.current;
    if (!cv) return;
    const cx = cv.getContext('2d');
    if (!cx) return;
    motesRunningRef.current = true;

    const resize = () => {
      cv.width = window.innerWidth;
      cv.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    let motes: Array<{ x: number; y: number; r: number; v: number; a: number; w: number }> = [];
    const spawn = () => ({
      x: Math.random() * cv.width,
      y: cv.height + 10,
      r: 0.8 + Math.random() * 2.2,
      v: 0.25 + Math.random() * 0.5,
      a: 0.15 + Math.random() * 0.4,
      w: Math.random() * 6,
    });

    const loop = () => {
      cx.clearRect(0, 0, cv.width, cv.height);
      for (const m of motes) {
        m.y -= m.v;
        m.w += 0.01;
        m.x += Math.sin(m.w) * 0.3;
        cx.globalAlpha = m.a * Math.min(1, m.y / (cv.height * 0.4));
        cx.fillStyle = '#f3d27a';
        cx.shadowColor = '#f3d27a';
        cx.shadowBlur = 8;
        cx.beginPath();
        cx.arc(m.x, m.y, m.r, 0, 6.3);
        cx.fill();
      }
      motes = motes.filter((m) => m.y > -10);
      if (motes.length < 38 && Math.random() < 0.2) motes.push(spawn());
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  };

  const cancelSlowOpen = () => {
    if (gateAutoScrollRef.current !== null) {
      window.cancelAnimationFrame(gateAutoScrollRef.current);
      gateAutoScrollRef.current = null;
    }
  };

  const openWithSound = () => {
    setMandalaSpinning(true);
    playBell();
    window.setTimeout(playShehnai, 500);
    startMotes();
    const vh = window.innerHeight || 800;
    const targetY = Math.round(vh * 0.72);

    if (reduceMotion) {
      window.scrollTo(0, targetY);
      return;
    }

    cancelSlowOpen();
    const startY = window.scrollY;
    const distance = targetY - startY;
    const duration = 3600;
    let startTime: number | null = null;

    const easeOutSmooth = (x: number) => 1 - Math.pow(1 - x, 2);

    const step = (now: number) => {
      if (startTime === null) startTime = now;
      const elapsed = now - startTime;
      const tNorm = Math.min(1, elapsed / duration);
      window.scrollTo({ top: startY + distance * easeOutSmooth(tNorm), behavior: 'auto' });
      if (tNorm < 1) {
        gateAutoScrollRef.current = window.requestAnimationFrame(step);
      } else {
        gateAutoScrollRef.current = null;
      }
    };
    gateAutoScrollRef.current = window.requestAnimationFrame(step);
  };

  useEffect(() => {
    document.body.classList.remove('lock');
    startMotes();

    const mq = window.matchMedia('(min-width: 720px)');
    const onMq = () => setIsSpreadBook(mq.matches);
    onMq();
    mq.addEventListener('change', onMq);

    const onManualCancel = () => cancelSlowOpen();
    window.addEventListener('wheel', onManualCancel, { passive: true });
    window.addEventListener('touchstart', onManualCancel, { passive: true });

    return () => {
      cancelSlowOpen();
      wishTimersRef.current.forEach((id) => window.clearTimeout(id));
      if (khammaTimerRef.current !== null) window.clearTimeout(khammaTimerRef.current);
      mq.removeEventListener('change', onMq);
      window.removeEventListener('wheel', onManualCancel);
      window.removeEventListener('touchstart', onManualCancel);
      document.body.classList.remove('opened');
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    document.title = `${WEDDING_CONFIG.groom.en} weds ${WEDDING_CONFIG.bride.en} – Wedding Invitation`;
  }, [lang]);

  useEffect(() => {
    if (!showThankPopup && focusedTile === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowThankPopup(false);
        setFocusedTile(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showThankPopup, focusedTile]);

  // Smooth 60fps RAF loop for Scroll-Driven Gate Open/Close + Page 8 Horizontal Panorama
  useEffect(() => {
    let raf = 0;
    const animateFrames = () => {
      // 1. Scroll-driven Gate Open/Close animation (slightly slower graceful reveal)
      const gateTgt = gateTargetRef.current;
      const gateCur = reduceMotion
        ? gateTgt
        : gateCurrentRef.current + (gateTgt - gateCurrentRef.current) * 0.09;
      const p = Math.abs(gateTgt - gateCur) < 0.0008 ? gateTgt : gateCur;
      gateCurrentRef.current = p;

      if (gateArchRef.current) {
        const scale = 1 + Math.pow(p, 1.45) * 10;
        gateArchRef.current.style.transform = `scale(${scale.toFixed(4)})`;
      }
      if (gateTextRef.current) {
        const textOp = Math.max(0, Math.min(1, 1 - p / 0.45));
        gateTextRef.current.style.opacity = textOp.toFixed(3);
        gateTextRef.current.style.transform = `translate3d(0, ${(-p * 28).toFixed(1)}px, 0)`;
      }
      if (gateBtnRef.current) {
        const btnOp = Math.max(0, Math.min(1, 1 - p / 0.42));
        gateBtnRef.current.style.opacity = btnOp.toFixed(3);
        gateBtnRef.current.style.transform = `scale(${(1 + p * 0.12).toFixed(3)})`;
      }
      if (gateFrameRef.current) {
        const frameOp = Math.max(0, Math.min(1, 1 - p / 0.48));
        gateFrameRef.current.style.opacity = frameOp.toFixed(3);
      }
      if (gateRef.current) {
        const gateOp = p <= 0.5 ? 1 : Math.max(0, Math.min(1, 1 - (p - 0.5) / 0.5));
        gateRef.current.style.opacity = gateOp.toFixed(3);
        gateRef.current.style.pointerEvents = p > 0.58 ? 'none' : 'auto';
      }

      if (p >= 0.24 && !heroOpenedRef.current) {
        heroOpenedRef.current = true;
        setHeroOpened(true);
        document.body.classList.add('opened');
      } else if (p <= 0.06 && heroOpenedRef.current) {
        heroOpenedRef.current = false;
        setHeroOpened(false);
        setMandalaSpinning(false);
        document.body.classList.remove('opened');
      }

      // 2. Page 8 smooth horizontal pan animation loop
      const track = culTrackRef.current;
      const sticky = culStickyRef.current;
      if (track && sticky) {
        const tgt = culPanTargetRef.current;
        const cur = reduceMotion ? tgt : culPanCurrentRef.current + (tgt - culPanCurrentRef.current) * 0.1;
        culPanCurrentRef.current = Math.abs(tgt - cur) < 0.001 ? tgt : cur;
        const maxShift = Math.max(0, track.scrollWidth - sticky.clientWidth);
        track.style.transform = `translate3d(${(-culPanCurrentRef.current * maxShift).toFixed(2)}px, 0, 0)`;
        if (culMeterRef.current) {
          culMeterRef.current.style.transform = `scaleX(${culPanCurrentRef.current.toFixed(3)})`;
        }
      }

      raf = window.requestAnimationFrame(animateFrames);
    };
    raf = window.requestAnimationFrame(animateFrames);
    return () => window.cancelAnimationFrame(raf);
  }, [reduceMotion]);

  // Vertical Scroll Observer, Page-to-Page Transitions, Gate Progress & Horizontal Panorama
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('on');
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -3% 0px' }
    );

    const pageIo = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          entry.target.classList.toggle('on', entry.isIntersecting);
        }
      },
      { threshold: 0.01, rootMargin: '80px 0px -3% 0px' }
    );

    document.querySelectorAll('.rv, .ec, .fr, .cu').forEach((el) => io.observe(el));
    document.querySelectorAll('.pg').forEach((el) => pageIo.observe(el));

    let rafId = 0;
    const updateScroll = () => {
      const vh = window.innerHeight || 1;
      const y = window.scrollY;

      // Scroll-driven gate open/close progress (0 = top/closed, 1 = opened past runway)
      const gateSpan = Math.max(280, vh * 0.72);
      gateTargetRef.current = Math.max(0, Math.min(1, y / gateSpan));

      // Page 8 (Rang Rajasthan): Allow moving down into section (~26% entry) before left-to-right transition
      if (culRunwayRef.current && !culCursorActiveRef.current) {
        const rect = culRunwayRef.current.getBoundingClientRect();
        const scrollable = Math.max(1, culRunwayRef.current.offsetHeight - vh);
        const rawProgress = Math.max(0, Math.min(1, -rect.top / scrollable));
        const entryBuffer = 0.26;
        const panProgress = rawProgress <= entryBuffer ? 0 : (rawProgress - entryBuffer) / (1 - entryBuffer);
        culPanTargetRef.current = Math.max(0, Math.min(1, panProgress));
      }

      if (!reduceMotion) {
        document.querySelectorAll<HTMLElement>('[data-par]').forEach((el) => {
          const speed = Number(el.dataset.par || 0);
          const rect = el.getBoundingClientRect();
          const dist = rect.top + rect.height / 2 - vh / 2;
          if (Math.abs(dist) < vh * 1.5) {
            el.style.transform = `translate3d(0, ${(dist * speed * 0.65).toFixed(2)}px, 0)`;
          }
        });
      }
      rafId = 0;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScroll);
      }
    };

    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      io.disconnect();
      pageIo.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [lang, customWishes.length, savedRsvp, reduceMotion]);

  // Page 5 Card Swipe Helpers
  const totalStories = WEDDING_CONFIG.story.length;

  const triggerStorySwipe = (dir: 'left' | 'right', directIdx?: number) => {
    if (flyingDir) return;
    setFlyingDir(dir);
    setDragX(0);
    setIsDraggingCard(false);
    if (swipeTimerRef.current) window.clearTimeout(swipeTimerRef.current);
    swipeTimerRef.current = window.setTimeout(() => {
      setStoryIdx((prev) => {
        if (typeof directIdx === 'number') return directIdx;
        return dir === 'left' ? (prev + 1) % totalStories : (prev - 1 + totalStories) % totalStories;
      });
      setFlyingDir(null);
    }, 340);
  };

  const onCardPointerDown = (e: PointerEvent<HTMLElement>) => {
    if (flyingDir) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    cardDragStartRef.current = { x: e.clientX, pointerId: e.pointerId };
    setIsDraggingCard(true);
  };

  const onCardPointerMove = (e: PointerEvent<HTMLElement>) => {
    if (!cardDragStartRef.current || cardDragStartRef.current.pointerId !== e.pointerId) return;
    setDragX(e.clientX - cardDragStartRef.current.x);
  };

  const onCardPointerEnd = (e: PointerEvent<HTMLElement>) => {
    if (!cardDragStartRef.current || cardDragStartRef.current.pointerId !== e.pointerId) return;
    const dx = e.clientX - cardDragStartRef.current.x;
    cardDragStartRef.current = null;
    setIsDraggingCard(false);
    if (Math.abs(dx) > 68) {
      triggerStorySwipe(dx < 0 ? 'left' : 'right');
    } else {
      setDragX(0);
    }
  };

  // Page 8 Cursor Left-to-Right Handler
  const onCulPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const sticky = culStickyRef.current;
    if (!sticky) return;
    const rect = sticky.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
    culCursorActiveRef.current = true;
    culPanTargetRef.current = ratio;
  };

  const onCulPointerLeave = () => {
    culCursorActiveRef.current = false;
  };

  // Engagement Gallery 3D Book Flip Handlers
  const totalBookPhotos = WEDDING_CONFIG.gallery.length;

  const flipBookTo = (target: number) => {
    const clamped = Math.max(0, Math.min(totalBookPhotos - 1, target));
    setBookPage(clamped);
  };

  const onBookPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    bookSwipeRef.current = { x: e.clientX, pointerId: e.pointerId };
  };

  const onBookPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!bookSwipeRef.current || bookSwipeRef.current.pointerId !== e.pointerId) return;
    const dx = e.clientX - bookSwipeRef.current.x;
    bookSwipeRef.current = null;
    if (Math.abs(dx) > 42) {
      flipBookTo(dx < 0 ? bookPage + 1 : bookPage - 1);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const clickRatio = (e.clientX - rect.left) / Math.max(1, rect.width);
    if (isSpreadBook) {
      flipBookTo(clickRatio < 0.5 ? bookPage - 1 : bookPage + 1);
    } else {
      flipBookTo(clickRatio < 0.35 ? bookPage - 1 : bookPage + 1);
    }
  };

  // Blessings Paper Fold -> Letter Box -> Fly + Single-Line Marquee Focus Handlers
  const clearWishTimers = () => {
    wishTimersRef.current.forEach((id) => window.clearTimeout(id));
    wishTimersRef.current = [];
  };

  const commitWish = (entry: WishItem) => {
    setCustomWishes((prev) => {
      const next = [...prev, entry].slice(-20);
      try {
        localStorage.setItem('w', JSON.stringify(next));
      } catch {
        // ignore storage failures
      }
      return next;
    });
    setFocusedTile(null);
    playBell();
  };

  const handleWishSubmit = (e: FormEvent) => {
    e.preventDefault();
    const msg = wishMsg.trim();
    if (!msg || wishStage !== 'idle') return;
    const name = wishName.trim() || 'A friend';
    const entry = [name, msg] as WishItem;
    setWishName('');
    setWishMsg('');

    if (reduceMotion) {
      commitWish(entry);
      return;
    }

    clearWishTimers();
    setPendingWish(entry);
    setWishStage('folding');

    wishTimersRef.current.push(
      window.setTimeout(() => setWishStage('boxing'), 620),
      window.setTimeout(() => setWishStage('flying'), 1320),
      window.setTimeout(() => {
        commitWish(entry);
        setJustArrived(true);
        setPendingWish(null);
        setWishStage('idle');
      }, 1980),
      window.setTimeout(() => setJustArrived(false), 2900)
    );
  };

  const allWishes = [...[...customWishes].reverse(), ...WEDDING_CONFIG.wishes];

  const toggleFocusWish = (group: number, idx: number) => {
    setFocusedTile((prev) => (prev && prev.group === group && prev.idx === idx ? null : { group, idx }));
  };

  const handleRsvpContinue = () => {
    if (!rsvpName.trim()) {
      setRsvpNameError(true);
      rsvpNameInputRef.current?.focus();
      return;
    }
    setRsvpNameError(false);
    setRsvpStep(1);
  };

  const toggleEventSelection = (eventName: string) => {
    setRsvpEvents((prev) =>
      prev.includes(eventName) ? prev.filter((item) => item !== eventName) : [...prev, eventName]
    );
  };

  const handleRsvpSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (rsvpStep === 0) {
      handleRsvpContinue();
      return;
    }
    if (!rsvpName.trim()) {
      setRsvpStep(0);
      setRsvpNameError(true);
      return;
    }
    const record: RsvpRecord = {
      n: rsvpName.trim(),
      at: rsvpAttend,
      g: rsvpGuests,
      ev: rsvpEvents,
      f: rsvpFood,
      m: rsvpMessage.trim(),
    };
    setSavedRsvp(record);
    try {
      localStorage.setItem('rsvp', JSON.stringify(record));
    } catch {
      // ignore storage failures
    }
    playBell();
    if (record.at.startsWith('Joy')) {
      setShowThankPopup(true);
    }
  };

  const mainCalUrl = gcalLink(
    `${WEDDING_CONFIG.groom.en} weds ${WEDDING_CONFIG.bride.en}`,
    0,
    WEDDING_CONFIG.time,
    2
  );
  const waShareUrl = `https://wa.me/?text=${encodeURIComponent(
    `You are invited to the wedding of ${WEDDING_CONFIG.groom.en} and ${WEDDING_CONFIG.bride.en}, ${WED_DAY} ${WED_MONTH} ${WED_YEAR}, ${WEDDING_CONFIG.city}. Jai Jinendra!`
  )}`;

  return (
    <>
      <canvas ref={canvasRef} id="fx" />

      <button
        id="lang"
        type="button"
        aria-label="Switch language"
        onClick={() => setLang((prev) => (prev === 'en' ? 'hi' : 'en'))}
      >
        {lang === 'en' ? 'हिन्दी' : 'English'}
      </button>

      {/* Vertical Scroll Invitation */}
      <main id="film">
        <div id="rail">
          {/* 01 · Scroll-Driven Opening Gate + Hero ("For the Sharma Family") */}
          <section className={`pg hero${heroOpened ? ' opened' : ''}`} data-t="Invitation">
            <div className="hero-runway">
              <div className="hero-sticky">
                {/* Gate overlays hero at scroll top, opens on scroll down and closes on scroll up */}
                <div ref={gateRef} id="gate" aria-label="Opening Gate" aria-hidden={heroOpened}>
                  <div ref={gateFrameRef} className="gf" />
                  <div ref={gateArchRef} className="gm" aria-hidden="true">
                    {SLICE_INDICES.map((n) => (
                      <span key={n} style={cssVarSlice(n)} />
                    ))}
                  </div>
                  <div ref={gateTextRef} className="gt">
                    <div className="dv">॥ जय जिनेन्द्र ॥</div>
                    <h1>
                      {groomName} &amp; {brideName}
                    </h1>
                    <div className="k">
                      {WED_DAY} {WED_MONTH} {WED_YEAR} · {WEDDING_CONFIG.city}
                    </div>
                  </div>
                  <div ref={gateBtnRef} className="gate-btn-wrap">
                    <button
                      type="button"
                      className={`gate-img-btn${mandalaSpinning ? ' rotating' : ''}`}
                      aria-label={t('inv')}
                      onClick={openWithSound}
                    >
                      <img src="/assets/aistudio/image_3f3d3ad2.png" alt="Tap golden lotus mandala to open invitation" />
                    </button>
                  </div>
                </div>

                {/* Hero revealed beneath opening gate */}
                <div className="pg-stage plum-glow">
                  <div className="folio">
                    <div className="bgl" />
                    <div className="sweep" />
                    <div className="lamp" />
                    <div className="gar" data-par=".03" />
                    <div className="hz">
                      <div className="a dv" style={{ ...cssVarDelay(0), fontSize: 'clamp(15px, min(4vw, 2.5svh), 22px)' }}>
                        ॥ जय जिनेन्द्र ॥
                      </div>
                      <div className="a dedication" style={cssVarDelay(1)}>
                        {t('forFamily')}
                      </div>
                      <div className="a k" style={cssVarDelay(2)}>
                        {t('mil')}
                      </div>
                      <div>
                        <div className="a nm" style={cssVarDelay(3)}>
                          {groomName}
                        </div>
                        <div className="a and" style={cssVarDelay(4)}>
                          &amp;
                        </div>
                        <div className="a nm" style={cssVarDelay(5)}>
                          {brideName}
                        </div>
                      </div>
                      <div className="a ln" style={{ ...cssVarDelay(6), width: '60%' }} />
                      <div className="a dt" style={cssVarDelay(7)}>
                        {WED_DAY} · {WED_MONTH} · {WED_YEAR}
                        <br />
                        {WEDDING_CONFIG.city}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 02 · Blessings & Families */}
          <section className="pg fam" data-t="Blessings">
            <div className="pg-stage warm">
              <div className="folio">
                <div className="bgl" />
                <div className="gar" data-par=".02" style={{ opacity: 0.9 }} />
                <div className="fm">
                  <div className="fig rv" role="img" aria-label="Jain Tirthankar seated in meditation" />
                  <div className="k rv" style={cssVarDelay(1)}>
                    {t('k0')}
                  </div>
                  <p className="nv rv" style={cssVarDelay(2)}>
                    णमो अरिहंताणं
                    <br />
                    णमो सिद्धाणं
                    <br />
                    णमो आयरियाणं
                    <br />
                    णमो उवज्झायाणं
                    <br />
                    णमो लोए सव्वसाहूणं
                  </p>
                  <div className="fa">
                    {WEDDING_CONFIG.fam.map((item, idx) => (
                      <div key={item[0]} className="rv" style={cssVarDelay(idx + 3)}>
                        <small>{item[famIndex]}</small>
                        <h3>{item[2 + famIndex]}</h3>
                        <small style={{ color: 'var(--ink)', letterSpacing: '.12em' }}>{item[4 + famIndex]}</small>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 03 · The Pink City */}
          <section className="pg pc" data-t="The Pink City">
            <div className="split-door-overlay" aria-hidden="true">
              <span className="split-left" />
              <span className="split-right" />
            </div>
            <div className="pc-inner">
              <div className="hm" data-par="-.04" role="img" aria-label="Hawa Mahal, Jaipur">
                {SLICE_INDICES.map((n) => (
                  <span key={n} style={cssVarSlice(n)} />
                ))}
              </div>
              <div className="pct">
                <div className="k rv">{t('pk')}</div>
                <h2 className="hh rv" style={cssVarDelay(1)}>
                  {t('ph')}
                </h2>
                <div className="ln rv" style={{ width: '40%', transformOrigin: 'left' }} />
                <p className="pp rv" style={cssVarDelay(2)}>
                  {t('pp')}
                </p>
                <div className="k rv" style={{ ...cssVarDelay(3), color: 'var(--plum)' }}>
                  {WED_DAY} {WED_MONTH} {WED_YEAR}
                </div>
              </div>
            </div>
          </section>

          {/* 04 · The Wedding Day */}
          <section className="pg wa" data-t="The Wedding Day">
            <div className="pg-stage warm">
              <div className="folio">
                <div className="bgl" />
                <div className="un" />
                <div className="az">
                  <div className="k rv">{t('ak')}</div>
                  <div className="big rv" style={cssVarDelay(1)}>
                    {WED_DAY}
                  </div>
                  <div className="az-time rv" style={cssVarDelay(2)}>
                    {WED_MONTH} {WED_YEAR} · {formatTime12(WEDDING_CONFIG.time)}
                  </div>
                  <p className="pp az-venue rv" style={cssVarDelay(3)}>
                    {WEDDING_CONFIG.venue}
                  </p>
                  <a
                    className="btn solid rv"
                    style={cssVarDelay(4)}
                    href={mainCalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t('cal')}
                  </a>
                </div>
              </div>
            </div>
          </section>

          {/* 05 · Our Story (Card Swipe Deck Animation) */}
          <section className="pg sty" data-t="Our Story" id="story">
            <div className="tex" data-par=".15" />
            <div className="si">
              <div className="k rv">{t('sk')}</div>
              <h2 className="hh rv" style={cssVarDelay(1)}>
                {t('sh')}
              </h2>
              <p className="pp rv" style={cssVarDelay(2)}>
                {t('sp')}
              </p>
            </div>

            <div className="deck-wrap rv" style={cssVarDelay(2)}>
              <div className="deck-stage">
                {WEDDING_CONFIG.story.map((s, i) => {
                  const rel = (i - storyIdx + totalStories) % totalStories;
                  let stateClass = 'back-hidden';
                  if (rel === 0) stateClass = 'front';
                  else if (rel === 1) stateClass = 'next-1';
                  else if (rel === 2) stateClass = 'next-2';

                  const flyClass =
                    rel === 0 && flyingDir ? (flyingDir === 'left' ? 'fly-left' : 'fly-right') : '';
                  const dragStyle: CSSProperties | undefined =
                    rel === 0 && isDraggingCard
                      ? {
                          transform: `translate3d(${dragX}px, ${Math.abs(dragX) * -0.05}px, 0) rotate(${(dragX * 0.045).toFixed(2)}deg)`,
                        }
                      : undefined;

                  return (
                    <article
                      key={s[1]}
                      className={`swipe-card ${stateClass} ${isDraggingCard && rel === 0 ? 'dragging' : ''} ${flyClass}`.trim()}
                      style={dragStyle}
                      onPointerDown={rel === 0 ? onCardPointerDown : undefined}
                      onPointerMove={rel === 0 ? onCardPointerMove : undefined}
                      onPointerUp={rel === 0 ? onCardPointerEnd : undefined}
                      onPointerCancel={rel === 0 ? onCardPointerEnd : undefined}
                    >
                      <div className="ph">
                        <i
                          className="im"
                          style={
                            s[5]
                              ? { backgroundImage: `url("${s[5]}")`, backgroundSize: 'cover', backgroundPosition: 'center' }
                              : cropStyle(s[0], 0.8)
                          }
                        />
                      </div>
                      <div className="no">
                        {String(i + 1).padStart(2, '0')} / {String(totalStories).padStart(2, '0')} · {s[3]}
                      </div>
                      <h3>{lang === 'hi' ? s[2] : s[1]}</h3>
                      <p>{s[4]}</p>
                    </article>
                  );
                })}
              </div>

              <div className="deck-controls">
                <button
                  type="button"
                  className="deck-btn"
                  aria-label="Previous story card"
                  onClick={() => triggerStorySwipe('right')}
                >
                  ←
                </button>
                <div className="deck-dots" aria-label="Story chapters">
                  {WEDDING_CONFIG.story.map((s, idx) => (
                    <button
                      key={s[1]}
                      type="button"
                      className={idx === storyIdx ? 'active' : ''}
                      aria-label={`Story chapter ${idx + 1}`}
                      onClick={() => triggerStorySwipe(idx >= storyIdx ? 'left' : 'right', idx)}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  className="deck-btn"
                  aria-label="Next story card"
                  onClick={() => triggerStorySwipe('left')}
                >
                  →
                </button>
              </div>
              <div className="k">{t('swipeHint')}</div>
            </div>
          </section>

          {/* 06 · The Celebrations */}
          <section className="pg evp" data-t="The Celebrations" id="events">
            <div className="evp-bg" />
            <div className="un" />
            <div className="ei">
              <div className="k rv">{t('ek')}</div>
              <h2 className="hh rv" style={cssVarDelay(1)}>
                {t('eh')}
              </h2>
              <p className="pp rv" style={cssVarDelay(2)}>
                {t('ep')}
              </p>
            </div>
            <div className="events-list">
              {WEDDING_CONFIG.events.map((ev) => {
                const d = new Date(`${ymdOffset(ev.o)}T00:00:00Z`);
                const dateLabel = d.toLocaleDateString('en-IN', {
                  weekday: 'short',
                  month: 'short',
                  timeZone: 'UTC',
                });
                return (
                  <article key={ev.en} className="ec rv">
                    <div className="ec-head">
                      <div className="d">{String(d.getUTCDate()).padStart(2, '0')}</div>
                      <div className="m">
                        {dateLabel} · {formatTime12(ev.t)}
                      </div>
                    </div>
                    <h3>{lang === 'hi' ? ev.hi : ev.en}</h3>
                    <p className="pp">{ev.x}</p>
                    <div className="lk">
                      <a href={gcalLink(ev.en, ev.o, ev.t, ev.d)} target="_blank" rel="noopener noreferrer">
                        {t('cal')}
                      </a>
                      <a href={WEDDING_CONFIG.map} target="_blank" rel="noopener noreferrer">
                        {t('map')}
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* 08 · Rang Rajasthan (Moves Down First, Then Left-to-Right Cursor/Scroll Transition) */}
          <section className="pg cul" data-t="Rang Rajasthan" id="cult">
            <div className="cul-runway" ref={culRunwayRef}>
              <div
                className="cul-sticky"
                ref={culStickyRef}
                onPointerMove={onCulPointerMove}
                onPointerLeave={onCulPointerLeave}
              >
                <div className="cul-header">
                  <div className="k rv">{t('ck2')}</div>
                  <h2 className="hh rv" style={cssVarDelay(1)}>
                    {t('ch2')}
                  </h2>
                  <p className="pp rv" style={cssVarDelay(2)}>
                    {t('cp2')}
                  </p>
                  <div className="cul-pan-bar">
                    <span>{t('cultHint')}</span>
                    <div className="cul-pan-meter">
                      <i ref={culMeterRef} />
                    </div>
                  </div>
                </div>

                <div className="cul-track" ref={culTrackRef}>
                  {WEDDING_CONFIG.cult.map((item, i) => {
                    const bgStyle: CSSProperties = item.imageUrl
                      ? {
                          backgroundImage: `url("${item.imageUrl}")`,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                        }
                      : item.crop
                        ? cropStyle(item.crop, item.round ? 1 : 0.9)
                        : {};

                    return (
                      <article key={item.id} className="cu rv" style={cssVarDelay(i % 3)}>
                        <div className={`ph${item.round ? ' rd' : ''}`}>
                          <i className="im" style={bgStyle} />
                        </div>
                        <div className="no">0{i + 1}</div>
                        <h3>{lang === 'hi' ? item.hi : item.en}</h3>
                        <p>{item.desc}</p>
                      </article>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* 09 · Venue */}
          <section className="pg ven" data-t="Venue">
            <div className="ven-inner">
              <div className="vm rv">
                <svg viewBox="0 0 400 290" role="img" aria-label="Route map to the venue">
                  <rect width="400" height="290" fill="#f1e3d3" />
                  <path
                    d="M-10 214C70 168 150 232 230 186S350 150 410 176"
                    stroke="#c9d9de"
                    strokeWidth="26"
                    fill="none"
                  />
                  <g stroke="#fbf3ea" strokeWidth="7" fill="none" strokeLinecap="round">
                    <path d="M0 96H400M126-4V294M262-4V294M0 262L400 36" />
                  </g>
                  <g stroke="#e0cdb6" strokeWidth="1.4" fill="none">
                    <path d="M0 146H400M60-4V294M196-4V294M330-4V294M0 40H400" />
                  </g>
                  <g fill="#cfd8b0" opacity=".8">
                    <rect x="270" y="212" width="90" height="56" rx="4" />
                    <rect x="18" y="26" width="70" height="46" rx="4" />
                  </g>
                  <path
                    id="rt"
                    className="route"
                    pathLength={1}
                    d="M34 254C80 222 118 168 150 132S228 104 262 80 330 54 348 52"
                  />
                  <circle r="4.2" fill="#5a1f35">
                    <animateMotion dur="7s" repeatCount="indefinite" begin="1s">
                      <mpath href="#rt" />
                    </animateMotion>
                  </circle>
                  <circle cx="34" cy="254" r="5" fill="#fbf3ea" stroke="#5a1f35" strokeWidth="2" />
                  <circle cx="348" cy="52" r="6" fill="#b5533c">
                    <animate attributeName="r" values="6;12;6" dur="2.6s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="1;.25;1" dur="2.6s" repeatCount="indefinite" />
                  </circle>
                  <circle cx="348" cy="52" r="5" fill="#5a1f35" />
                  <g fontFamily="Jost,sans-serif" fontSize="8.5" letterSpacing="1.6" fill="#5a1f35">
                    <text x="44" y="276">STATION</text>
                    <text x="244" y="44">WEDDING VENUE</text>
                    <text x="360" y="20">N ↑</text>
                  </g>
                </svg>
              </div>
              <div className="vi">
                <div className="k rv">{t('vk')}</div>
                <h2 className="hh rv" style={cssVarDelay(1)}>
                  {t('vh')}
                </h2>
                <p className="pp rv" style={cssVarDelay(2)}>
                  {WEDDING_CONFIG.venue}
                </p>
                <div className="ig rv" style={cssVarDelay(3)}>
                  <div>
                    <b>{t('stay')}</b>
                    <span>{t('stayt')}</span>
                  </div>
                  <div>
                    <b>{t('park')}</b>
                    <span>{t('parkt')}</span>
                  </div>
                  <div>
                    <b>{t('trav')}</b>
                    <span>{t('travt')}</span>
                  </div>
                  <div>
                    <b>{t('att')}</b>
                    <span>{t('attt')}</span>
                  </div>
                </div>
                <div className="row rv" style={{ ...cssVarDelay(4), justifyContent: 'flex-start' }}>
                  <a className="btn" href={WEDDING_CONFIG.map} target="_blank" rel="noopener noreferrer">
                    {t('map')}
                  </a>
                </div>
              </div>
            </div>
          </section>

          {/* 09 · Moments from our Sagai (3D Keepsake Book Flip Album) */}
          <section className="pg gal" data-t="Gallery" id="gallery">
            <div className="gal-head">
              <div className="k rv">{t('gk')}</div>
              <h2 className="hh rv" style={cssVarDelay(1)}>
                {t('gh')}
              </h2>
              <p className="pp rv" style={cssVarDelay(2)}>
                {t('gp')}
              </p>
            </div>

            <div className="book-wrap rv" style={cssVarDelay(2)}>
              {isSpreadBook ? (
                <div
                  className="book-spread"
                  onPointerDown={onBookPointerDown}
                  onPointerUp={onBookPointerUp}
                  role="region"
                  aria-label="Sagai keepsake photo book"
                >
                  <div className="book-board" />
                  <div className="book-spine" />

                  {/* Left base: Photo 1 story */}
                  <div className="book-base-left">
                    <div className="book-story-page">
                      <div className="gal-date">
                        01 / {String(totalBookPhotos).padStart(2, '0')} · {WEDDING_CONFIG.gallery[0].date}
                      </div>
                      <h3>
                        {lang === 'hi' ? WEDDING_CONFIG.gallery[0].hi : WEDDING_CONFIG.gallery[0].en}
                      </h3>
                      <div className="book-story-seal" />
                      <p>
                        {lang === 'hi'
                          ? WEDDING_CONFIG.gallery[0].captionHi
                          : WEDDING_CONFIG.gallery[0].captionEn}
                      </p>
                    </div>
                  </div>

                  {/* Right base: Last photo */}
                  {(() => {
                    const lastItem = WEDDING_CONFIG.gallery[totalBookPhotos - 1];
                    const lastBg: CSSProperties = lastItem.imageUrl
                      ? { backgroundImage: `url("${lastItem.imageUrl}")` }
                      : lastItem.crop
                        ? cropStyle(lastItem.crop, 0.8)
                        : {};
                    return (
                      <div className="book-base-right">
                        <div className="book-photo-frame">
                          <div className="gal-img" style={lastBg} />
                          <div className="gal-sheen" />
                        </div>
                      </div>
                    );
                  })()}

                  {/* Turning 3D Leaves (each leaf shows photo i on front and photo i+1 story on back) */}
                  {WEDDING_CONFIG.gallery.slice(0, totalBookPhotos - 1).map((item, idx) => {
                    const isFlipped = idx < bookPage;
                    const nextItem = WEDDING_CONFIG.gallery[idx + 1];
                    const frontBg: CSSProperties = item.imageUrl
                      ? { backgroundImage: `url("${item.imageUrl}")` }
                      : item.crop
                        ? cropStyle(item.crop, 0.8)
                        : {};

                    return (
                      <div
                        key={item.id}
                        className={`book-leaf ${isFlipped ? 'flipped' : ''}`.trim()}
                        style={{ zIndex: isFlipped ? idx + 1 : totalBookPhotos - idx }}
                      >
                        <div className="book-face front">
                          <div className="book-photo-frame">
                            <div className="gal-img" style={frontBg} />
                            <div className="gal-sheen" />
                          </div>
                        </div>
                        <div className="book-face back">
                          <div className="book-story-page">
                            <div className="gal-date">
                              {String(idx + 2).padStart(2, '0')} / {String(totalBookPhotos).padStart(2, '0')} ·{' '}
                              {nextItem.date}
                            </div>
                            <h3>{lang === 'hi' ? nextItem.hi : nextItem.en}</h3>
                            <div className="book-story-seal" />
                            <p>{lang === 'hi' ? nextItem.captionHi : nextItem.captionEn}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div
                  className="book-single"
                  onPointerDown={onBookPointerDown}
                  onPointerUp={onBookPointerUp}
                  role="region"
                  aria-label="Sagai keepsake photo book"
                >
                  <div className="book-board" />
                  <div className="book-single-spine" />
                  {WEDDING_CONFIG.gallery.map((item, idx) => {
                    const isFlipped = idx < bookPage;
                    const bgStyle: CSSProperties = item.imageUrl
                      ? { backgroundImage: `url("${item.imageUrl}")` }
                      : item.crop
                        ? cropStyle(item.crop, 0.8)
                        : {};

                    return (
                      <article
                        key={item.id}
                        className={`book-single-leaf ${isFlipped ? 'flipped' : ''}`.trim()}
                        style={{ zIndex: totalBookPhotos - idx }}
                      >
                        <div className="book-photo-frame">
                          <div className="gal-img" style={bgStyle} />
                          <div className="gal-sheen" />
                        </div>
                        <div className="book-single-meta">
                          <div className="gal-date">
                            {String(idx + 1).padStart(2, '0')} / {String(totalBookPhotos).padStart(2, '0')} ·{' '}
                            {item.date}
                          </div>
                          <h3>{lang === 'hi' ? item.hi : item.en}</h3>
                          <p>{lang === 'hi' ? item.captionHi : item.captionEn}</p>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}

              <div className="gal-nav">
                <button
                  type="button"
                  className="deck-btn"
                  aria-label="Previous page"
                  disabled={bookPage === 0}
                  onClick={() => flipBookTo(bookPage - 1)}
                >
                  ←
                </button>
                <div className="deck-dots" aria-label="Album pages">
                  {WEDDING_CONFIG.gallery.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      className={idx === bookPage ? 'active' : ''}
                      aria-label={`Page ${idx + 1}`}
                      onClick={() => flipBookTo(idx)}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  className="deck-btn"
                  aria-label="Next page"
                  disabled={bookPage === totalBookPhotos - 1}
                  onClick={() => flipBookTo(bookPage + 1)}
                >
                  →
                </button>
              </div>
              <div className="k">{t('flipHint')}</div>
            </div>
          </section>

          {/* 11 · Blessings Wall (Input Text Box Design + Rajasthani Namaste + Left-to-Right Marquee) */}
          <section className="pg bl" data-t="Blessings" onClick={() => focusedTile && setFocusedTile(null)}>
            <div className="bgl" />
            <div className="un" />
            <div className="gar" data-par=".02" style={{ opacity: 0.9 }} />
            <div className="bt" onClick={(e) => e.stopPropagation()}>
              <div className="bl-open-compose rv" style={cssVarDelay(1)}>
                <div className="bl-compose-head">
                  <div className="k">{t('bk')}</div>
                  <h2 className="hh">{t('bh')}</h2>
                </div>

                {wishStage !== 'idle' && pendingWish ? (
                  <div className={`bl-fold-stage ${wishStage}`} aria-live="polite">
                    <div className="bl-fold-sheet">
                      <p>“{pendingWish[1]}”</p>
                      <small>— {pendingWish[0]}</small>
                    </div>
                    <div className="bl-letter-box" aria-hidden="true">
                      <div className="bl-box-flap" />
                      <div className="bl-box-pocket" />
                      <div className="bl-wax-seal">ॐ</div>
                    </div>
                    <div className="bl-stage-status">
                      {wishStage === 'folding' ? t('blFolding') : t('blSealed')}
                    </div>
                  </div>
                ) : (
                  <form className="bl-input-form" onSubmit={handleWishSubmit}>
                    <div>
                      <label htmlFor="wn">{t('nm')}</label>
                      <input
                        type="text"
                        id="wn"
                        maxLength={28}
                        autoComplete="name"
                        value={wishName}
                        onChange={(e) => setWishName(e.target.value)}
                      />
                    </div>
                    <div>
                      <label htmlFor="wm">{t('ms')}</label>
                      <textarea
                        id="wm"
                        rows={2}
                        maxLength={110}
                        required
                        value={wishMsg}
                        onChange={(e) => setWishMsg(e.target.value)}
                      />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'center' }}>
                      <button className="btn solid" type="submit">
                        {t('lb')}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>

            <div className="bl-marquee-wrap">
              <div className="k">{t('blTapHoverHint')}</div>
              <div className={`bl-marquee-viewport${focusedTile !== null ? ' has-focus' : ''}`}>
                <div className={`bl-marquee-track${focusedTile !== null ? ' paused' : ''}`}>
                  {[0, 1].map((group) => (
                    <div key={group} className="bl-marquee-group" aria-hidden={group === 1}>
                      {allWishes.map((w, idx) => {
                        const isFocused =
                          focusedTile !== null && focusedTile.group === group && focusedTile.idx === idx;
                        const isBlurred = focusedTile !== null && !isFocused;
                        return (
                          <button
                            key={`wish-${group}-${idx}-${w[0]}`}
                            type="button"
                            className={`bl-wish-tile${isFocused ? ' is-hovered' : ''}${isBlurred ? ' blurred' : ''}${justArrived && idx === 0 ? ' arrived' : ''}`}
                            tabIndex={group === 1 ? -1 : undefined}
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleFocusWish(group, idx);
                            }}
                          >
                            <p>“{w[1]}”</p>
                            <small>— {w[0]}</small>
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bl-footer-art rv" style={cssVarDelay(2)} aria-hidden="true">
              <img
                src="/assets/aistudio/image_a12eb88d.png"
                alt="Bride and groom standing beneath a floral pavilion"
              />
            </div>
          </section>

          {/* 12 · RSVP */}
          <section className="pg rs" data-t="RSVP">
            <div className="pg-stage warm">
              <div className="folio">
                <div className="bgl" />
                <div className="gar" data-par=".02" />
                <div className="rf">
                  {!savedRsvp && (
                    <button
                      type="button"
                      className={`rsvp-char-btn${khammaBurst ? ' khamma-ring' : ''}`}
                      aria-label={t('khammaTapHint')}
                      onClick={playKhammaGhani}
                    >
                      {khammaBurst && <span className="khamma-badge">॥ खम्मा घणी ॥</span>}
                      <img
                        className="rsvp-host-img"
                        src="/assets/aistudio/image_15f89206.png"
                        alt="Warm Rajasthani Namaste"
                      />
                      <span className="rsvp-char-hint">{t('khammaTapHint')}</span>
                    </button>
                  )}
                  <div className="k rv">{t('rk')}</div>
                  <h2 className="hh rv" style={cssVarDelay(1)}>
                    {t('rh')}
                  </h2>

                  {savedRsvp ? (
                    <div className="ok">
                      {savedRsvp.at.startsWith('Joy') ? (
                        <button
                          type="button"
                          className={`rsvp-char-btn${khammaBurst ? ' khamma-ring' : ''}`}
                          aria-label={t('khammaTapHint')}
                          onClick={playKhammaGhani}
                        >
                          {khammaBurst && <span className="khamma-badge">॥ खम्मा घणी ॥</span>}
                          <img
                            className="rsvp-thank-img"
                            src="/assets/aistudio/image_15f89206.png"
                            alt="Warm Rajasthani Namaste"
                          />
                          <span className="rsvp-char-hint">{t('khammaTapHint')}</span>
                        </button>
                      ) : (
                        <h2 className="hh">
                          {lang === 'hi' ? 'आपकी कमी खलेगी' : 'We will miss you'}
                        </h2>
                      )}
                      <p className="pp">
                        {savedRsvp.n},{' '}
                        {lang === 'hi' ? 'आपका उत्तर सहेजा गया है।' : 'your reply is saved on this device.'}
                      </p>
                      <div className="row">
                        <a
                          className="btn solid"
                          target="_blank"
                          rel="noopener noreferrer"
                          href={`https://wa.me/${WEDDING_CONFIG.wa}?text=${encodeURIComponent(
                            `${savedRsvp.at}: ${savedRsvp.n}\nGuests: ${savedRsvp.g}\nFunctions: ${savedRsvp.ev.join(', ') || '-'}\nFood: ${savedRsvp.f}\n${savedRsvp.m}`
                          )}`}
                        >
                          WhatsApp
                        </a>
                        <a className="btn" target="_blank" rel="noopener noreferrer" href={mainCalUrl}>
                          {t('cal')}
                        </a>
                        <button
                          type="button"
                          className="btn"
                          onClick={() => {
                            setSavedRsvp(null);
                            setRsvpStep(0);
                          }}
                        >
                          Edit
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <form className="rv" style={cssVarDelay(2)} onSubmit={handleRsvpSubmit} noValidate>
                        <div className={`stp ${rsvpStep === 0 ? 'on' : ''}`}>
                          <div>
                            <label htmlFor="rn">{t('nm')}</label>
                            <input
                              ref={rsvpNameInputRef}
                              type="text"
                              id="rn"
                              maxLength={40}
                              autoComplete="name"
                              required
                              value={rsvpName}
                              style={rsvpNameError ? { borderColor: '#b5533c' } : undefined}
                              onChange={(e) => {
                                setRsvpName(e.target.value);
                                if (rsvpNameError && e.target.value.trim()) setRsvpNameError(false);
                              }}
                            />
                          </div>
                          <div>
                            <span className="lb">{t('at')}</span>
                            <div className="pl">
                              <label>
                                <input
                                  type="radio"
                                  name="at"
                                  value="Joyfully attending"
                                  checked={rsvpAttend === 'Joyfully attending'}
                                  onChange={(e) => setRsvpAttend(e.target.value)}
                                />
                                <span>{t('y1')}</span>
                              </label>
                              <label>
                                <input
                                  type="radio"
                                  name="at"
                                  value="Unable to attend"
                                  checked={rsvpAttend === 'Unable to attend'}
                                  onChange={(e) => setRsvpAttend(e.target.value)}
                                />
                                <span>{t('y2')}</span>
                              </label>
                            </div>
                          </div>
                          <div>
                            <label htmlFor="rg">{t('gs')}</label>
                            <select id="rg" value={rsvpGuests} onChange={(e) => setRsvpGuests(e.target.value)}>
                              {['1', '2', '3', '4', '5', '6'].map((num) => (
                                <option key={num} value={num}>
                                  {num}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="row" style={{ justifyContent: 'flex-start' }}>
                            <button type="button" className="btn solid" onClick={handleRsvpContinue}>
                              {t('nxt')}
                            </button>
                          </div>
                        </div>

                        <div className={`stp ${rsvpStep === 1 ? 'on' : ''}`}>
                          <div>
                            <span className="lb">{t('ev')}</span>
                            <div className="pl">
                              {WEDDING_CONFIG.events.map((ev) => (
                                <label key={ev.en}>
                                  <input
                                    type="checkbox"
                                    value={ev.en}
                                    checked={rsvpEvents.includes(ev.en)}
                                    onChange={() => toggleEventSelection(ev.en)}
                                  />
                                  <span>{lang === 'hi' ? ev.hi : ev.en}</span>
                                </label>
                              ))}
                            </div>
                          </div>
                          <div>
                            <label htmlFor="rf2">{t('fd')}</label>
                            <select id="rf2" value={rsvpFood} onChange={(e) => setRsvpFood(e.target.value)}>
                              <option value="Jain / Sattvik (no onion, no garlic)">
                                Jain / Sattvik (no onion, no garlic)
                              </option>
                              <option value="Strict Jain (no root vegetables)">
                                Strict Jain (no root vegetables)
                              </option>
                            </select>
                          </div>
                          <div>
                            <label htmlFor="rm">{t('rm')}</label>
                            <textarea
                              id="rm"
                              rows={2}
                              maxLength={140}
                              value={rsvpMessage}
                              onChange={(e) => setRsvpMessage(e.target.value)}
                            />
                          </div>
                          <div className="row" style={{ justifyContent: 'flex-start' }}>
                            <button type="button" className="btn" onClick={() => setRsvpStep(0)}>
                              {t('bkb')}
                            </button>
                            <button type="submit" className="btn solid">
                              {t('sd')}
                            </button>
                          </div>
                        </div>
                      </form>

                      <div className="dots rv" style={cssVarDelay(3)}>
                        <i className={rsvpStep >= 0 ? 'on' : ''} />
                        <i className={rsvpStep >= 1 ? 'on' : ''} />
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* 13 · Dhanyavaad Closing */}
          <section className="pg end" data-t="Dhanyavaad">
            <div className="pg-stage dark-glow">
              <div className="folio">
                <div className="bgl" />
                <div className="un" />
                <div className="ez">
                  <div className="k rv">{t('zk')}</div>
                  <div className="sg">
                    {groomName} &amp; {brideName}
                  </div>
                  <p className="pp rv" style={{ ...cssVarDelay(1), textAlign: 'center' }}>
                    {t('zp')}
                  </p>
                  <div className="dv rv" style={{ ...cssVarDelay(2), fontSize: 'calc(var(--c) * 6)' }}>
                    जय जिनेन्द्र · धन्यवाद
                  </div>
                  <button
                    type="button"
                    className="btn rv"
                    style={cssVarDelay(3)}
                    onClick={() => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })}
                  >
                    {t('tp')}
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      {showThankPopup && (
        <div
          className="thank-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="thank-popup-title"
          onClick={() => setShowThankPopup(false)}
        >
          <div className="thank-popup" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="thank-close-x"
              aria-label={t('thankClose')}
              onClick={() => setShowThankPopup(false)}
            >
              ×
            </button>
            <div className="dv">॥ जय जिनेन्द्र ॥</div>
            <button
              type="button"
              className={`rsvp-char-btn${khammaBurst ? ' khamma-ring' : ''}`}
              aria-label={t('khammaTapHint')}
              onClick={playKhammaGhani}
            >
              {khammaBurst && <span className="khamma-badge">॥ खम्मा घणी ॥</span>}
              <img
                className="thank-popup-img"
                src="/assets/aistudio/image_15f89206.png"
                alt="Warm Rajasthani Namaste"
              />
              <span className="rsvp-char-hint">{t('khammaTapHint')}</span>
            </button>
            <h3 id="thank-popup-title" className="hh">
              {savedRsvp?.n || rsvpName.trim()}
            </h3>
            <p className="pp">{t('thankBody')}</p>
            <div className="row">
              {savedRsvp && (
                <a
                  className="btn solid"
                  target="_blank"
                  rel="noopener noreferrer"
                  href={`https://wa.me/${WEDDING_CONFIG.wa}?text=${encodeURIComponent(
                    `${savedRsvp.at}: ${savedRsvp.n}\nGuests: ${savedRsvp.g}\nFunctions: ${savedRsvp.ev.join(', ') || '-'}\nFood: ${savedRsvp.f}\n${savedRsvp.m}`
                  )}`}
                >
                  WhatsApp
                </a>
              )}
              <a className="btn" target="_blank" rel="noopener noreferrer" href={mainCalUrl}>
                {t('cal')}
              </a>
              <button type="button" className="btn" onClick={() => setShowThankPopup(false)}>
                {t('thankClose')}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
