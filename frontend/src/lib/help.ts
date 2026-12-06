// The help page's questions (change legal-and-help-pages; Felix's idea, 5 Dec)
// and the filter that narrows them as the visitor types. Until Monday (7 Dec)
// these are the questions the terms and the privacy policy already answer;
// the real ones come from what customers ask Nikita on Facebook and Instagram.

export type HelpTopic = "levering" | "betaling" | "reklamation" | "data";

export type HelpQuestion = {
  id: string;
  topic: HelpTopic;
  question: string;
  answer: string;
  /** Where the full rule is, e.g. "/handelsbetingelser#fortrydelsesret". */
  link?: { href: string; label: string };
  /** Other words people use for the same thing (synonyms), lower case. */
  words: string[];
  /** One of the four shown open at the top ("Mest spurgt"). */
  top?: boolean;
};

export const TOPICS: { id: HelpTopic; title: string }[] = [
  { id: "levering", title: "Levering og afhentning" },
  { id: "betaling", title: "Priser og betaling" },
  { id: "reklamation", title: "Fortrydelse og reklamation" },
  { id: "data", title: "Dine oplysninger" },
];

/** The facts an answer may need, read from her settings and details. */
export type HelpFacts = {
  fee: string;
  card: string;
  days: string;
  cutoff: string;
  hours: string;
  area: string;
  address: string;
};

const TERMS = "/handelsbetingelser";
const PRIVACY = "/privatlivspolitik";

