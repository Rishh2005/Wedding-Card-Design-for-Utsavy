import type { CSSProperties } from 'react';

export type Lang = 'en' | 'hi';

export type CropSpec = [img: 'i1' | 'i2' | 'i3' | 'i4' | 'i5', fx: number, fy: number, scale: number, round?: number];

export interface WeddingEvent {
  o: number;
  t: string;
  d: number;
  en: string;
  hi: string;
  x: string;
  xHi: string;
}

export interface GalleryPhoto {
  id: string;
  crop?: CropSpec;
  imageUrl?: string;
  en: string;
  hi: string;
  date: string;
  captionEn: string;
  captionHi: string;
}

export type StoryItem = [
  crop: CropSpec,
  en: string,
  hi: string,
  dateEn: string,
  dateHi: string,
  descEn: string,
  descHi: string,
  customUrl?: string,
];

export interface CultItem {
  id: string;
  crop?: CropSpec;
  imageUrl?: string;
  round?: boolean;
  en: string;
  hi: string;
  desc: string;
  descHi: string;
}

export type WishItem = [author: string, message: string];

export const IMG_ROKA_SAGAI = '/src/assets/images/rajasthan_roka_sagai_1796716426255.jpg';
export const IMG_BARAAT_GHODI = '/src/assets/images/rajasthan_baraat_ghodi_1796716425627.jpg';
export const IMG_GHOOMAR_DANCE = '/src/assets/images/rajasthan_ghoomar_dance_1796716427085.jpg';
export const IMG_MEHENDI_HANDS = '/src/assets/images/rajasthan_mehendi_hands_1796716426655.jpg';
export const IMG_WEDDING_MANDAP = '/src/assets/images/rajasthan_wedding_mandap_1796716427558.jpg';
export const IMG_ROYAL_THALI = '/src/assets/images/rajasthan_royal_thali_1796716428469.jpg';

export const IMG_CHAI_CHARCHA = '/src/assets/images/story_chai_charcha_1796717431499.jpg';
export const IMG_FIRST_HELLO = '/src/assets/images/story_first_hello_1796717433585.jpg';
export const IMG_PARIVAAR_KHEER = '/src/assets/images/story_parivaar_kheer_1796717431373.jpg';
export const IMG_COUPLE_WALK = '/src/assets/images/story_couple_walk_1796717433397.jpg';
export const IMG_SANGEET_DHOLAK = '/src/assets/images/story_sangeet_dholak_1796717431333.jpg';
export const IMG_NIGHT_COURTYARD = '/src/assets/images/story_night_courtyard_1796717433350.jpg';

