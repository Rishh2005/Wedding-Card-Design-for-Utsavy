import { Fragment, memo, useEffect, useRef, useState, type CSSProperties, type FormEvent, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent } from 'react';
import { CalendarPlus, ChevronLeft, ChevronRight, Clock, Feather, Flower2, MapPin, Sun, BookOpen } from 'lucide-react';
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

type WordAnimVariant =
  | 'curtain-up'
  | 'gold-sweep'
  | 'drop-cascade'
  | 'split-wing'
  | 'unfold-3d'
  | 'petal-float'
  | 'letter-track';

type VenuePart = 'map' | 'gather' | 'stay' | 'park' | 'trav' | 'att';
type MotifSoundId = 'jharokha' | 'floral' | 'camel' | 'mandala' | 'dhol' | 'palace' | 'hands' | 'mojari';

const SLICE_INDICES = Array.from({ length: 10 }, (_, i) => i);

const STORY_TITLE_VARIANTS: WordAnimVariant[] = ['gold-sweep', 'unfold-3d', 'split-wing', 'drop-cascade'];
const STORY_BODY_VARIANTS: WordAnimVariant[] = ['curtain-up', 'petal-float', 'letter-track', 'petal-float'];

const MID_DATE_MOTIFS: Record<
  number,
  {
    id: MotifSoundId;
    img: string;
    labelEn: string;
    labelHi: string;
    dayEn: string;
    dayHi: string;
    cueEn: string;
    cueHi: string;
  }
> = {
  0: {
    id: 'jharokha',
    img: '/assets/aistudio/image_67db5b89.png',
    labelEn: 'Jharokha window chimes',
    labelHi: 'झरोखा घंटियाँ',
    dayEn: 'Day I · Morning',
    dayHi: 'प्रथम दिवस · प्रातः',
    cueEn: 'Saffron & Ivory Silk · Palace Courtyard',
    cueHi: 'केसरिया व क्रीम रेशम · हवेली आँगन',
  },
  1: {
    id: 'floral',
    img: '/assets/aistudio/image_5b8e82e3.png',
    labelEn: 'Floral breeze chimes',
    labelHi: 'पुष्प मधुर ध्वनि',
    dayEn: 'Day II · Afternoon',
    dayHi: 'द्वितीय दिवस · दोपहर',
    cueEn: 'Emerald & Rose Bandhani · Garden Lawn',
    cueHi: 'हरा व गुलाबी बांधनी · हवेली बाग',
  },
  2: {
    id: 'camel',
    img: '/assets/aistudio/image_35189bfe.png',
    labelEn: 'Caravan ghungroo bells',
    labelHi: 'कारवाँ घुँघरू नाद',
    dayEn: 'Day III · Morning',
    dayHi: 'तृतीय दिवस · प्रातः',
    cueEn: 'Marigold Yellow · Courtyard Ritual',
    cueHi: 'गेंदा पीला · मंगल हल्दी रस्म',
  },
  3: {
    id: 'mandala',
    img: '/assets/aistudio/image_0af17952.png',
    labelEn: 'Lotus mandala chime',
    labelHi: 'कमल मंडल घुँघरू',
    dayEn: 'Day III · Afternoon',
    dayHi: 'तृतीय दिवस · दोपहर',
    cueEn: 'Heritage Brocade · Maternal Blessings',
    cueHi: 'पारंपरिक जरी · ननिहाल स्वागत',
  },
  4: {
    id: 'dhol',
    img: '/assets/aistudio/image_c6ab2e2a.png',
    labelEn: 'Rajasthani dhol beats',
    labelHi: 'राजस्थानी ढोल थाप',
    dayEn: 'Day III · Evening',
    dayHi: 'तृतीय दिवस · संध्या',
    cueEn: 'Royal Jewel Tones · Lantern Courtyard',
    cueHi: 'शाही रंग · दीप आँगन नृत्य',
  },
  5: {
    id: 'palace',
    img: '/assets/aistudio/image_1b7c6c2a.png',
    labelEn: 'Mandap gate bells',
    labelHi: 'मंडप द्वार नाद',
    dayEn: 'Day IV · Morning',
    dayHi: 'चतुर्थ दिवस · प्रातः',
    cueEn: 'Safa & Ivory Achkan · Royal Procession',
    cueHi: 'साफ़ा व शाही अचकन · मुख्य द्वार',
  },
  6: {
    id: 'hands',
    img: '/assets/aistudio/image_f883dce6.png',
    labelEn: 'Sacred santoor chord',
    labelHi: 'पाणिग्रहण संतूर',
    dayEn: 'Day IV · Muhurat',
    dayHi: 'चतुर्थ दिवस · शुभ मुहूर्त',
    cueEn: 'Crimson & Gold · Sacred Mandap',
    cueHi: 'सिंदूरी व स्वर्ण · पावन मंडप',
  },
  7: {
    id: 'mojari',
    img: '/assets/aistudio/image_9432f098.png',
    labelEn: 'Bidaai farewell chimes',
    labelHi: 'बिदाई पगध्वनि',
    dayEn: 'Day IV · Farewell',
    dayHi: 'चतुर्थ दिवस · बिदाई',
    cueEn: 'Velvet Shawls · Heartfelt Blessings',
    cueHi: 'स्नेह आलिंगन · पावन बिदाई',
  },
};


const WEDDING_DATE_UTC = new Date(`${WEDDING_CONFIG.date}T00:00:00Z`);
const WEDDING_TARGET_MS = new Date(`${WEDDING_CONFIG.date}T${WEDDING_CONFIG.time}:00+05:30`).getTime();

const WED_MONTH = WEDDING_DATE_UTC.toLocaleDateString('en-IN', { month: 'long', timeZone: 'UTC' });
const WED_YEAR = WEDDING_DATE_UTC.getUTCFullYear();
const WED_DAY = WEDDING_DATE_UTC.getUTCDate();

function getCountdownParts() {
  const diff = Math.max(0, WEDDING_TARGET_MS - Date.now());
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  return { d, h, m, s };
}

function cssVarDelay(d: number): CSSProperties {
  return { ['--d' as string]: d };
}

function cssVarSlice(n: number): CSSProperties {
  return { ['--n' as string]: n };
}

function AnimatedWords({
  text,
  variant = 'curtain-up',
  immediate = false,
  baseDelay = 0,
}: {
  text: string;
  variant?: WordAnimVariant;
  immediate?: boolean;
  baseDelay?: number;
}) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <span className={`kw kw-${variant}${immediate ? ' kw-now' : ''}`}>
      {words.map((word, idx) => (
        <Fragment key={`${idx}-${word}`}>
          <span className="w-wrap">
            <span
              className="w"
              style={{
                ['--wi' as string]: idx,
                ['--wd' as string]: `${baseDelay}s`,
              }}
            >
              {word}
            </span>
          </span>
          {idx < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </span>
  );
}

const WeddingCountdown = memo(function WeddingCountdown({
  ariaLabel,
  daysLabel,
  hoursLabel,
  minutesLabel,
  secondsLabel,
}: {
  ariaLabel: string;
  daysLabel: string;
  hoursLabel: string;
  minutesLabel: string;
  secondsLabel: string;
}) {
  const [countdown, setCountdown] = useState(getCountdownParts);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdown(getCountdownParts());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const units = [
    { val: String(countdown.d).padStart(2, '0'), lbl: daysLabel },
    { val: String(countdown.h).padStart(2, '0'), lbl: hoursLabel },
    { val: String(countdown.m).padStart(2, '0'), lbl: minutesLabel },
    { val: String(countdown.s).padStart(2, '0'), lbl: secondsLabel },
  ];

  return (
    <div className="wa-countdown rv" style={cssVarDelay(2)} aria-label={ariaLabel}>
      {units.map((unit) => (
        <div key={unit.lbl} className="wa-cd-cell">
          <strong>{unit.val}</strong>
          <span>{unit.lbl}</span>
        </div>
      ))}
    </div>
  );
});

function getJaipurClockParts() {
  const now = new Date();
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    hour12: false,
  });
  const parts = fmt.formatToParts(now);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value || 0);
  const h24 = get('hour') % 24;
  const m = get('minute') % 60;
  const s = get('second') % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 || 12;
  return {
    h24,
    h12,
    m,
    s,
    period,
    digital: `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')} ${period}`,
  };
}

const CLOCK_TICKS = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];