export function helpQuestions(f: HelpFacts): HelpQuestion[] {
  return [
    {
      id: "hvornaar",
      topic: "levering",
      top: true,
      question: "Hvornår kommer buketten?",
      answer: `Vi leverer ${f.days}, i løbet af dagen. Til en bisættelse leverer vi senest det tidspunkt, du skriver ved bestillingen.`,
      link: { href: `${TERMS}#levering`, label: "Levering og afhentning" },
      words: ["tid", "tidspunkt", "klokken", "leveringstid", "levere"],
    },
    {
      id: "pris-levering",
      topic: "levering",
      top: true,
      question: "Hvad koster levering?",
      answer: `Henter du selv i butikken, er det gratis. Levering i ${f.area} koster ${f.fee}`,
      link: { href: `${TERMS}#priser`, label: "Priser og betaling" },
      words: ["fragt", "gebyr", "pris", "leveringspris", "omkostning"],
    },
    {
      id: "senest",
      topic: "levering",
      question: "Hvor sent kan jeg bestille?",
      answer: `Bestil senest ${f.cutoff} dagen før, du ønsker levering.`,
      link: { href: `${TERMS}#levering`, label: "Levering og afhentning" },
      words: ["deadline", "i morgen", "samme dag", "frist", "sidste"],
    },
    {
      id: "ikke-hjemme",
      topic: "levering",
      question: "Hvad sker der, hvis ingen er hjemme?",
      answer:
        "Du vælger ved bestillingen: vi stiller buketten ved døren, afleverer den hos en nabo eller ringer til dig.",
      link: { href: `${TERMS}#levering`, label: "Levering og afhentning" },
      words: ["hjemme", "nabo", "døren", "væk", "ude"],
    },
    {
      id: "hente",
      topic: "levering",
      question: "Kan jeg hente buketten selv?",
      answer: `Ja, gratis, på ${f.address}. Du vælger et tidspunkt, så er buketten klar. Butikken har åbent ${f.hours}.`,
      words: ["afhentning", "afhente", "butik", "åbningstider", "åbent"],
    },
    {
      id: "betale",
      topic: "betaling",
      question: "Hvordan kan jeg betale?",
      answer:
        "Med MobilePay eller kort (Visa/Dankort, Visa, Mastercard). Betalingen sker hos Stripe, og vi ser aldrig dit kortnummer.",
      link: { href: `${TERMS}#priser`, label: "Priser og betaling" },
      words: ["mobilepay", "visa", "dankort", "mastercard", "betaling"],
    },
    {
      id: "hvornaar-betaling",
      topic: "betaling",
      question: "Hvornår bliver pengene trukket?",
      answer:
        "Når du bestiller. Vi køber blomsterne ind og binder buketten til netop din bestilling og dato.",
      link: { href: `${TERMS}#priser`, label: "Priser og betaling" },
      words: ["trukket", "hævet", "forudbetaling", "betaling"],
    },
    {
      id: "kort",
      topic: "betaling",
      question: "Kan jeg få et kort med?",
      answer: `Ja, et kort med din hilsen koster ${f.card} pr. buket. Du skriver teksten, når du bestiller.`,
      words: ["hilsen", "besked", "tekst", "kortet"],
    },
    {
      id: "fortryde",
      topic: "reklamation",
      top: true,
      question: "Kan jeg fortryde mit køb?",
      answer:
        "Friske blomster holder kort tid, så de er undtaget fra fortrydelsesretten. Varer, der ikke bliver dårlige, kan du fortryde i 14 dage.",
      link: { href: `${TERMS}#fortrydelsesret`, label: "Fortrydelsesret" },
      words: [
        "fortrydelsesret",
        "returnere",
        "retur",
        "penge tilbage",
        "refusion",
        "annullere",
        "afbestille",
      ],
    },
    {
      id: "galt",
      topic: "reklamation",
      top: true,
      question: "Der er noget galt med buketten",
      answer:
        "Kontakt os hurtigst muligt, gerne samme dag, og send gerne et billede. Var den forkert, skadet eller ikke leveret som aftalt, laver vi en ny eller giver dig pengene tilbage.",
      link: { href: `${TERMS}#reklamation`, label: "Reklamation" },
      words: [
        "fejl",
        "skadet",
        "visnet",
        "forkert",
        "klage",
        "reklamation",
        "reklamere",
        "penge tilbage",
        "refusion",
      ],
    },
    {
      id: "aflyst",
      topic: "reklamation",
      question: "Hvad hvis I ikke kan levere?",
      answer:
        "Så kontakter vi dig så hurtigt som muligt, og du får hele beløbet tilbage.",
      link: { href: `${TERMS}#aflysning`, label: "Hvis vi ikke kan levere" },
      words: [
        "aflyst",
        "aflysning",
        "syg",
        "lukket",
        "penge tilbage",
        "refusion",
      ],
    },
    {
      id: "oplysninger",
      topic: "data",
      question: "Hvad gør I med mine oplysninger?",
      answer:
        "Vi gemmer kun det, vi skal bruge for at levere din bestilling, og deler det ikke til markedsføring.",
      link: {
        href: `${PRIVACY}#oplysninger`,
        label: "Hvad vi gemmer og hvorfor",
      },
      words: ["data", "persondata", "gdpr", "privatliv", "oplysninger"],
    },
    {
      id: "cookies",
      topic: "data",
      question: "Bruger I cookies?",
      answer:
        "Ikke til sporing, statistik eller reklame, så der er intet at acceptere. Din kurv gemmes i din egen browser.",
      link: {
        href: `${PRIVACY}#cookies`,
        label: "Cookies og lagring i din browser",
      },
      words: ["cookie", "sporing", "tracking", "samtykke"],
    },
    {
      id: "slette",
      topic: "data",
      question: "Kan jeg få mine oplysninger slettet?",
      answer:
        "Ja, skriv eller ring til os. Oplysninger, bogføringsloven kræver, at vi gemmer, sletter vi, når fristen er gået.",
      link: { href: `${PRIVACY}#rettigheder`, label: "Dine rettigheder" },
      words: ["slette", "sletning", "indsigt", "glemt", "fjerne"],
    },
  ];
}

/** Lower case, punctuation removed, æ ø å kept. */
function normalise(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9æøåéü\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * The questions where every word the visitor typed occurs in the question,
 * the answer or its other words; all of them when nothing is typed.
 */
export function filterQuestions(
  questions: HelpQuestion[],
  query: string,
): HelpQuestion[] {
  const words = normalise(query).split(" ").filter(Boolean);
  if (words.length === 0) return questions;
  return questions.filter((q) => {
    const text = normalise(`${q.question} ${q.answer} ${q.words.join(" ")}`);
    return words.every((w) => text.includes(w));
  });
}
