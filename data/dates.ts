import type { Locale } from "../lib/i18n";

/* Month and weekday names. Weekday lists start on Monday. */
export const monthNames: Record<Locale, string[]> = {
  sq: ["janar", "shkurt", "mars", "prill", "maj", "qershor", "korrik", "gusht", "shtator", "tetor", "nëntor", "dhjetor"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
};

export const weekdayShort: Record<Locale, string[]> = {
  sq: ["Hën", "Mar", "Mër", "Enj", "Pre", "Sht", "Die"],
  en: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
};

/** One- or two-letter weekday headings for the date picker. */
export const weekdayInitials: Record<Locale, string[]> = {
  sq: ["H", "M", "M", "E", "P", "Sh", "D"],
  en: ["M", "T", "W", "T", "F", "S", "S"],
};

export const weekdayNames: Record<Locale, string[]> = {
  sq: ["E hënë", "E martë", "E mërkurë", "E enjte", "E premte", "E shtunë", "E diel"],
  en: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
};