const RoyalWeddingClock = memo(function RoyalWeddingClock({ lang }: { lang: Lang }) {
  const [clock, setClock] = useState(getJaipurClockParts);

  useEffect(() => {
    const id = window.setInterval(() => {
      setClock(getJaipurClockParts());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const secDeg = clock.s * 6;
  const minDeg = clock.m * 6 + clock.s * 0.1;
  const hourDeg = (clock.h12 % 12) * 30 + clock.m * 0.5;

  return (
    <div
      className="wa-clock-panel"
      aria-label={lang === 'hi' ? `जयपुर समय ${clock.digital}` : `Jaipur Palace Time ${clock.digital}`}
    >
      <div className="wa-analog-clock" aria-hidden="true">
        <svg viewBox="0 0 120 120" className="wa-clock-svg">
          <defs>
            <radialGradient id="waDialGrad" cx="50%" cy="42%" r="58%">
              <stop offset="0%" stopColor="#fffdf8" />
              <stop offset="72%" stopColor="#f8ebd4" />
              <stop offset="100%" stopColor="#ead0a2" />
            </radialGradient>
            <linearGradient id="waGoldRim" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f7df94" />
              <stop offset="50%" stopColor="#c69328" />
              <stop offset="100%" stopColor="#855a14" />
            </linearGradient>
          </defs>
          <circle cx="60" cy="60" r="56" fill="url(#waDialGrad)" stroke="url(#waGoldRim)" strokeWidth="2.8" />
          <circle cx="60" cy="60" r="50.5" fill="none" stroke="rgba(155, 65, 37, 0.34)" strokeWidth="0.9" strokeDasharray="2 3" />
          {CLOCK_TICKS.map((deg, idx) => (
            <line
              key={deg}
              x1="60"
              y1={idx % 3 === 0 ? '11' : '13'}
              x2="60"
              y2={idx % 3 === 0 ? '18' : '16.5'}
              stroke={idx % 3 === 0 ? '#5a1f35' : '#9b4125'}
              strokeWidth={idx % 3 === 0 ? '2' : '1.15'}
              strokeLinecap="round"
              transform={`rotate(${deg} 60 60)`}
            />
          ))}
          <text x="60" y="29.5" textAnchor="middle" fill="#5a1f35" fontSize="8" fontWeight="600" fontFamily="serif" fontStyle="italic">
            XII
          </text>
          <text x="60" y="96" textAnchor="middle" fill="#5a1f35" fontSize="8" fontWeight="600" fontFamily="serif" fontStyle="italic">
            VI
          </text>
          <g transform={`rotate(${hourDeg} 60 60)`}>
            <line x1="60" y1="63" x2="60" y2="34" stroke="#481326" strokeWidth="2.8" strokeLinecap="round" />
          </g>
          <g transform={`rotate(${minDeg} 60 60)`}>
            <line x1="60" y1="64" x2="60" y2="23" stroke="#9b4125" strokeWidth="1.9" strokeLinecap="round" />
          </g>
          <g transform={`rotate(${secDeg} 60 60)`}>
            <line x1="60" y1="69" x2="60" y2="19" stroke="#c08820" strokeWidth="1.1" strokeLinecap="round" />
          </g>
          <circle cx="60" cy="60" r="3.8" fill="url(#waGoldRim)" />
        </svg>
      </div>
      <div className="wa-clock-readout">
        <span className="wa-clock-city">
          {lang === 'hi' ? 'जयपुर · पावन समय' : 'Jaipur · Live Time'}
        </span>
        <strong className="wa-clock-digits">{clock.digital}</strong>
      </div>
    </div>
  );
});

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

  // Page 5: Interactive Story Card Swipe & Tap Deck
  const [storyIdx, setStoryIdx] = useState(0);
  const [dragX, setDragX] = useState(0);
  const [isDraggingCard, setIsDraggingCard] = useState(false);
  const [flyingDir, setFlyingDir] = useState<'left' | 'right' | null>(null);
  const [storyTapSide, setStoryTapSide] = useState<'left' | 'right' | null>(null);
  const deckStageRef = useRef<HTMLDivElement | null>(null);
  const cardDragStartRef = useRef<{ x: number; y: number; pointerId: number; moved: boolean } | null>(null);
  const swipeTimerRef = useRef<number | null>(null);
  const storyTapTimerRef = useRef<number | null>(null);

  // Page 8: Venue interactive part tap animations
  const [venueAnimActive, setVenueAnimActive] = useState<Partial<Record<VenuePart, boolean>>>({});
  const [activeVenuePart, setActiveVenuePart] = useState<VenuePart | null>(null);

  // Page 7: Move-down entry + Left-to-Right Cursor/Scroll Panorama (Rang Rajasthan)
  const culRunwayRef = useRef<HTMLDivElement | null>(null);
  const culStickyRef = useRef<HTMLDivElement | null>(null);
  const culTrackRef = useRef<HTMLDivElement | null>(null);
  const culPanTargetRef = useRef(0);
  const culPanCurrentRef = useRef(0);
  const culMeterRef = useRef<HTMLElement | null>(null);
  const culCursorActiveRef = useRef(false);
  const culButtonLockRef = useRef(false);
  const culLastScrollYRef = useRef(0);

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
  const [activeBlessingIdx, setActiveBlessingIdx] = useState<number | null>(null);
  const [blPopupFlipped, setBlPopupFlipped] = useState(false);
  const [justArrived, setJustArrived] = useState(false);
  const wishTimersRef = useRef<number[]>([]);
  const blSliderRef = useRef<HTMLDivElement | null>(null);
  const blFlipTimerRef = useRef<number | null>(null);
  const blDragRef = useRef<{ x: number; startScroll: number; moved: boolean } | null>(null);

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

  const [activeFamIdx, setActiveFamIdx] = useState<number | null>(null);
  const [activeEventIdx, setActiveEventIdx] = useState<number | null>(null);
  const [hoveredEventIdx, setHoveredEventIdx] = useState<number | null>(null);
  const [activeEvDay, setActiveEvDay] = useState<number | null>(null);
  const [motifPulse, setMotifPulse] = useState<Partial<Record<MotifSoundId, number>>>({});
  const suppressedHoverEventRef = useRef<number | null>(null);

  // Refs (non-rerendering high-frequency animation & pointer refs)
  const filmRef = useRef<HTMLElement | null>(null);
  const scrollBarRef = useRef<HTMLDivElement | null>(null);
  const eventsListRef = useRef<HTMLDivElement | null>(null);
  const frontCardRef = useRef<HTMLElement | null>(null);
  const pointerTargetRef = useRef<{ x: number; y: number; active: boolean }>({ x: 0, y: 0, active: false });
  const pointerCurrentRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const scrollVelTargetRef = useRef(0);
  const scrollVelCurrentRef = useRef(0);
  const lastVelScrollYRef = useRef(0);
  const wakeFramesRef = useRef<(() => void) | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const motesRunningRef = useRef(false);
  const rsvpNameInputRef = useRef<HTMLInputElement | null>(null);
  const khammaTimerRef = useRef<number | null>(null);
  const venFooterRef = useRef<HTMLElement | null>(null);
  const venFeatherRef = useRef<HTMLButtonElement | null>(null);
  const featherImgRef = useRef<HTMLImageElement | null>(null);
  const featherActiveRef = useRef(false);
  const featherBurstTimerRef = useRef<number | null>(null);
  const lastWindTimeRef = useRef(0);
  const prevFeatherDistRef = useRef(9999);
  const lastMotifSoundTimeRef = useRef<Partial<Record<MotifSoundId, number>>>({});

  const reduceMotion =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const t = <K extends keyof (typeof TRANSLATIONS)['en']>(k: K) => TRANSLATIONS[lang][k];
  const groomName = WEDDING_CONFIG.groom[lang];
  const brideName = WEDDING_CONFIG.bride[lang];
  const wedMonthLabel = WEDDING_DATE_UTC.toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', {
    month: 'long',
    timeZone: 'UTC',
  });
  const cityLabel = lang === 'hi' ? WEDDING_CONFIG.cityHi : WEDDING_CONFIG.city;
  const venueLabel = lang === 'hi' ? WEDDING_CONFIG.venueHi : WEDDING_CONFIG.venue;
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

  // Sculpted Courtyard Breeze / Wind Sound for Venue Peacock Feather
  const playFeatherWind = (intensity = 0.75) => {
    try {
      const a = getAudioCtx();
      if (a.state === 'suspended') {
        void a.resume();
      }
      const dur = 1.45;
      const sampleRate = a.sampleRate || 44100;
      const frameCount = Math.floor(sampleRate * dur);
      const buffer = a.createBuffer(1, frameCount, sampleRate);
      const data = buffer.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < frameCount; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.95 * b2 + white * 0.048;
        data[i] = (b0 + b1 + b2 + white * 0.06) * 0.42;
      }

      const src = a.createBufferSource();
      src.buffer = buffer;

      const bandpass = a.createBiquadFilter();
      bandpass.type = 'bandpass';
      bandpass.Q.value = 1.55;

      const lowpass = a.createBiquadFilter();
      lowpass.type = 'lowpass';

      const gain = a.createGain();
      const now = a.currentTime;
      const peakGain = 0.08 + Math.min(1, Math.max(0.2, intensity)) * 0.14;

      bandpass.frequency.setValueAtTime(220, now);
      bandpass.frequency.exponentialRampToValueAtTime(520 + intensity * 420, now + 0.42);
      bandpass.frequency.exponentialRampToValueAtTime(210, now + dur);

      lowpass.frequency.setValueAtTime(750, now);
      lowpass.frequency.exponentialRampToValueAtTime(1600, now + 0.45);
      lowpass.frequency.exponentialRampToValueAtTime(480, now + dur);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.34);
      gain.gain.exponentialRampToValueAtTime(peakGain * 0.6, now + 0.72);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      src.connect(bandpass).connect(lowpass).connect(gain).connect(a.destination);
      src.start(now);
      src.stop(now + dur + 0.05);
    } catch {
      // Ignore Web Audio blocks prior to gesture
    }
  };

  // Dedicated Cursor-Touch Sounds for the 8 Mid-Date Rajasthani Motifs (Tilak to Bidaai)
  const playMotifSound = (id: MotifSoundId) => {
    const nowMs = performance.now();
    if (nowMs - (lastMotifSoundTimeRef.current[id] || 0) < 280) return;
    lastMotifSoundTimeRef.current[id] = nowMs;

    setMotifPulse((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }));

    try {
      const a = getAudioCtx();
      if (a.state === 'suspended') {
        void a.resume();
      }
      const now = a.currentTime;

      if (id === 'jharokha') {
        [155, 118].forEach((f, idx) => {
          const osc = a.createOscillator();
          const gain = a.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(f, now + idx * 0.07);
          osc.frequency.exponentialRampToValueAtTime(75, now + idx * 0.07 + 0.06);
          gain.gain.setValueAtTime(0.08, now + idx * 0.07);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.07 + 0.09);
          osc.connect(gain).connect(a.destination);
          osc.start(now + idx * 0.07);
          osc.stop(now + idx * 0.07 + 0.1);
        });
        [1174.66, 1567.98, 2093.0].forEach((f, idx) => {
          const osc = a.createOscillator();
          const gain = a.createGain();
          osc.type = 'sine';
          osc.frequency.value = f;
          gain.gain.setValueAtTime(0.0001, now + 0.04 + idx * 0.08);
          gain.gain.exponentialRampToValueAtTime(0.065 / (idx + 1), now + 0.06 + idx * 0.08);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.95 + idx * 0.08);
          osc.connect(gain).connect(a.destination);
          osc.start(now + 0.04 + idx * 0.08);
          osc.stop(now + 1.05 + idx * 0.08);
        });
      } else if (id === 'floral') {
        // Gentle floral wind chimes & ascending pentatonic bloom
        [659.25, 783.99, 987.77, 1174.66, 1567.98].forEach((f, idx) => {
          const osc = a.createOscillator();
          const gain = a.createGain();
          osc.type = 'sine';
          osc.frequency.value = f;
          const t0 = now + idx * 0.055;
          gain.gain.setValueAtTime(0.0001, t0);
          gain.gain.exponentialRampToValueAtTime(0.048, t0 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.72);
          osc.connect(gain).connect(a.destination);
          osc.start(t0);
          osc.stop(t0 + 0.76);
        });
      } else if (id === 'camel') {
        // Rhythmic camel caravan brass bells + gentle desert trotting steps
        [
          { t: 0, f: 162, bell: 2217.46 },
          { t: 0.16, f: 144, bell: 2637.02 },
          { t: 0.34, f: 158, bell: 2959.96 },
        ].forEach(({ t: off, f, bell }) => {
          const thud = a.createOscillator();
          const tg = a.createGain();
          thud.type = 'triangle';
          thud.frequency.setValueAtTime(f, now + off);
          thud.frequency.exponentialRampToValueAtTime(64, now + off + 0.07);
          tg.gain.setValueAtTime(0.09, now + off);
          tg.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.085);
          thud.connect(tg).connect(a.destination);
          thud.start(now + off);
          thud.stop(now + off + 0.095);

          const bOsc = a.createOscillator();
          const bg = a.createGain();
          bOsc.type = 'sine';
          bOsc.frequency.value = bell;
          bg.gain.setValueAtTime(0.0001, now + off + 0.01);
          bg.gain.exponentialRampToValueAtTime(0.04, now + off + 0.025);
          bg.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.32);
          bOsc.connect(bg).connect(a.destination);
          bOsc.start(now + off + 0.01);
          bOsc.stop(now + off + 0.35);
        });
      } else if (id === 'mandala') {
        [2489, 3136, 3729, 4435, 2960].forEach((f, idx) => {
          const osc = a.createOscillator();
          const gain = a.createGain();
          osc.type = 'sine';
          osc.frequency.value = f;
          const t0 = now + idx * 0.045;
          gain.gain.setValueAtTime(0.0001, t0);
          gain.gain.exponentialRampToValueAtTime(0.055, t0 + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.28);
          osc.connect(gain).connect(a.destination);
          osc.start(t0);
          osc.stop(t0 + 0.3);
        });
        const drone = a.createOscillator();
        const dg = a.createGain();
        drone.type = 'triangle';
        drone.frequency.value = 523.25;
        dg.gain.setValueAtTime(0.0001, now);
        dg.gain.exponentialRampToValueAtTime(0.04, now + 0.04);
        dg.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
        drone.connect(dg).connect(a.destination);
        drone.start(now);
        drone.stop(now + 0.7);
      } else if (id === 'dhol') {
        const beats = [
          { t: 0, startF: 138, endF: 52, amp: 0.22, dur: 0.22 },
          { t: 0.14, startF: 280, endF: 120, amp: 0.12, dur: 0.12 },
          { t: 0.26, startF: 146, endF: 56, amp: 0.24, dur: 0.28 },
        ];
        beats.forEach(({ t: off, startF, endF, amp, dur }) => {
          const osc = a.createOscillator();
          const gain = a.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(startF, now + off);
          osc.frequency.exponentialRampToValueAtTime(endF, now + off + dur * 0.75);
          gain.gain.setValueAtTime(amp, now + off);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + off + dur);
          osc.connect(gain).connect(a.destination);
          osc.start(now + off);
          osc.stop(now + off + dur + 0.04);
        });
      } else if (id === 'palace') {
        [392, 493.88, 587.33, 783.99].forEach((f, idx) => {
          const osc = a.createOscillator();
          const filt = a.createBiquadFilter();
          const gain = a.createGain();
          osc.type = idx % 2 === 0 ? 'triangle' : 'sawtooth';
          osc.frequency.value = f;
          filt.type = 'lowpass';
          filt.frequency.value = 1400;
          const t0 = now + idx * 0.065;
          gain.gain.setValueAtTime(0.0001, t0);
          gain.gain.exponentialRampToValueAtTime(0.055, t0 + 0.03);
          gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.9);
          osc.connect(filt).connect(gain).connect(a.destination);
          osc.start(t0);
          osc.stop(t0 + 0.95);
        });
      } else if (id === 'hands') {
        // Serene sacred union tanpura fourth + warm glass bell resonance
        [293.66, 440.0, 587.33, 880.0].forEach((f, idx) => {
          const osc = a.createOscillator();
          const gain = a.createGain();
          osc.type = idx < 2 ? 'triangle' : 'sine';
          osc.frequency.value = f;
          const t0 = now + idx * 0.06;
          gain.gain.setValueAtTime(0.0001, t0);
          gain.gain.exponentialRampToValueAtTime(0.058 / (idx * 0.4 + 1), t0 + 0.04);
          gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.15);
          osc.connect(gain).connect(a.destination);
          osc.start(t0);
          osc.stop(t0 + 1.2);
        });
      } else {
        [0, 0.16].forEach((off, idx) => {
          const osc = a.createOscillator();
          const gain = a.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(idx === 0 ? 190 : 165, now + off);
          osc.frequency.exponentialRampToValueAtTime(68, now + off + 0.07);
          gain.gain.setValueAtTime(0.12, now + off);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + off + 0.085);
          osc.connect(gain).connect(a.destination);
          osc.start(now + off);
          osc.stop(now + off + 0.1);
        });
        [659.25, 587.33, 493.88].forEach((f, idx) => {
          const osc = a.createOscillator();
          const gain = a.createGain();
          osc.type = 'sine';
          osc.frequency.value = f;
          const t0 = now + 0.24 + idx * 0.09;
          gain.gain.setValueAtTime(0.0001, t0);
          gain.gain.exponentialRampToValueAtTime(0.055, t0 + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.55);
          osc.connect(gain).connect(a.destination);
          osc.start(t0);
          osc.stop(t0 + 0.6);
        });
      }
    } catch {
      // Ignore audio blocks prior to user gesture
    }
  };

  // Floating gold motes particle loop (batched 2-call 30fps GPU-friendly renderer)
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
    window.addEventListener('resize', resize, { passive: true });

    const motes: Array<{ x: number; y: number; r: number; v: number; w: number }> = [];
    const spawn = () => ({
      x: Math.random() * cv.width,
      y: cv.height + 10,
      r: 1.0 + Math.random() * 1.8,
      v: 0.45 + Math.random() * 0.65,
      w: Math.random() * 6,
    });

    let lastDraw = 0;
    const loop = (now: number) => {
      if (!document.hidden && now - lastDraw >= 32) {
        lastDraw = now;
        const w = cv.width;
        const h = cv.height;
        cx.clearRect(0, 0, w, h);

        for (let i = motes.length - 1; i >= 0; i--) {
          const m = motes[i];
          m.y -= m.v;
          m.w += 0.02;
          m.x += Math.sin(m.w) * 0.4;
          if (m.y <= -10) {
            motes[i] = motes[motes.length - 1];
            motes.pop();
          }
        }
        if (motes.length < 22 && Math.random() < 0.28) motes.push(spawn());

        if (motes.length > 0) {
          cx.fillStyle = '#f3d27a';
          cx.globalAlpha = 0.14;
          cx.beginPath();
          for (let i = 0; i < motes.length; i++) {
            const m = motes[i];
            cx.moveTo(m.x + m.r * 2.1, m.y);
            cx.arc(m.x, m.y, m.r * 2.1, 0, 6.283);
          }
          cx.fill();

          cx.globalAlpha = 0.48;
          cx.beginPath();
          for (let i = 0; i < motes.length; i++) {
            const m = motes[i];
            cx.moveTo(m.x + m.r, m.y);
            cx.arc(m.x, m.y, m.r, 0, 6.283);
          }
          cx.fill();
        }
      }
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
      if (storyTapTimerRef.current !== null) window.clearTimeout(storyTapTimerRef.current);
      if (featherBurstTimerRef.current !== null) window.clearTimeout(featherBurstTimerRef.current);
      if (blFlipTimerRef.current !== null) window.clearTimeout(blFlipTimerRef.current);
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
    if (!showThankPopup && activeBlessingIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowThankPopup(false);
        setActiveBlessingIdx(null);
        setBlPopupFlipped(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showThankPopup, activeBlessingIdx]);

  // On-demand 60fps RAF loop for visible-section tilt, scroll-driven Gate & Page 8 Horizontal Panorama (zero #film CSS var cascades, sleeps when idle)
  useEffect(() => {
    const tiltRoot = filmRef.current;
    const tiltTargets = tiltRoot
      ? {
          hzPg: tiltRoot.querySelector<HTMLElement>('.pg.hero'),
          hz: tiltRoot.querySelector<HTMLElement>('.pg.hero .hz'),
          famPg: tiltRoot.querySelector<HTMLElement>('.pg.fam'),
          famBgl: tiltRoot.querySelector<HTMLElement>('.pg.fam .bgl'),
          fm: tiltRoot.querySelector<HTMLElement>('.pg.fam .fm'),
          waPg: tiltRoot.querySelector<HTMLElement>('.pg.wa'),
          waBgl: tiltRoot.querySelector<HTMLElement>('.pg.wa .bgl'),
          az: tiltRoot.querySelector<HTMLElement>('.pg.wa .az'),
          galPg: tiltRoot.querySelector<HTMLElement>('.pg.gal'),
          bookWrap: tiltRoot.querySelector<HTMLElement>('.pg.gal .book-wrap'),
          venPg: tiltRoot.querySelector<HTMLElement>('.pg.ven'),
          vi: tiltRoot.querySelector<HTMLElement>('.pg.ven .vi'),
          rsPg: tiltRoot.querySelector<HTMLElement>('.pg.rs'),
          rsBgl: tiltRoot.querySelector<HTMLElement>('.pg.rs .bgl'),
          rf: tiltRoot.querySelector<HTMLElement>('.pg.rs .rf'),
          endPg: tiltRoot.querySelector<HTMLElement>('.pg.end'),
          ez: tiltRoot.querySelector<HTMLElement>('.pg.end .ez'),
        }
      : null;

    let raf = 0;
    let prevGate = -1;
    let prevCul = -1;

    const animateFrames = () => {
      raf = 0;
      let needsNextFrame = false;

      // 0. Pointer & Scroll-reactive GPU transforms ONLY on currently visible sections
      if (!reduceMotion && tiltTargets) {
        const tgtX = pointerTargetRef.current.active ? pointerTargetRef.current.x : 0;
        const tgtY = pointerTargetRef.current.active ? pointerTargetRef.current.y : 0;

        pointerCurrentRef.current.x += (tgtX - pointerCurrentRef.current.x) * 0.12;
        pointerCurrentRef.current.y += (tgtY - pointerCurrentRef.current.y) * 0.12;

        scrollVelTargetRef.current *= 0.84;
        scrollVelCurrentRef.current += (scrollVelTargetRef.current - scrollVelCurrentRef.current) * 0.2;

        const dx = tgtX - pointerCurrentRef.current.x;
        const dy = tgtY - pointerCurrentRef.current.y;
        const velMag = Math.abs(scrollVelCurrentRef.current) + Math.abs(scrollVelTargetRef.current);

        if (Math.abs(dx) > 0.002 || Math.abs(dy) > 0.002 || velMag > 0.004) {
          needsNextFrame = true;
        } else {
          pointerCurrentRef.current.x = tgtX;
          pointerCurrentRef.current.y = tgtY;
          scrollVelTargetRef.current = 0;
          scrollVelCurrentRef.current = 0;
        }

        const mx = Math.abs(pointerCurrentRef.current.x) < 0.002 ? 0 : pointerCurrentRef.current.x;
        const my = Math.abs(pointerCurrentRef.current.y) < 0.002 ? 0 : pointerCurrentRef.current.y;
        const sv = Math.abs(scrollVelCurrentRef.current) < 0.002 ? 0 : scrollVelCurrentRef.current;
        const hasTilt = mx !== 0 || my !== 0;

        if (tiltTargets.hz) {
          tiltTargets.hz.style.transform =
            tiltTargets.hzPg?.classList.contains('on') && hasTilt
              ? `translate3d(${(mx * 9).toFixed(1)}px, calc(-50% + ${(my * 7).toFixed(1)}px), 0)`
              : '';
        }
        if (tiltTargets.famPg?.classList.contains('on')) {
          if (tiltTargets.famBgl) {
            tiltTargets.famBgl.style.transform = hasTilt
              ? `scale(1.06) translate3d(${(mx * -12).toFixed(1)}px, ${(my * -10).toFixed(1)}px, 0)`
              : '';
          }
          if (tiltTargets.fm) {
            tiltTargets.fm.style.transform =
              hasTilt || sv !== 0
                ? `perspective(1400px) rotateY(${(mx * 2.6).toFixed(2)}deg) rotateX(${(my * -2).toFixed(2)}deg) translate3d(0, ${(sv * -8).toFixed(1)}px, 0)`
                : '';
          }
        }
        if (tiltTargets.waPg?.classList.contains('on')) {
          if (tiltTargets.waBgl) {
            tiltTargets.waBgl.style.transform = hasTilt
              ? `scale(1.02) translate3d(${(mx * -8).toFixed(1)}px, ${(my * -7).toFixed(1)}px, 0)`
              : '';
          }
          if (tiltTargets.az) {
            tiltTargets.az.style.transform = hasTilt
              ? `perspective(1200px) rotateY(${(mx * 3.2).toFixed(2)}deg) rotateX(${(my * -2.6).toFixed(2)}deg)`
              : '';
          }
        }
        if (tiltTargets.bookWrap) {
          const bookTarget = tiltTargets.bookWrap.querySelector<HTMLElement>('.book-spread, .book-single');
          if (bookTarget) {
            bookTarget.style.transform =
              tiltTargets.galPg?.classList.contains('on') && hasTilt
                ? `perspective(2200px) rotateY(${(mx * 4.5).toFixed(2)}deg) rotateX(${(my * -3.5).toFixed(2)}deg)`
                : '';
          }
        }
        if (tiltTargets.vi) {
          tiltTargets.vi.style.transform =
            tiltTargets.venPg?.classList.contains('on') && hasTilt
              ? `perspective(1800px) rotateY(${(mx * 3.5).toFixed(2)}deg) rotateX(${(my * -2.5).toFixed(2)}deg)`
              : '';
        }
        if (tiltTargets.rsBgl) {
          tiltTargets.rsBgl.style.transform =
            tiltTargets.rsPg?.classList.contains('on') && hasTilt
              ? `translate3d(${(mx * 10).toFixed(1)}px, ${(my * -8).toFixed(1)}px, 0)`
              : '';
        }
        if (tiltTargets.rf) {
          tiltTargets.rf.style.transform =
            tiltTargets.rsPg?.classList.contains('on') && hasTilt
              ? `perspective(1400px) rotateY(${(mx * 2.2).toFixed(2)}deg) rotateX(${(my * -1.8).toFixed(2)}deg)`
              : '';
        }
        if (tiltTargets.ez) {
          tiltTargets.ez.style.transform =
            tiltTargets.endPg?.classList.contains('on') && hasTilt
              ? `perspective(1400px) rotateY(${(mx * 2.4).toFixed(2)}deg) rotateX(${(my * -2).toFixed(2)}deg)`
              : '';
        }
      }

      // 1. Scroll-driven Gate Open/Close animation
      const gateTgt = gateTargetRef.current;
      const gateCur = reduceMotion
        ? gateTgt
        : gateCurrentRef.current + (gateTgt - gateCurrentRef.current) * 0.14;
      const p = Math.abs(gateTgt - gateCur) < 0.0008 ? gateTgt : gateCur;
      gateCurrentRef.current = p;
      if (p !== gateTgt) needsNextFrame = true;

      if (Math.abs(p - prevGate) > 0.0005) {
        prevGate = p;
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
      }

      // 2. Page 8 smooth horizontal pan animation loop
      const track = culTrackRef.current;
      const sticky = culStickyRef.current;
      if (track && sticky) {
        const tgt = culPanTargetRef.current;
        const cur = reduceMotion ? tgt : culPanCurrentRef.current + (tgt - culPanCurrentRef.current) * 0.14;
        const nextCul = Math.abs(tgt - cur) < 0.001 ? tgt : cur;
        culPanCurrentRef.current = nextCul;
        if (nextCul !== tgt) needsNextFrame = true;
        if (Math.abs(nextCul - prevCul) > 0.0004) {
          prevCul = nextCul;
          const maxShift = Math.max(0, track.scrollWidth - sticky.clientWidth);
          track.style.transform = `translate3d(${(-nextCul * maxShift).toFixed(2)}px, 0, 0)`;
          if (culMeterRef.current) {
            culMeterRef.current.style.transform = `scaleX(${nextCul.toFixed(3)})`;
          }
        }
      }

      if (needsNextFrame) {
        raf = window.requestAnimationFrame(animateFrames);
      }
    };

    const wakeFrames = () => {
      if (!raf) {
        raf = window.requestAnimationFrame(animateFrames);
      }
    };
    wakeFramesRef.current = wakeFrames;

    const onGlobalPointerMove = (e: globalThis.PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      pointerTargetRef.current = {
        x: Math.max(-1, Math.min(1, (e.clientX / w - 0.5) * 2)),
        y: Math.max(-1, Math.min(1, (e.clientY / h - 0.5) * 2)),
        active: true,
      };
      wakeFrames();
    };

    const onGlobalPointerLeave = () => {
      pointerTargetRef.current.active = false;
      wakeFrames();
    };

    window.addEventListener('pointermove', onGlobalPointerMove, { passive: true });
    document.addEventListener('mouseleave', onGlobalPointerLeave);
    wakeFrames();

    return () => {
      wakeFramesRef.current = null;
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onGlobalPointerMove);
      document.removeEventListener('mouseleave', onGlobalPointerLeave);
    };
  }, [reduceMotion]);

  // Vertical Scroll Observer, Page-to-Page Transitions, Gate Progress, Event Focus & Cached Parallax
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('on');
          } else if (entry.boundingClientRect.top > window.innerHeight * 0.96) {
            entry.target.classList.remove('on');
          }
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -6% 0px' }
    );

    const pageIo = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          entry.target.classList.toggle('on', entry.isIntersecting);
        }
      },
      { threshold: 0.14, rootMargin: '0px 0px -6% 0px' }
    );

    const tallPageIo = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          entry.target.classList.toggle('on', entry.isIntersecting);
        }
      },
      { threshold: 0.03, rootMargin: '0px 0px -4% 0px' }
    );

    document.querySelectorAll('.rv, .ec-book, .fr, .cu').forEach((el) => io.observe(el));
    document.querySelectorAll('.pg').forEach((el) => {
      if (el.classList.contains('evp') || el.classList.contains('cul') || el.classList.contains('bl')) {
        tallPageIo.observe(el);
      } else {
        pageIo.observe(el);
      }
    });

    // Cache DOM collections once per mount instead of querying per scroll frame
    const parNodes = Array.from(document.querySelectorAll<HTMLElement>('[data-par]')).map((el) => ({
      el,
      speed: Number(el.dataset.par || 0),
    }));

    const unlockAudio = () => {
      try {
        const a = getAudioCtx();
        if (a.state === 'suspended') {
          void a.resume();
        }
      } catch {
        // ignore
      }
    };
    window.addEventListener('pointerdown', unlockAudio, { once: true, passive: true });
    window.addEventListener('keydown', unlockAudio, { once: true, passive: true });

    let rafId = 0;
    const updateScroll = () => {
      const vh = window.innerHeight || 1;
      const y = window.scrollY;
      const docMax = Math.max(1, document.documentElement.scrollHeight - vh);

      if (scrollBarRef.current) {
        const prog = Math.max(0, Math.min(1, y / docMax));
        scrollBarRef.current.style.transform = `scaleX(${prog.toFixed(4)})`;
      }

      const rawVel = (y - lastVelScrollYRef.current) / 36;
      lastVelScrollYRef.current = y;
      scrollVelTargetRef.current = Math.max(-1, Math.min(1, rawVel));

      const gateSpan = Math.max(280, vh * 0.72);
      gateTargetRef.current = Math.max(0, Math.min(1, y / gateSpan));

      const scrollDelta = Math.abs(y - culLastScrollYRef.current);
      if (scrollDelta > 6) {
        culButtonLockRef.current = false;
      }
      culLastScrollYRef.current = y;

      // Pass 1: Read all DOM layout geometry once to prevent layout thrashing
      let nextCulPan: number | null = null;
      if (culRunwayRef.current && !culCursorActiveRef.current && !culButtonLockRef.current) {
        const rect = culRunwayRef.current.getBoundingClientRect();
        const scrollable = Math.max(1, culRunwayRef.current.offsetHeight - vh);
        const rawProgress = Math.max(0, Math.min(1, -rect.top / scrollable));
        const entryBuffer = 0.24;
        const panProgress = rawProgress <= entryBuffer ? 0 : (rawProgress - entryBuffer) / (1 - entryBuffer);
        nextCulPan = Math.max(0, Math.min(1, panProgress));
      }

      const parWrites: Array<{ el: HTMLElement; ty: string }> = [];
      if (!reduceMotion) {
        for (let i = 0; i < parNodes.length; i++) {
          const item = parNodes[i];
          const rect = item.el.getBoundingClientRect();
          const dist = rect.top + rect.height / 2 - vh / 2;
          if (Math.abs(dist) < vh * 1.15) {
            parWrites.push({ el: item.el, ty: (dist * item.speed * 0.65).toFixed(1) });
          }
        }
      }

      // Pass 2: Batch all DOM style writes
      if (nextCulPan !== null) {
        culPanTargetRef.current = nextCulPan;
      }
      for (let i = 0; i < parWrites.length; i++) {
        parWrites[i].el.style.transform = `translate3d(0, ${parWrites[i].ty}px, 0)`;
      }

      wakeFramesRef.current?.();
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
      tallPageIo.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [lang, customWishes.length, savedRsvp, reduceMotion]);

  // Page 5 Card Swipe + Left/Right Tap Helpers
  const totalStories = WEDDING_CONFIG.story.length;

  const triggerStorySwipe = (dir: 'left' | 'right', directIdx?: number, tappedSide?: 'left' | 'right') => {
    if (flyingDir) return;
    if (tappedSide) {
      setStoryTapSide(tappedSide);
      if (storyTapTimerRef.current !== null) window.clearTimeout(storyTapTimerRef.current);
      storyTapTimerRef.current = window.setTimeout(() => setStoryTapSide(null), 320);
    }
    playTone(dir === 'left' ? 587 : 523, 0.04, 0.32);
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
    cardDragStartRef.current = { x: e.clientX, y: e.clientY, pointerId: e.pointerId, moved: false };
    setIsDraggingCard(true);
  };

  const onCardPointerMove = (e: PointerEvent<HTMLElement>) => {
    if (!cardDragStartRef.current || cardDragStartRef.current.pointerId !== e.pointerId) return;
    const dx = e.clientX - cardDragStartRef.current.x;
    const dy = e.clientY - cardDragStartRef.current.y;
    if (Math.abs(dx) > 8 || Math.abs(dy) > 8) {
      cardDragStartRef.current.moved = true;
    }
    if (cardDragStartRef.current.moved) {
      setDragX(dx);
    }
  };

  const onCardPointerEnd = (e: PointerEvent<HTMLElement>) => {
    if (!cardDragStartRef.current || cardDragStartRef.current.pointerId !== e.pointerId) return;
    const dx = e.clientX - cardDragStartRef.current.x;
    const wasMoved = cardDragStartRef.current.moved;
    cardDragStartRef.current = null;
    setIsDraggingCard(false);
    if (Math.abs(dx) > 64) {
      triggerStorySwipe(dx < 0 ? 'left' : 'right');
    } else if (!wasMoved && Math.abs(dx) <= 10) {
      const rect = deckStageRef.current?.getBoundingClientRect() || e.currentTarget.getBoundingClientRect();
      const clickRatio = (e.clientX - rect.left) / Math.max(1, rect.width);
      if (clickRatio < 0.5) {
        triggerStorySwipe('right', undefined, 'left');
      } else {
        triggerStorySwipe('left', undefined, 'right');
      }
    } else {
      setDragX(0);
    }
  };

  const onDeckKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      triggerStorySwipe('right', undefined, 'left');
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      triggerStorySwipe('left', undefined, 'right');
    }
  };

  const onDeckPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || e.pointerType === 'touch' || isDraggingCard || flyingDir || !frontCardRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    const rx = (-ny * 5.2).toFixed(2);
    const ry = (nx * 6.2).toFixed(2);
    frontCardRef.current.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) translateZ(8px)`;
  };

  const onDeckPointerLeave = () => {
    if (frontCardRef.current && !isDraggingCard && !flyingDir) {
      frontCardRef.current.style.transform = '';
    }
  };

  // Venue tap animations & zero-rerender feather cursor-breeze wind sound
  const triggerVenuePart = (part: VenuePart, freq: number) => {
    setActiveVenuePart(part);
    setVenueAnimActive((prev) => ({ ...prev, [part]: false }));
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        setVenueAnimActive((prev) => ({ ...prev, [part]: true }));
      });
    });
    playTone(freq, 0.08, 0.72);
  };

  const setFeatherTransform = (x: number, y: number, rot: number, active: boolean) => {
    if (featherImgRef.current && !reduceMotion) {
      featherImgRef.current.style.transform = active
        ? `translate3d(${x}px, ${y}px, 0) rotate(${rot}deg)`
        : '';
    }
    if (venFooterRef.current && featherActiveRef.current !== active) {
      featherActiveRef.current = active;
      venFooterRef.current.classList.toggle('breeze-on', active);
    }
  };

  const triggerFeatherBreezeBurst = () => {
    playFeatherWind(0.95);
    setFeatherTransform(8, -5, 14, true);
    if (featherBurstTimerRef.current !== null) window.clearTimeout(featherBurstTimerRef.current);
    featherBurstTimerRef.current = window.setTimeout(() => {
      setFeatherTransform(0, 0, 0, false);
      featherBurstTimerRef.current = null;
    }, 850);
  };

  const handleVenuePointerMove = (e: PointerEvent<HTMLElement>) => {
    const featherEl = venFeatherRef.current;
    if (!featherEl) return;
    const rect = featherEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const dist = Math.hypot(dx, dy);
    const radius = 290;

    if (dist < radius) {
      const strength = Math.max(0, 1 - dist / radius);
      const normX = -dx / Math.max(42, dist);
      const normY = -dy / Math.max(42, dist);
      setFeatherTransform(
        Number((normX * strength * 16).toFixed(1)),
        Number((normY * strength * 7).toFixed(1)),
        Number((normX * strength * 18).toFixed(1)),
        true
      );

      const movingToward = dist < prevFeatherDistRef.current - 2;
      const now = performance.now();
      if ((movingToward || dist < 115) && now - lastWindTimeRef.current > 680) {
        lastWindTimeRef.current = now;
        playFeatherWind(Math.max(0.45, strength));
      }
    } else if (featherActiveRef.current) {
      setFeatherTransform(0, 0, 0, false);
    }
    prevFeatherDistRef.current = dist;
  };

  const handleVenuePointerLeave = () => {
    prevFeatherDistRef.current = 9999;
    setFeatherTransform(0, 0, 0, false);
  };

  // Page 8 Cursor Left-to-Right & Kalash Button Pan Handlers
  const onCulPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    if ((e.target as HTMLElement).closest('.cul-controls')) return;
    const sticky = culStickyRef.current;
    if (!sticky) return;
    const rect = sticky.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
    culButtonLockRef.current = false;
    culCursorActiveRef.current = true;
    culPanTargetRef.current = ratio;
    wakeFramesRef.current?.();
  };

  const onCulPointerLeave = () => {
    culCursorActiveRef.current = false;
  };

  const stepCulPan = (dir: -1 | 1) => {
    culButtonLockRef.current = true;
    culCursorActiveRef.current = false;
    culPanTargetRef.current = Math.max(0, Math.min(1, culPanTargetRef.current + dir * 0.24));
    wakeFramesRef.current?.();
    playTone(dir > 0 ? 660 : 520, 0.06, 0.45);
  };

  // Engagement Gallery 3D Book Flip Handlers
  const totalBookPhotos = WEDDING_CONFIG.gallery.length;

  const flipBookTo = (target: number) => {
    const clamped = Math.max(0, Math.min(totalBookPhotos - 1, target));
    if (clamped !== bookPage) {
      playTone(clamped > bookPage ? 620 : 510, 0.038, 0.34);
    }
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
    setActiveBlessingIdx(null);
    setBlPopupFlipped(false);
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
      window.setTimeout(() => setWishStage('boxing'), 520),
      window.setTimeout(() => setWishStage('flying'), 1080),
      window.setTimeout(() => {
        commitWish(entry);
        setJustArrived(true);
        setPendingWish(null);
        setWishStage('idle');
        blSliderRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
      }, 1620),
      window.setTimeout(() => setJustArrived(false), 2600)
    );
  };

  const allWishes = [...[...customWishes].reverse(), ...WEDDING_CONFIG.wishes];

  const openBlessingPopup = (idx: number) => {
    if (blFlipTimerRef.current !== null) window.clearTimeout(blFlipTimerRef.current);
    setActiveBlessingIdx(idx);
    setBlPopupFlipped(false);
    playTone(587 + (idx % 5) * 44, 0.055, 0.45);
    blFlipTimerRef.current = window.setTimeout(() => {
      setBlPopupFlipped(true);
      blFlipTimerRef.current = null;
    }, reduceMotion ? 0 : 120);
  };

  const closeBlessingPopup = () => {
    if (blFlipTimerRef.current !== null) {
      window.clearTimeout(blFlipTimerRef.current);
      blFlipTimerRef.current = null;
    }
    setActiveBlessingIdx(null);
    setBlPopupFlipped(false);
  };

  const slideBlessingsBy = (dir: -1 | 1) => {
    const track = blSliderRef.current;
    if (!track) return;
    const step = Math.max(260, Math.round(track.clientWidth * 0.76));
    track.scrollBy({ left: dir * step, behavior: reduceMotion ? 'auto' : 'smooth' });
    playTone(dir > 0 ? 640 : 520, 0.04, 0.32);
  };

  const onBlSliderPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    const track = blSliderRef.current;
    if (!track) return;
    blDragRef.current = { x: e.clientX, startScroll: track.scrollLeft, moved: false };
  };

  const onBlSliderPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const drag = blDragRef.current;
    const track = blSliderRef.current;
    if (!drag || !track) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) > 6) drag.moved = true;
    if (drag.moved) {
      track.scrollLeft = drag.startScroll - dx;
    }
  };

  const onBlSliderPointerEnd = () => {
    window.setTimeout(() => {
      blDragRef.current = null;
    }, 0);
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
      <div ref={scrollBarRef} className="scroll-progress-bar" aria-hidden="true" />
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
      <main id="film" ref={filmRef}>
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
                      {WED_DAY} {wedMonthLabel} {WED_YEAR} · {cityLabel}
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
                    <div className="gar" data-par=".04" />
                    <div className="hz">
                      <div className="a dv" style={{ ...cssVarDelay(0), fontSize: 'clamp(15px, min(4vw, 2.5svh), 22px)' }}>
                        <AnimatedWords text="॥ जय जिनेन्द्र ॥" variant="gold-sweep" baseDelay={0.05} />
                      </div>
                      <div className="a dedication" style={cssVarDelay(1)}>
                        <AnimatedWords text={t('forFamily')} variant="curtain-up" baseDelay={0.14} />
                      </div>
                      <div className="a k" style={cssVarDelay(2)}>
                        <AnimatedWords text={t('mil')} variant="letter-track" baseDelay={0.22} />
                      </div>
                      <div>
                        <div className="a nm" style={cssVarDelay(3)}>
                          <AnimatedWords text={groomName} variant="gold-sweep" baseDelay={0.28} />
                        </div>
                        <div className="a and" style={cssVarDelay(4)}>
                          &amp;
                        </div>
                        <div className="a nm" style={cssVarDelay(5)}>
                          <AnimatedWords text={brideName} variant="gold-sweep" baseDelay={0.38} />
                        </div>
                      </div>
                      <div className="a ln" style={{ ...cssVarDelay(6), width: '60%' }} />
                      <div className="a dt" style={cssVarDelay(7)}>
                        <AnimatedWords text={`${WED_DAY} · ${wedMonthLabel} · ${WED_YEAR}`} variant="drop-cascade" baseDelay={0.46} />
                        <br />
                        <AnimatedWords text={cityLabel} variant="petal-float" baseDelay={0.56} />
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
                    <AnimatedWords text={t('k0')} variant="letter-track" baseDelay={0.08} />
                  </div>
                  <p className="nv rv" style={cssVarDelay(2)}>
                    <AnimatedWords text="णमो अरिहंताणं" variant="curtain-up" baseDelay={0.1} />
                    <br />
                    <AnimatedWords text="णमो सिद्धाणं" variant="curtain-up" baseDelay={0.18} />
                    <br />
                    <AnimatedWords text="णमो आयरियाणं" variant="curtain-up" baseDelay={0.26} />
                    <br />
                    <AnimatedWords text="णमो उवज्झायाणं" variant="curtain-up" baseDelay={0.34} />
                    <br />
                    <AnimatedWords text="णमो लोए सव्वसाहूणं" variant="curtain-up" baseDelay={0.42} />
                  </p>
                  <div className="fa">
                    {WEDDING_CONFIG.fam.map((item, idx) => (
                      <div
                        key={item[0]}
                        role="button"
                        tabIndex={0}
                        className={`rv fam-card${activeFamIdx === idx ? ' fam-active' : ''}`}
                        style={cssVarDelay(idx + 3)}
                        onClick={() => {
                          setActiveFamIdx((prev) => (prev === idx ? null : idx));
                          playTone(idx === 0 ? 523 : 659, 0.06, 0.6);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setActiveFamIdx((prev) => (prev === idx ? null : idx));
                            playTone(idx === 0 ? 523 : 659, 0.06, 0.6);
                          }
                        }}
                      >
                        <small>
                          <AnimatedWords text={item[famIndex]} variant="letter-track" baseDelay={0.12 + idx * 0.12} />
                        </small>
                        <h3>
                          <AnimatedWords text={item[2 + famIndex]} variant="gold-sweep" baseDelay={0.18 + idx * 0.12} />
                        </h3>
                        <small style={{ color: 'var(--ink)', letterSpacing: '.12em' }}>
                          <AnimatedWords text={item[4 + famIndex]} variant="petal-float" baseDelay={0.26 + idx * 0.12} />
                        </small>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 03 · The Wedding Day (Split Gate Opening + Royal Celestial Clock, Muhurat Timings & Live Countdown) */}
          <section className="pg wa" data-t="The Wedding Day">
            <div className="split-door-overlay wa-doors" aria-hidden="true">
              <span className="split-left" />
              <span className="split-right" />
            </div>
            <div className="pg-stage warm">
              <div className="folio">
                <div className="bgl" />
                <div className="wa-celestial-outer" aria-hidden="true" />
                <div className="wa-aura-ring" aria-hidden="true" />
                <div className="un" />
                <div className="az">
                  <div className="k rv">
                    <AnimatedWords text={t('ak')} variant="letter-track" baseDelay={0.08} />
                  </div>

                  <div className="wa-hero-row rv" style={cssVarDelay(1)}>
                    <div className="wa-date-reveal-inner">
                      <div className="big">{WED_DAY}</div>
                      <div className="az-time">
                        <AnimatedWords
                          key={`wa-dt-${lang}`}
                          text={`${wedMonthLabel} ${WED_YEAR}`}
                          variant="gold-sweep"
                          baseDelay={0.14}
                        />
                      </div>
                    </div>
                    <RoyalWeddingClock lang={lang} />
                  </div>

                  <div className="wa-timings-ledger rv" style={cssVarDelay(2)} aria-label={lang === 'hi' ? 'विवाह मुहूर्त समय' : 'Wedding Day Muhurat Timings'}>
                    {WEDDING_CONFIG.events
                      .filter((ev) => ev.o === 0)
                      .map((ev) => {
                        const isMuhurat = ev.t === WEDDING_CONFIG.time;
                        return (
                          <div
                            key={ev.en}
                            className={`wa-timing-slot${isMuhurat ? ' is-muhurat' : ''}`}
                          >
                            <span className="wa-timing-hour">
                              <Clock size={10} strokeWidth={1.85} aria-hidden="true" />
                              <span>{formatTime12(ev.t)}</span>
                            </span>
                            <strong className="wa-timing-name">
                              {lang === 'hi' ? ev.hi : ev.en}
                            </strong>
                          </div>
                        );
                      })}
                  </div>

                  <WeddingCountdown
                    ariaLabel={t('ck')}
                    daysLabel={t('days')}
                    hoursLabel={t('hr')}
                    minutesLabel={t('mn')}
                    secondsLabel={t('sc')}
                  />
                  <p className="pp az-venue rv" style={cssVarDelay(3)}>
                    <AnimatedWords text={venueLabel} variant="petal-float" baseDelay={0.28} />
                  </p>
                  <a
                    className="btn solid rv"
                    style={cssVarDelay(4)}
                    href={mainCalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <CalendarPlus size={14} strokeWidth={1.85} aria-hidden="true" />
                    <span>{t('cal')}</span>
                  </a>
                </div>
              </div>
            </div>
          </section>

          {/* 05 · Our Story (Left/Right Tap & Swipe Card Deck) */}
          <section className="pg sty" data-t="Our Story" id="story">
            <div className="tex" data-par=".15" />
            <div className="si">
              <div className="k rv">
                <AnimatedWords text={t('sk')} variant="letter-track" baseDelay={0.06} />
              </div>
              <h2 className="hh rv" style={cssVarDelay(1)}>
                <AnimatedWords text={t('sh')} variant="drop-cascade" baseDelay={0.14} />
              </h2>
              <p className="pp rv" style={cssVarDelay(2)}>
                <AnimatedWords text={t('sp')} variant="petal-float" baseDelay={0.22} />
              </p>
            </div>

            <div className="deck-wrap rv" style={cssVarDelay(2)}>
              <div
                ref={deckStageRef}
                className={`deck-stage${storyTapSide ? ` tap-${storyTapSide}` : ''}`}
                tabIndex={0}
                role="region"
                aria-label="Story chapters — tap left or right side to turn"
                onKeyDown={onDeckKeyDown}
                onPointerMove={onDeckPointerMove}
                onPointerLeave={onDeckPointerLeave}
              >
                {WEDDING_CONFIG.story.map((s, i) => {
                  const rel = (i - storyIdx + totalStories) % totalStories;
                  let stateClass = 'back-hidden';
                  if (rel === 0) stateClass = 'front';
                  else if (rel === 1) stateClass = 'next-1';
                  else if (rel === 2) stateClass = 'next-2';

                  const flyClass =
                    rel === 0 && flyingDir ? (flyingDir === 'left' ? 'fly-left' : 'fly-right') : '';
                  const cardMotionStyle: CSSProperties | undefined =
                    rel === 0 && isDraggingCard
                      ? {
                          transform: `translate3d(${dragX}px, ${Math.abs(dragX) * -0.05}px, 0) rotate(${(dragX * 0.045).toFixed(2)}deg)`,
                        }
                      : undefined;

                  return (
                    <article
                      key={s[1]}
                      ref={rel === 0 ? frontCardRef : undefined}
                      className={`swipe-card ${stateClass} ${isDraggingCard && rel === 0 ? 'dragging' : ''} ${flyClass}`.trim()}
                      style={cardMotionStyle}
                      onPointerDown={rel === 0 ? onCardPointerDown : undefined}
                      onPointerMove={rel === 0 ? onCardPointerMove : undefined}
                      onPointerUp={rel === 0 ? onCardPointerEnd : undefined}
                      onPointerCancel={rel === 0 ? onCardPointerEnd : undefined}
                    >
                      <div className="swipe-frame-art" aria-hidden="true" />
                      <div className="swipe-card-inner">
                        <div className="story-arch-kicker">
                          <div className="no">
                            {rel === 0 ? (
                              <AnimatedWords
                                key={`st-no-${i}-${storyIdx}-${lang}`}
                                text={`${String(i + 1).padStart(2, '0')} / ${String(totalStories).padStart(2, '0')} · ${lang === 'hi' ? s[4] : s[3]}`}
                                variant="letter-track"
                                immediate
                              />
                            ) : (
                              `${String(i + 1).padStart(2, '0')} / ${String(totalStories).padStart(2, '0')} · ${lang === 'hi' ? s[4] : s[3]}`
                            )}
                          </div>
                          <span className="story-arch-sep" aria-hidden="true">✦</span>
                        </div>
                        <div className={`ph${rel === 0 ? ' story-ph-live' : ''}`}>
                          <i
                            key={rel === 0 ? `st-img-${i}-${storyIdx}` : `st-img-${i}`}
                            className="im"
                            style={
                              s[7]
                                ? { backgroundImage: `url("${s[7]}")`, backgroundSize: 'cover', backgroundPosition: 'center 28%' }
                                : cropStyle(s[0], 0.8)
                            }
                          />
                        </div>
                        <div className="swipe-text-zone">
                          <h3>
                            {rel === 0 ? (
                              <AnimatedWords
                                key={`st-h-${i}-${storyIdx}-${lang}`}
                                text={lang === 'hi' ? s[2] : s[1]}
                                variant={STORY_TITLE_VARIANTS[i % STORY_TITLE_VARIANTS.length]}
                                immediate
                                baseDelay={0.04}
                              />
                            ) : lang === 'hi' ? (
                              s[2]
                            ) : (
                              s[1]
                            )}
                          </h3>
                          <p>
                            {rel === 0 ? (
                              <AnimatedWords
                                key={`st-p-${i}-${storyIdx}-${lang}`}
                                text={lang === 'hi' ? s[6] : s[5]}
                                variant={STORY_BODY_VARIANTS[i % STORY_BODY_VARIANTS.length]}
                                immediate
                                baseDelay={0.12}
                              />
                            ) : lang === 'hi' ? (
                              s[6]
                            ) : (
                              s[5]
                            )}
                          </p>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              <div className="deck-controls">
                <button
                  type="button"
                  className="icon-nav-btn story-nav-btn left"
                  aria-label={t('prevStory')}
                  onClick={() => triggerStorySwipe('right', undefined, 'left')}
                >
                  <img src="/assets/aistudio/image_d23d7096.png" alt="" aria-hidden="true" />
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
                  className="icon-nav-btn story-nav-btn right"
                  aria-label={t('nextStory')}
                  onClick={() => triggerStorySwipe('left', undefined, 'right')}
                >
                  <img src="/assets/aistudio/image_d23d7096.png" alt="" aria-hidden="true" />
                </button>
              </div>
              <div className="k">{t('swipeHint')}</div>
            </div>
          </section>

          {/* 06 · The Celebrations (Tilak to Bidaai · Royal 4-Day Ledger, Arched Jharokha Ceremony Plaques & Rotating Sound Shrines) */}
          <section className="pg evp" data-t="The Celebrations" id="events">
            <div className="evp-bg" />
            <div className="un" />
            <div className="ei">
              <div className="ev-toran-marquee" aria-hidden="true">
                <div className="ev-toran-track">
                  <div className="ev-toran-segment">
                    <img src="/assets/aistudio/image_2d6e9f46.png" alt="" />
                    <img src="/assets/aistudio/image_2d6e9f46.png" alt="" />
                    <img src="/assets/aistudio/image_2d6e9f46.png" alt="" />
                    <img src="/assets/aistudio/image_2d6e9f46.png" alt="" />
                  </div>
                  <div className="ev-toran-segment" aria-hidden="true">
                    <img src="/assets/aistudio/image_2d6e9f46.png" alt="" />
                    <img src="/assets/aistudio/image_2d6e9f46.png" alt="" />
                    <img src="/assets/aistudio/image_2d6e9f46.png" alt="" />
                    <img src="/assets/aistudio/image_2d6e9f46.png" alt="" />
                  </div>
                </div>
              </div>
              <div className="k rv">
                <AnimatedWords text={t('ek')} variant="letter-track" baseDelay={0.06} />
              </div>
              <h2 className="hh rv" style={cssVarDelay(1)}>
                <AnimatedWords text={t('eh')} variant="split-wing" baseDelay={0.12} />
              </h2>
              <p className="pp rv" style={cssVarDelay(2)}>
                <AnimatedWords text={t('ep')} variant="petal-float" baseDelay={0.2} />
              </p>
            </div>

            <div ref={eventsListRef} className="events-book-grid">
              {WEDDING_CONFIG.events.map((ev, evIdx) => {
                const d = new Date(`${ymdOffset(ev.o)}T00:00:00Z`);
                const weekdayShort = d.toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', {
                  weekday: 'short',
                  timeZone: 'UTC',
                });
                const monthShort = d.toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', {
                  month: 'short',
                  timeZone: 'UTC',
                });
                const isPinnedOpen = activeEventIdx === evIdx;
                const isHoveredOpen = hoveredEventIdx === evIdx;
                const isOpen = isPinnedOpen || isHoveredOpen;
                const isDayHighlighted = activeEvDay !== null && activeEvDay === ev.o;
                const pairedMotif = MID_DATE_MOTIFS[evIdx];

                const triggerSound = () => {
                  if (pairedMotif) {
                    playMotifSound(pairedMotif.id);
                  } else {
                    playTone(440 + evIdx * 55, 0.05, 0.55);
                  }
                };


                return (
                  <article
                    key={ev.en}
                    data-ev-idx={evIdx}
                    className={`ec-book${isOpen ? ' is-open' : ''}${isPinnedOpen ? ' is-pinned' : ''}${isDayHighlighted ? ' is-day-match' : ''}`}
                    style={cssVarDelay(evIdx % 2)}
                    onClick={() => {
                      setActiveEventIdx((prev) => (prev === evIdx ? null : evIdx));
                      setActiveEvDay(ev.o);
                      triggerSound();
                    }}
                  >
                    <div className="ec-book-stage">
                      {/* Inside Page: Ground truth 2D layer, always sharp, never blurry or missing */}
                      <div className="ec-book-inside" aria-hidden={!isOpen}>
                        <div className="ec-frame-art" aria-hidden="true" />
                        <div className="ec-inside-body">
                          <div className="ec-head">
                            {pairedMotif && (
                              <img
                                className="ec-mini-motif"
                                src={pairedMotif.img}
                                alt=""
                                aria-hidden="true"
                              />
                            )}
                            <div className="ec-date-seal">
                              <span className="d">{String(d.getUTCDate()).padStart(2, '0')}</span>
                              <small>{monthShort}</small>
                            </div>
                            <div className="ec-meta-col">
                              {pairedMotif && (
                                <div className="ec-day-tag">
                                  <Sun size={10} strokeWidth={1.9} aria-hidden="true" />
                                  <span>{lang === 'hi' ? pairedMotif.dayHi : pairedMotif.dayEn}</span>
                                </div>
                              )}
                              <div className="m">
                                <Clock size={10} strokeWidth={1.9} aria-hidden="true" />
                                <span>{`${monthShort} ${weekdayShort} · ${formatTime12(ev.t)}`}</span>
                              </div>
                            </div>
                          </div>
                          <h3>{lang === 'hi' ? ev.hi : ev.en}</h3>
                          <p className="pp ec-desc">{lang === 'hi' ? ev.xHi : ev.x}</p>
                          {pairedMotif && (
                            <div className="ec-ritual-cue">
                              <Flower2 size={11} strokeWidth={1.8} aria-hidden="true" />
                              <span>{lang === 'hi' ? pairedMotif.cueHi : pairedMotif.cueEn}</span>
                            </div>
                          )}
                          <div className="lk" onClick={(e) => e.stopPropagation()}>
                            <a href={gcalLink(ev.en, ev.o, ev.t, ev.d)} target="_blank" rel="noopener noreferrer">
                              <CalendarPlus size={12} strokeWidth={1.85} aria-hidden="true" />
                              <span>{t('cal')}</span>
                            </a>
                            <a href={WEDDING_CONFIG.map} target="_blank" rel="noopener noreferrer">
                              <MapPin size={12} strokeWidth={1.85} aria-hidden="true" />
                              <span>{t('map')}</span>
                            </a>
                          </div>
                        </div>
                      </div>

                      {/* Front Book Cover: Hinged on left spine, swings open like luxury wedding album */}
                      <div className="ec-book-cover" aria-hidden={isOpen}>
                        <div className="ec-frame-art" aria-hidden="true" />
                        <div className="ec-cover-body">
                          {pairedMotif && (
                            <div
                              className={`ec-cover-motif motif-${pairedMotif.id}${(motifPulse[pairedMotif.id] || 0) > 0 ? ' is-ringing' : ''}`}
                            >
                              <img
                                src={pairedMotif.img}
                                alt={lang === 'hi' ? pairedMotif.labelHi : pairedMotif.labelEn}
                              />
                            </div>
                          )}
                          <h3>{lang === 'hi' ? ev.hi : ev.en}</h3>
                          <span className="ec-cover-cue">
                            <BookOpen size={11} strokeWidth={1.8} aria-hidden="true" />
                            <span>{lang === 'hi' ? 'विवरण देखने के लिए स्पर्श करें' : 'Tap to open details & map'}</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* 08 · Rang Rajasthan (Damask Backdrop, Enlarged Heritage Columns & Floral Vine Dividers) */}
          <section className="pg cul" data-t="Rang Rajasthan" id="cult">
            <div className="bgl" aria-hidden="true" />
            <div className="un" aria-hidden="true" />
            <div className="cul-runway" ref={culRunwayRef}>
              <div
                className="cul-sticky"
                ref={culStickyRef}
                onPointerMove={onCulPointerMove}
                onPointerLeave={onCulPointerLeave}
              >
                <div className="cul-header">
                  <div className="k rv">
                    <AnimatedWords text={t('ck2')} variant="letter-track" baseDelay={0.06} />
                  </div>
                  <h2 className="hh rv" style={cssVarDelay(1)}>
                    <AnimatedWords text={t('ch2')} variant="split-wing" baseDelay={0.14} />
                  </h2>
                  <p className="pp rv" style={cssVarDelay(2)}>
                    <AnimatedWords text={t('cp2')} variant="petal-float" baseDelay={0.22} />
                  </p>
                  <div className="cul-controls">
                    <button
                      type="button"
                      className="icon-nav-btn cul-nav-btn left"
                      aria-label={t('panLeft')}
                      onClick={(e) => {
                        e.stopPropagation();
                        stepCulPan(-1);
                      }}
                    >
                      <img src="/assets/aistudio/image_2511e818.png" alt="" aria-hidden="true" />
                    </button>
                    <div className="cul-pan-bar" aria-hidden="true">
                      <div className="cul-pan-meter">
                        <i ref={culMeterRef} />
                      </div>
                    </div>
                    <button
                      type="button"
                      className="icon-nav-btn cul-nav-btn right"
                      aria-label={t('panRight')}
                      onClick={(e) => {
                        e.stopPropagation();
                        stepCulPan(1);
                      }}
                    >
                      <img src="/assets/aistudio/image_2511e818.png" alt="" aria-hidden="true" />
                    </button>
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
                        ? cropStyle(item.crop, 0.9)
                        : {};

                    return (
                      <Fragment key={item.id}>
                        <article className="cu rv" style={cssVarDelay(i % 3)}>
                          <div className="cu-frame-wrap">
                            <div className="cu-paper-bg" aria-hidden="true" />
                            <div className="cu-gold-frame" aria-hidden="true" />
                            <div className="cu-safe-inner">
                              <div className="ph">
                                <i className="im" style={bgStyle} />
                              </div>
                              <div className="cu-text-body">
                                <div className="no">0{i + 1}</div>
                                <h3>
                                  <AnimatedWords
                                    key={`cu-h-${item.id}-${lang}`}
                                    text={lang === 'hi' ? item.hi : item.en}
                                    variant="curtain-up"
                                    baseDelay={0.08}
                                  />
                                </h3>
                                <p>
                                  <AnimatedWords
                                    key={`cu-p-${item.id}-${lang}`}
                                    text={lang === 'hi' ? item.descHi : item.desc}
                                    variant="petal-float"
                                    baseDelay={0.14}
                                  />
                                </p>
                              </div>
                            </div>
                          </div>
                        </article>
                        {i < WEDDING_CONFIG.cult.length - 1 && (
                          <div className="cu-vine-sep" aria-hidden="true">
                            <img src="/assets/aistudio/image_a8c7511d.png" alt="" />
                          </div>
                        )}
                      </Fragment>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* 09 · Venue (Rajasthani Paisley Background + Unified Golden Tap Animation + Interactive Wind-Sway Feather Footer) */}
          <section
            className="pg ven"
            data-t="Venue"
            onPointerMove={handleVenuePointerMove}
            onPointerLeave={handleVenuePointerLeave}
          >
            <div className="ven-bg" aria-hidden="true" />
            <div className="un" aria-hidden="true" />
            <div className="ven-inner">
              <div
                className={`vm rv${venueAnimActive.map ? ' ven-tap-same' : ''}${activeVenuePart === 'map' ? ' ven-active' : ''}`}
                role="button"
                tabIndex={0}
                aria-label="Tap route map to animate"
                onClick={() => triggerVenuePart('map', 523)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    triggerVenuePart('map', 523);
                  }
                }}
              >
                <div className="vm-map-stage">
                  <svg viewBox="0 0 400 290" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Route map to the venue">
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
                      <animate attributeName="r" values="6;13;6" dur="2.4s" repeatCount="indefinite" />
                      <animate attributeName="opacity" values="1;.22;1" dur="2.4s" repeatCount="indefinite" />
                    </circle>
                    <circle cx="348" cy="52" r="5" fill="#5a1f35" />
                    <g fontFamily="Jost,sans-serif" fontSize="8.5" letterSpacing="1.6" fill="#5a1f35">
                      <text x="44" y="276">{t('mapStation')}</text>
                      <text x="244" y="44">{t('mapVenue')}</text>
                      <text x="358" y="22">{t('mapNorth')}</text>
                    </g>
                  </svg>
                </div>
                <div className="vm-frame-rot" aria-hidden="true" />
              </div>
              <div className="vi">
                <button
                  type="button"
                  className={`ven-head-btn${venueAnimActive.gather ? ' ven-tap-same' : ''}${activeVenuePart === 'gather' ? ' ven-active' : ''}`}
                  onClick={() => triggerVenuePart('gather', 587)}
                >
                  <div className="k rv">
                    <AnimatedWords text={t('vk')} variant="letter-track" baseDelay={0.06} />
                  </div>
                  <h2 className="hh rv" style={cssVarDelay(1)}>
                    <AnimatedWords text={t('vh')} variant="unfold-3d" baseDelay={0.12} />
                  </h2>
                  <p className="pp rv" style={cssVarDelay(2)}>
                    <AnimatedWords key={`ven-addr-${lang}`} text={venueLabel} variant="petal-float" baseDelay={0.2} />
                  </p>
                </button>
                <div className="ven-vine-divider rv" style={cssVarDelay(2)} aria-hidden="true">
                  <img src="/assets/aistudio/image_278559b3.png" alt="" />
                </div>
                <div className="ig rv" style={cssVarDelay(3)}>
                  {(
                    [
                      { part: 'stay' as const, label: t('stay'), copy: t('stayt'), freq: 659 },
                      { part: 'park' as const, label: t('park'), copy: t('parkt'), freq: 698 },
                      { part: 'trav' as const, label: t('trav'), copy: t('travt'), freq: 784 },
                      { part: 'att' as const, label: t('att'), copy: t('attt'), freq: 880 },
                    ] as const
                  ).map((card) => (
                    <button
                      key={card.part}
                      type="button"
                      className={`ig-card${venueAnimActive[card.part] ? ' ven-tap-same' : ''}${activeVenuePart === card.part ? ' ven-active' : ''}`}
                      onClick={() => triggerVenuePart(card.part, card.freq)}
                    >
                      <span className="ig-card-vine" aria-hidden="true" />
                      <b>{card.label}</b>
                      <span>{card.copy}</span>
                    </button>
                  ))}
                </div>
                <div className="ven-actions rv" style={cssVarDelay(4)}>
                  <a className="btn" href={WEDDING_CONFIG.map} target="_blank" rel="noopener noreferrer">
                    {t('map')}
                  </a>
                  <span className="k ven-tap-hint">{t('venueTapHint')}</span>
                </div>
              </div>
            </div>
            <footer ref={venFooterRef} className="ven-footer rv" style={cssVarDelay(2)}>
              <span className="ven-footer-rule" aria-hidden="true" />
              <button
                ref={venFeatherRef}
                type="button"
                className="ven-feather-btn"
                aria-label="Gentle peacock feather breeze"
                onClick={triggerFeatherBreezeBurst}
              >
                <span className="ven-breeze-wave" aria-hidden="true" />
                <img
                  ref={featherImgRef}
                  src="/assets/aistudio/image_de890475.png"
                  alt="Peacock feather crest"
                />
              </button>
              <span className="ven-footer-rule" aria-hidden="true" />
            </footer>
          </section>

          {/* 09 · Moments from our Sagai (3D Keepsake Book Flip Album) */}
          <section className="pg gal" data-t="Gallery" id="gallery">
            <div className="gal-head">
              <div className="k rv">
                <AnimatedWords text={t('gk')} variant="letter-track" baseDelay={0.06} />
              </div>
              <h2 className="hh rv" style={cssVarDelay(1)}>
                <AnimatedWords text={t('gh')} variant="unfold-3d" baseDelay={0.14} />
              </h2>
              <p className="pp rv" style={cssVarDelay(2)}>
                <AnimatedWords text={t('gp')} variant="petal-float" baseDelay={0.22} />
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
                            <h3>
                              <AnimatedWords
                                key={`gal-h-${idx + 1}-${bookPage}-${lang}`}
                                text={lang === 'hi' ? nextItem.hi : nextItem.en}
                                variant="gold-sweep"
                                immediate
                                baseDelay={0.08}
                              />
                            </h3>
                            <div className="book-story-seal" />
                            <p>
                              <AnimatedWords
                                key={`gal-p-${idx + 1}-${bookPage}-${lang}`}
                                text={lang === 'hi' ? nextItem.captionHi : nextItem.captionEn}
                                variant="petal-float"
                                immediate
                                baseDelay={0.15}
                              />
                            </p>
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
              </div>
              <div className="k">{t('flipHint')}</div>
            </div>
          </section>

          {/* 11 · Blessings Wall (Input Text Box + Sliding Gold-Framed Name Cards -> Tap to Pop & Flip) */}
          <section className="pg bl" data-t="Blessings">
            <div className="bgl" />
            <div className="un" />
            <div className="gar" data-par=".02" style={{ opacity: 0.9 }} />
            <div className="bt">
              <div className="bl-open-compose rv" style={cssVarDelay(1)}>
                <span className="bl-plaque-corner tl" aria-hidden="true" />
                <span className="bl-plaque-corner tr" aria-hidden="true" />
                <span className="bl-plaque-corner bl-c" aria-hidden="true" />
                <span className="bl-plaque-corner br" aria-hidden="true" />

                <div className="bl-compose-head">
                  <div className="bl-compose-crest" aria-hidden="true">
                    <span className="bl-crest-line" />
                    <span className="bl-crest-medallion">
                      <Feather size={15} strokeWidth={1.75} />
                    </span>
                    <span className="bl-crest-line" />
                  </div>
                  <div className="k">
                    <AnimatedWords text={t('bk')} variant="letter-track" baseDelay={0.06} />
                  </div>
                  <h2 className="hh">
                    <AnimatedWords text={t('bh')} variant="curtain-up" baseDelay={0.14} />
                  </h2>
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
                    <div className="bl-field">
                      <label htmlFor="wn" className="bl-field-label">
                        <Flower2 size={11} strokeWidth={1.9} aria-hidden="true" />
                        <span>{t('nm')}</span>
                      </label>
                      <div className="bl-field-box">
                        <input
                          type="text"
                          id="wn"
                          maxLength={28}
                          autoComplete="name"
                          placeholder={lang === 'hi' ? 'आपका शुभ नाम...' : 'Your good name...'}
                          value={wishName}
                          onChange={(e) => setWishName(e.target.value)}
                        />
                        <span className="bl-field-bar" aria-hidden="true" />
                      </div>
                    </div>
                    <div className="bl-field">
                      <div className="bl-field-top">
                        <label htmlFor="wm" className="bl-field-label">
                          <Feather size={11} strokeWidth={1.9} aria-hidden="true" />
                          <span>{t('ms')}</span>
                        </label>
                        <span className="bl-char-count" aria-live="polite">
                          {wishMsg.length}/110
                        </span>
                      </div>
                      <div className="bl-field-box">
                        <textarea
                          id="wm"
                          rows={3}
                          maxLength={110}
                          required
                          placeholder={
                            lang === 'hi'
                              ? 'ऋषभ एवं अक्षिता के लिए मंगलकामनाएँ लिखें...'
                              : 'Write a heartfelt blessing for Rishabh & Akshita...'
                          }
                          value={wishMsg}
                          onChange={(e) => setWishMsg(e.target.value)}
                        />
                        <span className="bl-field-bar" aria-hidden="true" />
                      </div>
                    </div>
                    <div className="bl-submit-row">
                      <button className="btn solid bl-submit-btn" type="submit">
                        <Feather size={13} strokeWidth={1.85} aria-hidden="true" />
                        <span>{t('lb')}</span>
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>

            <div className="bl-written-scroll rv" style={cssVarDelay(2)}>
              <div className="bl-written-head">
                <span className="bl-written-rule" aria-hidden="true" />
                <span className="bl-written-title">
                  <Feather size={14} strokeWidth={1.75} aria-hidden="true" />
                  <span>{t('writtenBlessingsTitle')}</span>
                </span>
                <span className="bl-written-rule" aria-hidden="true" />
              </div>
              <p className="bl-written-sub">{t('writtenBlessingsSub')}</p>

              <div className="bl-slider-shell">
                <button
                  type="button"
                  className="bl-slider-arrow prev"
                  aria-label="Slide blessings left"
                  onClick={() => slideBlessingsBy(-1)}
                >
                  <ChevronLeft size={18} strokeWidth={2} />
                </button>

                <div
                  ref={blSliderRef}
                  className="bl-slider-track"
                  onPointerDown={onBlSliderPointerDown}
                  onPointerMove={onBlSliderPointerMove}
                  onPointerUp={onBlSliderPointerEnd}
                  onPointerCancel={onBlSliderPointerEnd}
                >
                  {allWishes.map((w, idx) => (
                    <button
                      key={`slide-${idx}-${w[0]}-${w[1].slice(0, 10)}`}
                      type="button"
                      className={`bl-slide-card${justArrived && idx === 0 ? ' arrived' : ''}${activeBlessingIdx === idx ? ' is-selected' : ''}`}
                      onClick={() => {
                        if (blDragRef.current?.moved) return;
                        openBlessingPopup(idx);
                      }}
                    >
                      <span className="bl-card-paper" aria-hidden="true" />
                      <span className="bl-card-gold-frame" aria-hidden="true" />
                      <span className="bl-slide-card-body">
                        <Feather className="bl-slide-quill" size={15} strokeWidth={1.75} aria-hidden="true" />
                        <strong className="bl-slide-name">{w[0]}</strong>
                        <span className="bl-slide-hint">{t('tapCardNameHint')}</span>
                      </span>
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  className="bl-slider-arrow next"
                  aria-label="Slide blessings right"
                  onClick={() => slideBlessingsBy(1)}
                >
                  <ChevronRight size={18} strokeWidth={2} />
                </button>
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
                  <div className="k rv">
                    <AnimatedWords text={t('rk')} variant="letter-track" baseDelay={0.06} />
                  </div>
                  <h2 className="hh rv" style={cssVarDelay(1)}>
                    <AnimatedWords text={t('rh')} variant="unfold-3d" baseDelay={0.14} />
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
                                {t('foodStd')}
                              </option>
                              <option value="Strict Jain (no root vegetables)">
                                {t('foodStrict')}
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

          {/* 13 · Dhanyavaad Closing (Royal Wedding Card Typography Finale) */}
          <section className="pg end" data-t="Dhanyavaad">
            <div className="pg-stage dark-glow">
              <div className="folio">
                <div className="bgl" />
                <div className="un" />
                <div className="ez">
                  <div className="end-wedding-copy">
                    <div className="end-auspicious dv rv">
                      <AnimatedWords text={t('endBlessingHeader')} variant="gold-sweep" baseDelay={0.04} />
                    </div>
                    <div className="end-kicker rv" style={cssVarDelay(1)}>
                      <AnimatedWords text={t('zk')} variant="letter-track" baseDelay={0.1} />
                    </div>
                    <div className="end-ornament rv" style={cssVarDelay(1)} aria-hidden="true">
                      <span />
                      <i>✦</i>
                      <span />
                    </div>
                    <div className="end-couple sg">
                      <span className="end-name">
                        <AnimatedWords text={groomName} variant="gold-sweep" baseDelay={0.16} />
                      </span>
                      <em className="end-amp">&amp;</em>
                      <span className="end-name">
                        <AnimatedWords text={brideName} variant="gold-sweep" baseDelay={0.24} />
                      </span>
                    </div>
                    <div className="end-meta rv" style={cssVarDelay(2)}>
                      <span>{WED_DAY} · {wedMonthLabel} · {WED_YEAR}</span>
                      <span aria-hidden="true">·</span>
                      <span>{cityLabel}</span>
                    </div>
                    <p className="end-verse pp rv" style={cssVarDelay(2)}>
                      <AnimatedWords text={t('zp')} variant="petal-float" baseDelay={0.28} />
                    </p>
                    <p className="end-hosts rv" style={cssVarDelay(3)}>
                      <AnimatedWords text={t('endHostLine')} variant="curtain-up" baseDelay={0.34} />
                    </p>
                    <div className="end-salute dv rv" style={cssVarDelay(3)}>
                      <AnimatedWords text="जय जिनेन्द्र · धन्यवाद" variant="curtain-up" baseDelay={0.4} />
                    </div>
                    <div className="end-cta rv" style={cssVarDelay(4)}>
                      <button
                        type="button"
                        className="btn"
                        onClick={() => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })}
                      >
                        {t('tp')}
                      </button>
                    </div>
                  </div>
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
      {activeBlessingIdx !== null && allWishes[activeBlessingIdx] && (
        <div
          className="bl-popup-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`Blessing from ${allWishes[activeBlessingIdx][0]}`}
          onClick={closeBlessingPopup}
        >
          <button
            type="button"
            className="thank-close-x"
            aria-label={t('thankClose')}
            onClick={closeBlessingPopup}
          >
            ×
          </button>
          <div className="bl-popup-wrap" onClick={(e) => e.stopPropagation()}>
            <div
              role="button"
              tabIndex={0}
              className={`bl-popup-card${blPopupFlipped ? ' is-flipped' : ''}`}
              aria-label={t('tapCardFlipHint')}
              onClick={() => {
                setBlPopupFlipped((f) => !f);
                playTone(blPopupFlipped ? 523 : 659, 0.045, 0.36);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setBlPopupFlipped((f) => !f);
                  playTone(blPopupFlipped ? 523 : 659, 0.045, 0.36);
                }
              }}
            >
              {/* Front Face: Just Name */}
              <div className="bl-popup-face front" aria-hidden={blPopupFlipped}>
                <span className="bl-card-paper" aria-hidden="true" />
                <span className="bl-card-gold-frame" aria-hidden="true" />
                <div className="bl-popup-inner">
                  <Feather className="bl-slide-quill" size={18} strokeWidth={1.75} aria-hidden="true" />
                  <strong className="bl-popup-name">{allWishes[activeBlessingIdx][0]}</strong>
                  <span className="bl-slide-hint">{t('tapCardNameHint')}</span>
                </div>
              </div>
              {/* Back Face: Message + Name */}
              <div className="bl-popup-face back" aria-hidden={!blPopupFlipped}>
                <span className="bl-card-paper" aria-hidden="true" />
                <span className="bl-card-gold-frame" aria-hidden="true" />
                <div className="bl-popup-inner">
                  <p className="bl-popup-msg">“{allWishes[activeBlessingIdx][1]}”</p>
                  <span className="bl-written-sig">
                    <Feather size={12} strokeWidth={1.8} aria-hidden="true" />
                    <span>— {allWishes[activeBlessingIdx][0]}</span>
                  </span>
                </div>
              </div>
            </div>
            <div className="bl-popup-hint">{t('tapCardFlipHint')}</div>
          </div>
        </div>
      )}
    </>
  );
}
