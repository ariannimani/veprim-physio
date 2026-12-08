import { clinicTimeZone } from "./clinic";

export const contactCopy = {
  sq: {
    eyebrow: "Kontakti",
    h1: "Na vizitoni në Pejë.",
    intro: "Mënyra më e shpejtë për të caktuar një termin është rezervimi online. Për pyetje të tjera, na shkruani ose na telefononi.",
    addr: "Adresa",
    phone: "Telefoni",
    phoneNote: "Gjatë orarit të punës. Gjatë seancave mund të mos përgjigjemi menjëherë.",
    emailNote: "Përgjigjemi brenda një dite pune.",
    hours: "Orari i punës",
    closed: "Mbyllur",
    tz: `Të gjitha oraret janë sipas kohës lokale (${clinicTimeZone}).`,
    cta: "Rezervo terminin",
    map: "Vendi i hartës: harta interaktive e klinikës shfaqet këtu",
    notes: [
      ["Parkimi", "[Udhëzime për parkimin]"],
      ["Qasja", "[Kati, hyrja, qasja pa shkallë]"],
      ["Para ardhjes", "Ju lutemi arrini pesë minuta para terminit."],
    ],
  },
  en: {
    eyebrow: "Contact",
    h1: "Visit us in Peja.",
    intro: "The quickest way to arrange an appointment is to book online. For anything else, write to us or call.",
    addr: "Address",
    phone: "Phone",
    phoneNote: "During opening hours. We may not answer straight away during sessions.",
    emailNote: "We reply within one working day.",
    hours: "Opening hours",
    closed: "Closed",
    tz: `All times are local time (${clinicTimeZone}).`,
    cta: "Book appointment",
    map: "Map placeholder: the interactive clinic map appears here",
    notes: [
      ["Parking", "[Parking directions]"],
      ["Access", "[Floor, entrance, step-free access]"],
      ["Before you arrive", "Please arrive five minutes before your appointment."],
    ],
  },
};