export const WEDDING_CONFIG = {
  groom: { en: 'Rishabh', hi: 'ऋषभ' },
  bride: { en: 'Akshita', hi: 'अक्षिता' },
  date: '2027-02-21',
  time: '11:00',
  invited: '2026-12-01',
  venue: 'The Royal Haveli Palace, Amer Road, Jaipur',
  venueHi: 'द रॉयल हवेली पैलेस, आमेर रोड, जयपुर',
  city: 'Jaipur, Rajasthan',
  cityHi: 'जयपुर, राजस्थान',
  map: 'https://www.google.com/maps/search/?api=1&query=Amer+Fort+Jaipur',
  wa: '919999999999',
  fam: [
    [
      'Groom’s family',
      'वर पक्ष',
      'Mr. and Mrs. Mahendra Jain',
      'श्री व श्रीमती महेंद्र जैन',
      'Parents of Rishabh',
      'ऋषभ के माता-पिता',
    ],
    [
      'Bride’s family',
      'वधू पक्ष',
      'Mr. and Mrs. Suresh Chopra',
      'श्री व श्रीमती सुरेश चोपड़ा',
      'Parents of Akshita',
      'अक्षिता के माता-पिता',
    ],
  ] as const,
  events: [
    {
      o: -3,
      t: '11:00',
      d: 2,
      en: 'Tilak and Sagai',
      hi: 'तिलक व सगाई',
      x: 'Blessings, coconut and sweets as the two families seal the alliance.',
      xHi: 'तिलक, श्रीफल और मिठाई के साथ दोनों परिवारों का पावन मिलन।',
    },
    {
      o: -2,
      t: '16:00',
      d: 3,
      en: 'Mehendi',
      hi: 'मेहंदी',
      x: 'Marwari henna artists, chaat and folk songs on the palace lawn.',
      xHi: 'मारवाड़ी मेहंदी, लज़ीज़ चाट और उद्यान में मंगल लोक गीतों की छटा।',
    },
    {
      o: -1,
      t: '10:00',
      d: 2,
      en: 'Pithi',
      hi: 'पीठी',
      x: 'A sacred turmeric ritual of blessings. Please dress in sunlit yellow.',
      xHi: 'हल्दी और आशीर्वाद की पावन रस्म। कृपया पीले परिधान में पधारें।',
    },
    {
      o: -1,
      t: '15:00',
      d: 2,
      en: 'Mameru',
      hi: 'मामेरू',
      x: 'The maternal uncle’s cherished gifts of sarees, jewels and blessings.',
      xHi: 'मामा पक्ष द्वारा स्नेह, साड़ियों और आभूषणों का मंगल उपहार।',
    },
    {
      o: -1,
      t: '18:30',
      d: 3,
      en: 'Sangeet and Ghoomar',
      hi: 'संगीत व घूमर',
      x: 'Family performances and a joyful Ghoomar evening beneath lantern light.',
      xHi: 'परिवार की रंगारंग प्रस्तुतियाँ और दीपों से सजी घूमर संध्या।',
    },
    {
      o: 0,
      t: '08:30',
      d: 2,
      en: 'Baraat and Milni',
      hi: 'बारात व मिलनी',
      x: 'The groom arrives on a decorated mare as both families meet with garlands.',
      xHi: 'सजी घोड़ी पर दूल्हे का आगमन और दोनों परिवारों का आत्मीय स्वागत।',
    },
    {
      o: 0,
      t: '11:00',
      d: 2,
      en: 'Jaimala and Vivah',
      hi: 'जयमाला व विवाह',
      x: 'Garlands, sacred vows and the holy pheras at the auspicious muhurat.',
      xHi: 'शुभ मुहूर्त में वरमाला, पावन फेरे और सात वचनों का मंगल बंधन।',
    },
    {
      o: 0,
      t: '15:00',
      d: 1,
      en: 'Bidaai',
      hi: 'बिदाई',
      x: 'A tender farewell with warm blessings as the bride begins her new home.',
      xHi: 'स्नेह और आशीर्वाद के साथ वधू का नए घर की ओर मंगल प्रस्थान।',
    },
  ] satisfies WeddingEvent[],
  story: [
    [
      ['i1', 0.14, 0.8, 3.2],
      'Sacred Beginnings',
      'पावन आरंभ',
      'Jan 2025',
      'जनवरी 2025',
      'Two families met with sweets, smiles, and timeless blessings.',
      'मिठाई, मुस्कान और बड़ों के आशीर्वाद से दो परिवारों की पहली भेंट।',
      IMG_ROKA_SAGAI,
    ],
    [
      ['i2', 0.09, 0.12, 4],
      'First Jai Jinendra',
      'पहला जय जिनेन्द्र',
      'Feb 2025',
      'फ़रवरी 2025',
      'A gentle greeting blossomed into hours of effortless conversation.',
      'एक आत्मीय अभिवादन ने घंटों की सहज बातों की राह खोल दी।',
      IMG_FIRST_HELLO,
    ],
    [
      ['i1', 0.8, 0.88, 3],
      'Terrace Chai Talks',
      'छत पर चाय चर्चा',
      'Mar 2025',
      'मार्च 2025',
      'Two kulhad cups in golden afternoon light we never wished to end.',
      'सुनहरी धूप में कुल्हड़ चाय के साथ अनकही बातों का मीठा सिलसिला।',
      IMG_CHAI_CHARCHA,
    ],
    [
      ['i5', 0.5, 0.52, 2.2],
      'Lantern-Lit Nights',
      'दीपों भरी रातें',
      'Jun 2025',
      'जून 2025',
      'Soft courtyard glow and quiet wishes shared beneath the stars.',
      'हवेली के आँगन में दीपों की रोशनी और तारों तले अनमोल बातें।',
      IMG_NIGHT_COURTYARD,
    ],
    [
      ['i3', 0.5, 0.55, 3],
      'Blessings of Parivaar',
      'परिवार का स्नेह',
      'Aug 2025',
      'अगस्त 2025',
      'Dadi’s saffron kheer sealed our bond with warmth and grace.',
      'दादी माँ की केसरिया खीर और स्नेह ने हमारे रिश्ते को सींचा।',
      IMG_PARIVAAR_KHEER,
    ],
    [
      ['i1', 0.5, 0.5, 2.5],
      'Pink City Strolls',
      'गुलाबी नगरी की सैर',
      'Sep 2025',
      'सितंबर 2025',
      'Unplanned walks beneath Jaipur’s rose-tinted haveli arches.',
      'जयपुर के गुलाबी झरोखों तले साथ बिताए कुछ सुहाने पल।',
      IMG_COUPLE_WALK,
    ],
    [
      ['i4', 0.2, 0.31, 3.4],
      'Hands of Henna',
      'मेहंदी के रंग',
      'Oct 2025',
      'अक्टूबर 2025',
      'Marigold blooms, delicate vines, and her radiant yes.',
      'गेंदे के फूलों और मेहंदी की बेलों संग जीवनभर का सुनहरा वादा।',
      IMG_MEHENDI_HANDS,
    ],
    [
      ['i5', 0.4, 0.4, 2.4],
      'Dholak Evenings',
      'ढोलक की थाप',
      'Nov 2025',
      'नवंबर 2025',
      'Folk melodies and joyful family rehearsals under evening skies.',
      'लोक धुनों और परिवार के संग उत्सव की मधुर तैयारियाँ।',
      IMG_SANGEET_DHOLAK,
    ],
    [
      ['i1', 0.5, 0.05, 2.6],
      'Garlands of Promise',
      'सगाई के वचन',
      'Dec 2025',
      'दिसंबर 2025',
      'Rings, lotus garlands, and promises blessed by every elder.',
      'कमल की मालाओं और बड़ों के आशीष से सजा सगाई का शुभ दिन।',
      IMG_WEDDING_MANDAP,
    ],
    [
      ['i2', 0.9, 0.83, 3.6],
      'Forever Begins Soon',
      'शुभ मिलन की ओर',
      'Feb 2027',
      'फ़रवरी 2027',
      'Now all we await is your presence to bless our sacred pheras.',
      'अब हमें केवल आपके पावन स्नेह और उपस्थिति की प्रतीक्षा है।',
      IMG_BARAAT_GHODI,
    ],
  ] as StoryItem[],
  cult: [
    {
      id: 'baraat',
      imageUrl: IMG_BARAAT_GHODI,
      en: 'Baraat and Ghodi',
      hi: 'बारात व घोड़ी',
      desc: 'In safa and sherwani, the groom rides a decorated mare to dhol beats as family dances ahead.',
      descHi: 'साफ़े और शेरवानी में सजे दूल्हे का ढोल की थाप पर घोड़ी पर शाही आगमन।',
    },
    {
      id: 'ghoomar',
      imageUrl: IMG_GHOOMAR_DANCE,
      en: 'Ghoomar',
      hi: 'घूमर',
      desc: 'In swirling Bandhani lehengas, women perform the graceful Ghoomar for joyful celebrations.',
      descHi: 'घेरदार बांधनी लहंगों में सजी महिलाओं द्वारा मंगल अवसरों पर पारंपरिक घूमर नृत्य।',
    },
    {
      id: 'mehendi',
      imageUrl: IMG_MEHENDI_HANDS,
      en: 'Mehendi and Bandhani',
      hi: 'मेहंदी व बांधनी',
      desc: 'Delicate henna vines bloom on the hands while tie-dyed Bandhani silk fills the courtyard.',
      descHi: 'हाथों पर रची महीन मेहंदी और रंग-बिरंगे बांधनी वस्त्रों से सजा उत्सव।',
    },
    {
      id: 'music',
      imageUrl: IMG_SANGEET_DHOLAK,
      en: 'Folk Music',
      hi: 'लोक संगीत',
      desc: 'Manganiyar songs, dholak and shehnai set the soulful rhythm of every royal ritual.',
      descHi: 'मांगणियार गायन, ढोलक और शहनाई की मधुर तान हर रस्म को जीवंत बनाती है।',
    },
    {
      id: 'values',
      imageUrl: IMG_WEDDING_MANDAP,
      en: 'Jain Values',
      hi: 'जैन मूल्य',
      desc: 'Ahimsa, grace and a sattvik spirit: a wedding celebrated with reverence and zero waste.',
      descHi: 'अहिंसा, सादगी और सात्विक भावना के साथ मनाया जाने वाला पावन विवाह उत्सव।',
    },
    {
      id: 'thali',
      imageUrl: IMG_ROYAL_THALI,
      en: 'Rajasthani Thali',
      hi: 'राजस्थानी थाली',
      desc: 'Dal-Baati-Churma, Ker Sangri and kesar Ghevar, prepared purely without onion or garlic.',
      descHi: 'दाल-बाटी-चूरमा, केर सांगरी और केसरिया घेवर — पूर्णतः शुद्ध सात्विक जैन व्यंजन।',
    },
  ] as CultItem[],
  gallery: [
    {
      id: 'eng-1',
      imageUrl: IMG_ROKA_SAGAI,
      en: 'The Ring Exchange',
      hi: 'सगाई की रस्म',
      date: 'Dec 2025 · Jaipur',
      captionEn: 'Beneath scalloped sandstone arches and marigold garlands, two hands promised forever.',
      captionHi: 'तराशे हुए झरोखों और गेंदे की मालाओं के बीच सगाई का पावन क्षण।',
    },
    {
      id: 'eng-2',
      imageUrl: IMG_MEHENDI_HANDS,
      en: 'Marwari Henna & Bandhani',
      hi: 'मारवाड़ी मेहंदी व बांधनी',
      date: 'Dec 2025 · Haveli Lawn',
      captionEn: 'Intricate henna vines, marigold blooms and heirloom pink Bandhani silk.',
      captionHi: 'महीन मेहंदी, ताजे गेंदे के फूल और गुलाबी बांधनी रेशम।',
    },
    {
      id: 'eng-3',
      imageUrl: IMG_GHOOMAR_DANCE,
      en: 'Sangeet & Ghoomar Night',
      hi: 'संगीत व घूमर संध्या',
      date: 'Dec 2025 · Courtyard',
      captionEn: 'Brass lanterns glowed as swirling Bandhani lehengas lit up the evening.',
      captionHi: 'पीतल के दीयों की रोशनी में गूंजता घूमर नृत्य।',
    },
    {
      id: 'eng-4',
      imageUrl: IMG_WEDDING_MANDAP,
      en: 'Blessings Under the Mandap',
      hi: 'मंडप की पावन छटा',
      date: 'Jan 2026 · Courtyard',
      captionEn: 'Lotus and jasmine garlands framing the sacred pavilion at twilight.',
      captionHi: 'कमल और चमेली की मालाओं से सजा पावन मंडप।',
    },
    {
      id: 'eng-5',
      imageUrl: IMG_BARAAT_GHODI,
      en: 'Procession at the Palace Gate',
      hi: 'शाही बारात स्वागत',
      date: 'Jan 2026 · Amer Road',
      captionEn: 'Rose petals, dhol beats and saffron safas welcoming the parivaar.',
      captionHi: 'गुलाब की पंखुड़ियों और ढोल की थाप पर परिवार का स्वागत।',
    },
    {
      id: 'eng-6',
      imageUrl: IMG_ROYAL_THALI,
      en: 'Rajasthani Sattvik Feast',
      hi: 'राजस्थानी सात्विक भोज',
      date: 'Feb 2026 · Jaipur',
      captionEn: 'Dal-Baati-Churma and kesar Ghevar served on hammered brass platters.',
      captionHi: 'दाल-बाटी-चूरमा और केसर घेवर का शाही सात्विक थाल।',
    },
  ] satisfies GalleryPhoto[] as GalleryPhoto[],
  wishes: [
    ['Dadi', 'May your life be filled with Jai Jinendra and joy.'],
    ['Meera Bua', 'Two hearts, one beautiful parivaar.'],
    ['Rohan', 'Can’t wait to dance Ghoomar at your sangeet.'],
    ['Neha', 'Wishing you a lifetime of chai-pe-charcha.'],
    ['Kaka ji', 'Khamma Ghani to the happy couple.'],
    ['Anita Mausi', 'May every day feel like your wedding day.'],
  ] satisfies WishItem[],
};

