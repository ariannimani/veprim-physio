import type { Locale } from "../lib/i18n";

type Localised = Record<Locale, string>;

export type Service = {
  id: string;
  minutes: number;
  priceEur: number;
  photo: string;
  tone: "sand" | "teal";
  featured: boolean;
  name: Localised;
  /** One line, used on cards. */
  summary: Localised;
  /** Two sentences at most, used on the services page. */
  description: Localised;
  photoAlt: Localised;
};

/*
 * The services the clinic launched with, and the photo and long description
 * of each.
 *
 * The database is the source of truth for which services exist and for their
 * names, durations and prices; the public pages fetch them from the booking
 * API. This list supplies the photos and long descriptions, seeds the demo,
 * and stands in (without prices) if the booking API cannot be reached.
 */
export const launchServices: Service[] = [
  {
    id: "assessment",
    minutes: 45,
    priceEur: 25,
    photo: "/photos/assess.jpg",
    tone: "sand",
    featured: true,
    name: { sq: "Vlerësim fillestar", en: "Initial assessment" },
    summary: {
      sq: "Bisedë, ekzaminim fizik dhe plan i qartë trajtimi.",
      en: "A conversation, an examination and a clear treatment plan.",
    },
    description: {
      sq: "Bisedë, ekzaminim fizik dhe plan i qartë trajtimi. Pika e duhur e nisjes për çdo pacient të ri.",
      en: "A conversation, a physical examination and a clear treatment plan. The right starting point for every new patient.",
    },
    photoAlt: { sq: "Biseda e parë me pacientin", en: "First conversation with a patient" },
  },
  {
    id: "manual",
    minutes: 45,
    priceEur: 30,
    photo: "/photos/manual.jpg",
    tone: "teal",
    featured: true,
    name: { sq: "Terapi manuale", en: "Manual therapy" },
    summary: { sq: "Teknika me duar për dhimbje dhe lëvizshmëri.", en: "Hands-on techniques for pain and mobility." },
    description: {
      sq: "Teknika me duar për nyjet dhe indet e buta, për të lehtësuar dhimbjen dhe për të rikthyer lëvizshmërinë.",
      en: "Hands-on techniques for joints and soft tissue, to ease pain and restore mobility.",
    },
    photoAlt: { sq: "Terapi manuale në shpatull", en: "Manual therapy on a shoulder" },
  },
  {
    id: "sports",
    minutes: 60,
    priceEur: 35,
    photo: "/photos/band.jpg",
    tone: "sand",
    featured: true,
    name: { sq: "Rehabilitim sportiv", en: "Sports rehabilitation" },
    summary: { sq: "Rikthim i sigurt në aktivitet pas lëndimeve.", en: "A safe return to activity after injury." },
    description: {
      sq: "Rikthim i sigurt në stërvitje pas lëndimeve, me ushtrime të synuara dhe ngarkesë graduale.",
      en: "A safe return to training after injury, with targeted exercise and gradual loading.",
    },
    photoAlt: { sq: "Ushtrim me shirit elastik", en: "Resistance band exercise" },
  },
  {
    id: "post-op",
    minutes: 60,
    priceEur: 35,
    photo: "/photos/knee.jpg",
    tone: "teal",
    featured: false,
    name: { sq: "Rehabilitim pas operacionit", en: "Post-operative rehabilitation" },
    summary: {
      sq: "Program i strukturuar pas ndërhyrjeve ortopedike.",
      en: "A structured programme after orthopaedic surgery.",
    },
    description: {
      sq: "Program i strukturuar pas ndërhyrjeve ortopedike, në koordinim me udhëzimet e kirurgut tuaj.",
      en: "A structured programme after orthopaedic surgery, aligned with your surgeon’s guidance.",
    },
    photoAlt: { sq: "Ushtrim i gjurit me asistencë", en: "Assisted knee exercise" },
  },
  {
    id: "back-neck",
    minutes: 45,
    priceEur: 30,
    photo: "/photos/neck.jpg",
    tone: "sand",
    featured: true,
    name: { sq: "Terapi për shpinë dhe qafë", en: "Back and neck therapy" },
    summary: {
      sq: "Terapi manuale, ushtrime dhe këshilla për qëndrimin.",
      en: "Manual therapy, exercise and posture advice.",
    },
    description: {
      sq: "Trajtim për dhimbje të shpinës dhe qafës, me terapi manuale, ushtrime dhe këshilla për qëndrimin.",
      en: "Treatment for back and neck pain, combining manual therapy, exercise and posture advice.",
    },
    photoAlt: { sq: "Trajtim i qafës", en: "Neck treatment" },
  },
  {
    id: "massage",
    minutes: 30,
    priceEur: 20,
    photo: "/photos/massage.jpg",
    tone: "teal",
    featured: false,
    name: { sq: "Masazh terapeutik", en: "Therapeutic massage" },
    summary: { sq: "Masazh i synuar për tensionin muskulor.", en: "Targeted massage for muscle tension." },
    description: {
      sq: "Masazh i synuar për tensionin muskulor dhe rikuperimin pas aktivitetit.",
      en: "Targeted massage for muscle tension and recovery after activity.",
    },
    photoAlt: { sq: "Masazh terapeutik i shpinës", en: "Therapeutic back massage" },
  },
];
