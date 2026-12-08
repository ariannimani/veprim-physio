import { colours, typeStyles, type Colour, type TypeStyle } from "@/data/design-system";

function ColourSwatch({ colour }: { colour: Colour }) {
  return (
    <li className="overflow-hidden rounded-md border border-line bg-surface">
      <div className={`${colour.className} h-20 border-b border-line`} />
      <div className="flex flex-col gap-0.5 p-3">
        <strong className="text-sm">{colour.name}</strong>
        <span className="text-xs text-ink-muted">{colour.note}</span>
      </div>
    </li>
  );
}

export function ColourSwatches() {
  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3">
      {colours.map((colour) => (
        <ColourSwatch key={colour.name} colour={colour} />
      ))}
    </ul>
  );
}

function TypeSample({ style }: { style: TypeStyle }) {
  return (
    <li className="flex flex-col gap-1">
      <span className="text-xs font-semibold text-ink-label">{style.label}</span>
      <span className={style.className}>{style.sample}</span>
    </li>
  );
}

export function TypeSamples() {
  return (
    <ul className="flex flex-col gap-5">
      {typeStyles.map((style) => (
        <TypeSample key={style.label} style={style} />
      ))}
    </ul>
  );
}