export const TRANSLATIONS = {
  en: {
    inv: 'Tap to Open Card',
    scrollPrompt: 'Or slowly scroll down to read',
    forFamily: 'For the Sharma Family',
    k0: 'With the blessings of Param Pujya Gurudev',
    pk: 'Jaipur · The Pink City',
    ph: 'Padharo Mhare Des',
    pp: 'Come celebrate with us in Jaipur, where every jharokha frames a story and every guest is welcomed like family.',
    ck: 'Counting down to the muhurat',
    days: 'days',
    hr: 'hours',
    mn: 'minutes',
    sc: 'seconds',
    cal: 'Add to Calendar',
    wa: 'Share on WhatsApp',
    sk: 'Our Story · Ten Chapters',
    sh: 'Ten chapters of forever',
    sp: 'Use the Previous and Next buttons below, or tap left and right on the card to read our journey.',
    swipeHint: 'Use Previous / Next buttons or tap card sides',
    prevBtn: 'Previous',
    nextBtn: 'Next',
    ek: 'The Celebrations',
    eh: 'From tilak to bidaai',
    ep: 'Eight joyful functions across four days. Meals follow Jain Chauvihar norms: pure vegetarian, no onion, no garlic.',
    openAllEvents: 'Show All Dates & Times',
    closeAllEvents: 'Close Cards',
    tapCardDetails: 'Tap to See Date, Time & Map',
    closeCardCue: 'Tap card to close',
    ak: 'The Wedding Day',
    ck2: 'Rang Rajasthan',
    ch2: 'A Rajasthani Jain wedding, the way it unfolds',
    cp2: 'The sounds, colours and values that shape our celebration.',
    cultHint: 'Press Previous or Next below, or keep scrolling down to view all 6 traditions',
    vk: 'Venue',
    vh: 'Where we gather',
    stay: 'Stay',
    stayt: 'Rooms are held at partner hotels near the venue.',
    park: 'Parking',
    parkt: 'Free valet at the palace gate.',
    trav: 'Travel',
    travt: 'Jaipur Junction is 12 km away; cabs are arranged.',
    att: 'Attire',
    attt: 'Bright Rajasthani colours: bandhani, leheriya, safa.',
    map: 'Open in Google Maps',
    venueTapHint: 'Tap "Open in Google Maps" for directions, or tap any item above',
    gk: 'Engagement Gallery',
    gh: 'Moments from our Sagai',
    gp: 'Use the Previous Page and Next Page buttons below, or tap a page to turn through our Sagai album.',
    flipHint: 'Use buttons below or tap left / right page',
    bk: 'Blessings Wall',
    bh: 'Leave a blessing for the couple',
    nm: 'Your Full Name',
    ms: 'Write Your Blessing',
    lb: 'Send Blessing',
    blSentTitle: 'Blessing Added to the Wall',
    blSentNote: 'Your blessing is now visible in the cards below.',
    blAnother: 'Send another blessing',
    blRajGreeting: 'Khamma Ghani · Rajasthani Namaste',
    blTapHoverHint: 'Tap any blessing to read it',
    blFolding: 'Folding your blessing note...',
    blSealed: 'Adding your blessing to the wall...',
    writtenBlessingsTitle: 'Inscribed Blessings',
    writtenBlessingsSub: 'Use the left and right arrows, then tap any card to read the full blessing.',
    tapCardNameHint: 'Tap to Read Blessing',
    tapCardFlipHint: 'Tap "Close" when finished, or "Flip" to see the front',
    flipCardBtn: 'Flip Card',
    hoverBookHint: 'Tap to open',
    rk: 'RSVP · Reply',
    rh: 'Will you join us?',
    rsvpStep1Label: 'Step 1 of 2 · Your Details',
    rsvpStep2Label: 'Step 2 of 2 · Functions & Food',
    at: 'Will you attend?',
    y1: 'Yes, Joyfully Attending',
    y2: 'Sorry, Unable to Attend',
    gs: 'Number of Guests',
    nxt: 'Next Step →',
    bkb: '← Go Back',
    sd: 'Confirm & Send Reply',
    ev: 'Select the functions you will attend',
    fd: 'Food preference',
    foodStd: 'Jain / Sattvik (no onion, no garlic)',
    foodStrict: 'Strict Jain (no root vegetables)',
    rm: 'A blessing or note for the couple (optional)',
    zk: 'With love and blessings',
    zp: 'Your presence is the greatest gift.',
    tp: 'Back to Top of Invitation',
    mil: 'Together with their families',
    thankBody: 'We are delighted that you will join us in Jaipur to bless Rishabh & Akshita.',
    thankClose: 'Close Window',
    khammaTapHint: 'Tap photo to hear Khamma Ghani',
    scratchHint: 'Move cursor to scratch date',
    prevStory: 'Previous story photo',
    nextStory: 'Next story photo',
    panLeft: 'Previous tradition',
    panRight: 'Next tradition',
    endBlessingHeader: '॥ शुभ विवाह · जय जिनेन्द्र ॥',
    endHostLine: 'With heartfelt warmth from the Jain & Chopra Families',
    mapStation: 'STATION',
    mapVenue: 'WEDDING VENUE',
    mapNorth: 'N ↑',
    blBoxTitle: 'Shubh Ashirwad Patrika Box',
    shehnaiPlayAria: 'Play auspicious shehnai melody',
    mapHeaderLabel: 'Jaipur Royal Route',
    langSwitchLabel: 'हिन्दी में पढ़ें',
  },
  hi: {
    inv: 'कार्ड खोलें (संगीत सहित)',
    scrollPrompt: 'या पढ़ने के लिए नीचे स्क्रोल करें',
    forFamily: 'शर्मा परिवार के लिए',
    k0: 'परम पूज्य गुरुदेव के आशीर्वाद से',
    pk: 'जयपुर · गुलाबी नगरी',
    ph: 'पधारो म्हारे देस',
    pp: 'जयपुर में हमारे साथ उत्सव मनाइए, जहाँ हर झरोखा एक कहानी कहता है और हर अतिथि परिवार जैसा है।',
    ck: 'मुहूर्त की उलटी गिनती',
    days: 'दिन',
    hr: 'घंटे',
    mn: 'मिनट',
    sc: 'सेकंड',
    cal: 'कैलेंडर में जोड़ें',
    wa: 'व्हाट्सऐप पर भेजें',
    sk: 'हमारी कहानी · दस अध्याय',
    sh: 'अमर प्रेम के दस अध्याय',
    sp: 'पढ़ने के लिए नीचे दिए गए "पिछला" या "अगला" बटन दबाएँ, या कार्ड पर बाएँ/दाएँ टैप करें।',
    swipeHint: 'पिछला / अगला बटन दबाएँ या कार्ड पर टैप करें',
    prevBtn: 'पिछला',
    nextBtn: 'अगला',
    ek: 'उत्सव',
    eh: 'तिलक से बिदाई तक',
    ep: 'चार दिनों में आठ आनंदमय कार्यक्रम। भोजन जैन चौविहार मर्यादा अनुसार: शुद्ध शाकाहारी, बिना प्याज-लहसुन।',
    openAllEvents: 'सभी तारीख़ व समय देखें',
    closeAllEvents: 'कार्ड बंद करें',
    tapCardDetails: 'तारीख़, समय व नक्शा देखने के लिए दबाएँ',
    closeCardCue: 'बंद करने के लिए दबाएँ',
    ak: 'विवाह का दिन',
    ck2: 'रंग राजस्थान',
    ch2: 'राजस्थानी जैन विवाह, जैसा वह सजता है',
    cp2: 'वे स्वर, रंग और मूल्य जो हमारे उत्सव को गढ़ते हैं।',
    cultHint: 'सभी परंपराएँ देखने के लिए नीचे "पिछला / अगला" बटन दबाएँ या स्क्रोल करें',
    vk: 'स्थान',
    vh: 'जहाँ हम मिलेंगे',
    stay: 'ठहराव',
    stayt: 'स्थल के पास साझेदार होटलों में कमरे आरक्षित हैं।',
    park: 'पार्किंग',
    parkt: 'महल के द्वार पर निःशुल्क वैले।',
    trav: 'यात्रा',
    travt: 'जयपुर जंक्शन 12 किमी दूर है; कैब की व्यवस्था है।',
    att: 'परिधान',
    attt: 'राजस्थानी रंग: बांधनी, लहरिया, साफा।',
    map: 'गूगल मैप में रास्ता देखें',
    venueTapHint: 'रास्ता देखने के लिए "गूगल मैप" बटन दबाएँ',
    gk: 'सगाई दीर्घा',
    gh: 'हमारी सगाई के सुनहरे पल',
    gp: 'सगाई के पन्ने पलटने के लिए नीचे दिए गए "पिछला" और "अगला" बटन दबाएँ।',
    flipHint: 'पन्ना पलटने के लिए बटन दबाएँ या पृष्ठ पर टैप करें',
    bk: 'आशीर्वाद दीवार',
    bh: 'दंपति के लिए आशीर्वाद लिखें',
    nm: 'आपका शुभ नाम',
    ms: 'अपना आशीर्वाद यहाँ लिखें',
    lb: 'आशीर्वाद भेजें',
    blSentTitle: 'आशीर्वाद जुड़ गया',
    blSentNote: 'आपका आशीर्वाद नीचे दिए गए कार्डों में दिखाई दे रहा है।',
    blAnother: 'एक और आशीर्वाद लिखें',
    blRajGreeting: 'खम्मा घणी · सादर नमस्ते',
    blTapHoverHint: 'पढ़ने के लिए किसी भी कार्ड पर दबाएँ',
    blFolding: 'आपका आशीर्वाद पत्र सहेजा जा रहा है...',
    blSealed: 'आपका आशीर्वाद दीवार पर जुड़ रहा है...',
    writtenBlessingsTitle: 'अंकित आशीर्वाद',
    writtenBlessingsSub: 'बाएँ/दाएँ तीर से कार्ड देखें और पूरा आशीर्वाद पढ़ने के लिए किसी भी नाम पर दबाएँ।',
    tapCardNameHint: 'आशीर्वाद पढ़ने के लिए दबाएँ',
    tapCardFlipHint: 'पढ़ने के बाद "बंद करें" दबाएँ, या पलटने के लिए "कार्ड पलटें" दबाएँ',
    flipCardBtn: 'कार्ड पलटें',
    hoverBookHint: 'खोलने के लिए दबाएँ',
    rk: 'उत्तर (RSVP)',
    rh: 'क्या आप पधारेंगे?',
    rsvpStep1Label: 'चरण 1 / 2 · आपका विवरण',
    rsvpStep2Label: 'चरण 2 / 2 · कार्यक्रम व भोजन',
    at: 'क्या आप आएँगे?',
    y1: 'जी हाँ, अवश्य आएँगे',
    y2: 'खेद है, नहीं आ पाएँगे',
    gs: 'अतिथियों की संख्या',
    nxt: 'अगला चरण →',
    bkb: '← वापस जाएँ',
    sd: 'उत्तर पक्का करें और भेजें',
    ev: 'किन कार्यक्रमों में आएँगे (चुनें)',
    fd: 'भोजन की पसंद',
    foodStd: 'जैन / सात्विक (बिना प्याज-लहसुन)',
    foodStrict: 'शुद्ध जैन (बिना जमीकंद)',
    rm: 'दंपति के लिए संदेश (वैकल्पिक)',
    zk: 'प्रेम और आशीर्वाद सहित',
    zp: 'आपकी उपस्थिति ही सबसे बड़ा उपहार है।',
    tp: 'वापस सबसे ऊपर जाएँ',
    mil: 'अपने परिवारों के साथ',
    thankBody: 'जयपुर में ऋषभ और अक्षिता को आशीर्वाद देने के लिए आपकी स्वीकृति से हमें अत्यंत प्रसन्नता हुई।',
    thankClose: 'बंद करें',
    khammaTapHint: 'खम्मा घणी सुनने के लिए फोटो पर दबाएँ',
    scratchHint: 'तारीख देखने के लिए कर्सर घुमाएँ',
    prevStory: 'पिछली तस्वीर',
    nextStory: 'अगली तस्वीर',
    panLeft: 'पिछली परंपरा',
    panRight: 'अगली परंपरा',
    endBlessingHeader: '॥ शुभ विवाह · जय जिनेन्द्र ॥',
    endHostLine: 'जैन एवं चोपड़ा परिवार की ओर से सस्नेह आमंत्रण',
    mapStation: 'स्टेशन',
    mapVenue: 'विवाह स्थल',
    mapNorth: 'उ ↑',
    blBoxTitle: 'शुभ आशीर्वाद पत्रिका मंजूषा',
    shehnaiPlayAria: 'मंगल शहनाई ध्वनि सुनें',
    mapHeaderLabel: 'जयपुर राजमार्ग मानचित्र',
    langSwitchLabel: 'Read in English',
  },
} as const;

