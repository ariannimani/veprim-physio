import { contact } from "./clinic";

/*
 * Draft policies. Values in square brackets are decisions the clinic has not
 * made yet, and the whole text needs a lawyer's approval before launch.
 */
export const legalCopy = {
  sq: {
    eyebrow: "Ligjore",
    h1: "Privatësia, kushtet dhe anulimi",
    toc: "Politikat",
    draft: "Draft për rishikim: teksti duhet miratuar nga një jurist para publikimit.",
    updated: "Përditësuar së fundi: [DATA]",
    docs: [
      {
        id: "privacy",
        title: "Politika e privatësisë",
        clauses: [
          ["Çfarë të dhënash mbledhim", "Vetëm ato që nevojiten për rezervim: emri dhe mbiemri, adresa e emailit, numri i telefonit dhe detajet e terminit. Nuk mbledhim diagnoza apo histori mjekësore përmes kësaj faqeje."],
          ["Pse i përdorim", "Për të caktuar dhe menaxhuar terminin tuaj, për të dërguar konfirmime dhe njoftime me email dhe për të përpunuar pagesën."],
          ["Pagesat", "Pagesa me kartë përpunohet nga banka në faqen e saj të sigurt. Ne nuk shohim dhe nuk ruajmë të dhënat e kartës suaj."],
          ["Kush ka qasje", "Vetëm stafi i autorizuar i klinikës dhe ofruesit e shërbimeve që na ndihmojnë me rezervimin, emailin, kalendarin dhe pagesat, vetëm aq sa nevojitet."],
          ["Sa gjatë i ruajmë", "Të dhënat e rezervimit ruhen për [PERIUDHA], pastaj fshihen ose anonimizohen, përveç kur ligji kërkon ndryshe."],
          ["Të drejtat tuaja", `Sipas Ligjit për Mbrojtjen e të Dhënave Personale të Kosovës, mund të kërkoni qasje, korrigjim ose fshirje të të dhënave tuaja duke na shkruar në ${contact.email}.`],
        ],
      },
      {
        id: "terms",
        title: "Kushtet e përdorimit",
        clauses: [
          ["Shërbimi", "Kjo faqe ju mundëson të rezervoni dhe të paguani termine fizioterapie në Veprim Tigani Physiotherapy në Pejë."],
          ["Rezervimi dhe konfirmimi", "Orari mbahet përkohësisht gjatë pagesës. Termini konsiderohet i konfirmuar vetëm pasi të verifikohet pagesa dhe të merrni konfirmimin me email."],
          ["Çmimet", "Çmimet shfaqen në euro (EUR) dhe përfshijnë tërë seancën e zgjedhur."],
          ["Saktësia e të dhënave", "Ju lutemi jepni të dhëna të sakta kontakti, që të mund t’ju njoftojmë për çdo ndryshim."],
          ["Këshilla mjekësore", "Përmbajtja e faqes është informuese dhe nuk zëvendëson vlerësimin nga një profesionist shëndetësor. Në raste urgjente, kontaktoni shërbimin e urgjencës."],
        ],
      },
      {
        id: "cancellation",
        title: "Anulimi dhe rimbursimi",
        clauses: [
          ["Anulimi nga pacienti", "Mund ta anuloni terminin pa pagesë deri [24] orë para fillimit dhe të merrni rimbursim të plotë."],
          ["Anulimi i vonuar dhe mosparaqitja", "Për anulime më pak se [24] orë para terminit ose për mosparaqitje, [RREGULLA E RIMBURSIMIT]."],
          ["Shtyrja e terminit", "Mund ta shtyni terminin një herë pa pagesë, deri [24] orë para fillimit, duke na kontaktuar."],
          ["Anulimi nga klinika", "Nëse klinika duhet ta anulojë terminin, ju ofrojmë orar tjetër ose rimbursim të plotë."],
          ["Si kryhet rimbursimi", "Rimbursimi kthehet në kartën e përdorur për pagesë, zakonisht brenda [X] ditësh pune, varësisht nga banka juaj."],
        ],
      },
    ],
  },
  en: {
    eyebrow: "Legal",
    h1: "Privacy, terms and cancellation",
    toc: "Policies",
    draft: "Draft for review: this text must be approved by a lawyer before publication.",
    updated: "Last updated: [DATE]",
    docs: [
      {
        id: "privacy",
        title: "Privacy policy",
        clauses: [
          ["What we collect", "Only what a booking needs: your name, email address, phone number and appointment details. We do not collect diagnoses or medical history through this website."],
          ["Why we use it", "To arrange and manage your appointment, to send confirmations and notices by email, and to process payment."],
          ["Payments", "Card payments are processed by the bank on its own secure page. We never see or store your card details."],
          ["Who has access", "Only authorised clinic staff and the service providers that help us with booking, email, calendar and payments, and only as far as needed."],
          ["How long we keep it", "Booking data is kept for [PERIOD], then deleted or anonymised, unless the law requires otherwise."],
          ["Your rights", `Under Kosovo’s Law on Protection of Personal Data you may ask to access, correct or delete your data by writing to ${contact.email}.`],
        ],
      },
      {
        id: "terms",
        title: "Terms of use",
        clauses: [
          ["The service", "This website lets you book and pay for physiotherapy appointments at Veprim Tigani Physiotherapy in Peja."],
          ["Booking and confirmation", "A time slot is held temporarily during payment. An appointment is confirmed only once payment has been verified and you receive the confirmation email."],
          ["Prices", "Prices are shown in euro (EUR) and cover the full session you select."],
          ["Accurate details", "Please provide accurate contact details so we can let you know about any change."],
          ["Medical advice", "Content on this site is for information and does not replace assessment by a health professional. In an emergency, contact the emergency services."],
        ],
      },
      {
        id: "cancellation",
        title: "Cancellation and refunds",
        clauses: [
          ["Cancelling your appointment", "You may cancel free of charge up to [24] hours before the start time and receive a full refund."],
          ["Late cancellation and no-shows", "For cancellations less than [24] hours before the appointment, or for no-shows, [REFUND RULE]."],
          ["Rescheduling", "You may reschedule once free of charge, up to [24] hours before the start time, by contacting us."],
          ["Cancellation by the clinic", "If the clinic has to cancel, we offer another time or a full refund."],
          ["How refunds are made", "Refunds go back to the card used for payment, usually within [X] working days, depending on your bank."],
        ],
      },
    ],
  },
};
