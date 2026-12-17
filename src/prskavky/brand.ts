/**
 * PRSKAVKY – selfpromo
 * ------------------------------------------------------------
 * Všechny podklady a texty na jednom místě.
 * Soubory leží v  public/prskavky/ . Když je hodnota null, vykreslí se zástupná grafika.
 */

export const brand = {
  colors: {
    ink: "#141014", // černá „tiskařská“ pro text na papíře
    paper: "#FFFDF8", // bílý papír pod texty
    pink: "#FE5DB0",
    red: "#FC2742",
    yellow: "#FDDB00",
    teal: "#01B19C",
    purple: "#8F6BD2",
    spark: "#FFE27A",
    sparkHot: "#FFFFFF",
    note: "#FDDB00",
  },

  /** Duhové papírové pruhy z key vizuálu (zleva doprava), šířky jsou relativní */
  stripes: [
    { c: "#F3EDA9", w: 0.8 },
    { c: "#FDDB00", w: 1.1 },
    { c: "#D0E9D0", w: 1.2 },
    { c: "#01B19C", w: 1.0 },
    { c: "#3BC9EC", w: 1.1 },
    { c: "#01B6EA", w: 1.1 },
    { c: "#8F6BD2", w: 0.8 },
    { c: "#FE5DB0", w: 1.0 },
    { c: "#F9E3EA", w: 1.0 },
    { c: "#FC2742", w: 0.9 },
    { c: "#FF7F1F", w: 0.8 },
  ],

  /** Bílé logo (vyříznuté z key vizuálu) */
  logo: "prskavky/logo.png" as string | null,
  logoSize: { w: 962, h: 390 },
  /** Klikatý „doutnák“ v logu – body v pixelech loga, jiskra po něm přeběhne */
  logoFuse: [
    [50, 220],
    [150, 173],
    [226, 216],
    [305, 185],
    [410, 226],
    [455, 163],
    [690, 264],
    [758, 193],
    [875, 240],
  ] as [number, number][],
  /** Kapky „prsknutí“ vpravo nahoře v logu */
  logoSplash: [915, 45] as [number, number],

  /** Fotky */
  groupPhotoVertical: "prskavky/holky-9x16.jpg",
  groupPhotoHorizontal: "prskavky/holky-16x9.jpg",
  cover: "prskavky/cover.jpg",

  /** Kontakt pro poradnu – podle přepisu dílu, OVĚŘIT (v přepisu stálo „ekonomia.cz“) */
  email: "prskavky@economia.cz",

  hosts: ["Komička Lucie", "Kat Hašková", "Alena Doláková"],

  /** Zvuky (public/prskavky/audio) */
  sfxSparkler: "prskavky/audio/sparkler.mp3",
  music: {
    selfpromo: {
      file: "prskavky/audio/mountain.mp3",
      startSec: 36.65,
      volume: 0.6,
    }, // drop v 38,45 s padne na „Tři holky.“
    pravda: {
      file: "prskavky/audio/cinematic-power.mp3",
      startSec: 0,
      volume: 0.45,
    }, // přehnaně epické k absurdním historkám
    poradna: {
      file: "prskavky/audio/happy-happy.mp3",
      startSec: 0,
      volume: 0.5,
    },
    bohusek: {
      file: "prskavky/audio/happy-vibes.mp3",
      startSec: 9,
      volume: 0.65,
    },
  },

  copy: {
    intro: "Pozor, prská.",
    hook: ["Tři holky.", "Žádnej filtr."],
    aboutLead: "Mluvíme o",
    topics: ["bordelu.", "chlapech.", "sexu.", "tchyních.", "penězích."],
    topicsFinalA: "a o všem, o čem by se",
    topicsFinalB: "slušný holky bavit neměly.",
    hostsLine: "Jsou to Prskavky.",
    cta: "Pusť si Prskavky",
    platforms: "Spotify · Apple Podcasts · YouTube", // ZÁSTUPNÉ – ověřit, kde podcast běží
    disclaimer: "Všechno může a nemusí být pravda. Ve jménu humoru.",
  },

  /** Vánoční soutěž „Bylas letos hodná?“ (zena.aktualne.cz/bylas-letos-hodna) – vizuál podle banneru */
  hodna: {
    colors: {
      bg: "#F9AFD4", // růžové pozadí banneru
      hot: "#F2228A", // nadpis
      plum: "#780642", // ručně psaný podtitul
      purple: "#8F2E9E",
      ink: "#2A0A1C",
      green: "#01B19C",
      red: "#FC2742",
    },
    /** proužek dole na banneru (zleva doprava) */
    strip: ["#FF8424", "#FA293F", "#FEE4ED", "#FF5FB2", "#8F6ED7", "#3BC9EC"],
    /** holky vyříznuté z fotky (průhledné PNG) */
    cutout: "prskavky/holky-cutout.png",
    cutoutSize: { w: 853, h: 1054 },
    music: {
      file: "prskavky/audio/happy-happy.mp3", // 120 BPM
      startSec: 0,
      volume: 0.5,
      bells: "prskavky/audio/jingle-bells.mp3", // vygenerované rolničky na dobu
      bellsVolume: 0.32,
    },
    copy: {
      listTitle: "SEZNAM HODNÝCH",
      list: ["nezlobila jsem", "nenadávala jsem", "nepila prosecco"],
      shrug: "Nám je to úplně jedno!",
      naughtyA: "VÝHRY ROZDÁVÁME",
      naughtyB: "I TĚM ZLOBIVÝM.",
      offerA: "Předplať si Prskavky na HeroHero za 239 Kč/měs.",
      offerB: "a automaticky hraješ o výhry!",
      cta: "Jdu si pro dárek",
      url: "herohero.co/prskavky",
      deadline: "Soutěž trvá do 30. 12. 2026",
    },
    /** Výhry – krátké hlášky podle nadpisů na stránce soutěže */
    prizes: [
      {
        name: "ŽIVINA",
        quip: "Aby to doma mělo pořádnou šťávu.",
        color: "#01B19C",
      },
      {
        name: "ALENSA",
        quip: "Abys konečně prokoukla všechny red flags.",
        color: "#8F6ED7",
      },
      {
        name: "OC ZLIČÍN",
        quip: "Na něco, co nepotřebuješ, ale musíš mít.",
        color: "#FF8424",
      },
      {
        name: "POHLREICH",
        quip: "Online kurz až k tobě domů. Teda skoro.",
        color: "#FA293F",
      },
    ],
  },
};