const ASP: Record<'i1' | 'i2' | 'i3' | 'i4' | 'i5', number> = {
  i1: 0.5632,
  i2: 0.5625,
  i3: 1,
  i4: 0.5625,
  i5: 0.647,
};

export function cropStyle(c: CropSpec, ba: number): CSSProperties {
  const [img, fx, fy, s] = c;
  const a = ASP[img];
  const wx = ba / (s * a);
  const wy = 1 / s;
  const p = (f: number, w: number) => (w >= 1 ? 50 : Math.max(0, Math.min(1, (f - w / 2) / (1 - w))) * 100);
  return {
    backgroundImage: `var(--${img})`,
    backgroundSize: `auto ${s * 100}%`,
    backgroundPosition: `${p(fx, wx)}% ${p(fy, wy)}%`,
  };
}

export function ymdOffset(offsetDays: number): string {
  const d = new Date(`${WEDDING_CONFIG.date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

export function formatTime12(hhmm: string): string {
  const [hRaw, m] = hhmm.split(':');
  const h = Number(hRaw);
  const period = h >= 12 ? 'PM' : 'AM';
  return `${h % 12 || 12}:${m} ${period}`;
}

export function gcalLink(title: string, offsetDays: number, startTime: string, durationHours: number): string {
  const start = new Date(`${ymdOffset(offsetDays)}T${startTime}:00Z`);
  const end = new Date(start.getTime() + durationHours * 36e5);
  const fmt = (x: Date) => x.toISOString().replace(/[-:]/g, '').slice(0, 15);
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${fmt(start)}/${fmt(end)}&ctz=Asia/Kolkata&location=${encodeURIComponent(WEDDING_CONFIG.venue)}`;
}
