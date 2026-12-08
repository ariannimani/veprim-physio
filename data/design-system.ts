/* Sample content for the internal style guide page. */
export type Colour = { name: string; className: string; note: string; dark?: boolean };

export const colours: Colour[] = [
  { name: "ground", className: "bg-ground", note: "Page" },
  { name: "surface", className: "bg-surface", note: "Cards, inputs" },
  { name: "surface-tint", className: "bg-surface-tint", note: "Chips, quiet fills" },
  { name: "surface-teal", className: "bg-surface-teal", note: "Large calm panels" },
  { name: "brand", className: "bg-brand", note: "Selected states, badges", dark: true },
  { name: "brand-deep", className: "bg-brand-deep", note: "Footer, admin sidebar", dark: true },
  { name: "action", className: "bg-action", note: "Primary buttons only", dark: true },
  { name: "accent", className: "bg-accent", note: "Dark text only" },
  { name: "sand", className: "bg-sand", note: "Photo placeholders" },
  { name: "sand-200", className: "bg-sand-200", note: "Warm panels" },
  { name: "confirmed", className: "bg-confirmed", note: "Confirmed, paid" },
  { name: "pending", className: "bg-pending", note: "Pending, demo" },
  { name: "danger", className: "bg-danger", note: "Errors, cancel", dark: true },
];

export type TypeStyle = { className: string; label: string; sample: string };

export const typeStyles: TypeStyle[] = [
  { className: "type-display-xl", label: "display-xl", sample: "Lëviz më mirë." },
  { className: "type-display-lg", label: "display-lg", sample: "Trajtime të përshtatura" },
  { className: "type-display-md", label: "display-md", sample: "Na gjeni në Pejë" },
  { className: "type-display-sm", label: "display-sm", sample: "Terapi manuale" },
  { className: "type-heading-md", label: "heading-md", sample: "Zgjidhni datën dhe orën" },
  { className: "type-heading-sm", label: "heading-sm", sample: "Orari i punës" },
  { className: "type-body-lg", label: "body-lg", sample: "Kujdes fizioterapeutik një-me-një, në një ambient të qetë." },
  { className: "type-body", label: "body", sample: "Every treatment starts with listening." },
  { className: "type-small", label: "small", sample: "Oraret shfaqen sipas kohës lokale të klinikës." },
  { className: "type-label", label: "label", sample: "Shërbimet" },
];

export const bookingSteps = ["Shërbimi", "Data dhe ora", "Të dhënat", "Përmbledhja", "Pagesa"];
