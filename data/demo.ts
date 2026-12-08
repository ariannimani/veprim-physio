import type { Patient } from "../lib/api/types";

/* Made-up patients for demo mode. They exist only in the visitor's browser. */
export const demoPatients: Patient[] = [
  ["Arta Krasniqi", "+383 44 100 201"],
  ["Blerim Hoxha", "+383 49 100 202"],
  ["Drita Berisha", "+383 45 100 203"],
  ["Liridon Gashi", "+383 44 100 204"],
  ["Mimoza Shala", "+383 49 100 205"],
  ["Faton Morina", "+383 45 100 206"],
  ["Elira Kelmendi", "+383 44 100 207"],
  ["Besnik Rexhepi", "+383 49 100 208"],
].map(([name, phone]) => ({ name, phone, email: `${name.toLowerCase().replace(" ", ".")}@shembull.com` }));
