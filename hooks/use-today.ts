import { useState } from "react";
import { clinicNow } from "@/lib/dates";

/** Today's date at the clinic, fixed when the view first renders. */
export function useToday() {
  const [today] = useState(() => clinicNow().date);
  return today;
}
