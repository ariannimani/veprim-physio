"use client";

import { useId, useState, type KeyboardEvent } from "react";
import { useAnchoredPopover } from "@/hooks/use-anchored-popover";
import { cn } from "@/lib/cn";

export type SelectOption<T extends string = string> = { value: T; label: string };

type SelectProps<T extends string> = {
  value: T | "";
  onChange: (value: T) => void;
  options: readonly SelectOption<T>[];
  /** Shown when no option matches `value`. */
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  id?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
};

function Chevron({ open }: { open: boolean }) {
  return (
    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={cn("flex-none transition-transform duration-200", open && "rotate-180")}>
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

type OptionItemProps = { id: string; option: SelectOption; selected: boolean; active: boolean; onPick: (value: string) => void; onHover: () => void };

function OptionItem({ id, option, selected, active, onPick, onHover }: OptionItemProps) {
  return (
    <li
      id={id}
      role="option"
      aria-selected={selected}
      data-active={active ? "" : undefined}
      onPointerMove={onHover}
      onClick={() => onPick(option.value)}
      className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-[10px] px-3 py-2 text-[15px] leading-snug aria-selected:font-bold data-active:bg-surface-tint"
    >
      {option.label}
      {selected ? (
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="flex-none text-action">
          <path d="M5 12.5l4.5 4.5L19 7.500" />
        </svg>
      ) : null}
    </li>
  );
}

/**
 * The site's own dropdown, used instead of the browser's <select> so it looks
 * the same everywhere. Keyboard: arrows, Home/End, Enter or Space to choose,
 * Escape to close, and typing a letter jumps to the next option starting with it.
 */
export function Select<T extends string>({ value, onChange, options, placeholder, disabled, className, ...ids }: SelectProps<T>) {
  const listId = useId();
  const { trigger, panel, open, show, hide, sync } = useAnchoredPopover<HTMLButtonElement, HTMLUListElement>();
  const selectedIndex = options.findIndex((option) => option.value === value);
  const [active, setActive] = useState(0);
  const optionId = (index: number) => `${listId}-${index}`;

  function openList() {
    setActive(Math.max(0, selectedIndex));
    show();
    // Brings the chosen option into view in a long list.
    requestAnimationFrame(() => document.getElementById(optionId(Math.max(0, selectedIndex)))?.scrollIntoView({ block: "nearest" }));
  }

  function pick(next: string) {
    const option = options.find((o) => o.value === next);
    if (option) onChange(option.value);
    hide();
    trigger.current?.focus();
  }

  function move(index: number) {
    const next = Math.min(options.length - 1, Math.max(0, index));
    setActive(next);
    document.getElementById(optionId(next))?.scrollIntoView({ block: "nearest" });
  }

  function onKeyDown(event: KeyboardEvent) {
    const { key } = event;
    if (!open) {
      if (key === "ArrowDown" || key === "ArrowUp" || key === "Enter" || key === " ") {
        event.preventDefault();
        openList();
      }
      return;
    }
    if (key === "ArrowDown") move(active + 1);
    else if (key === "ArrowUp") move(active - 1);
    else if (key === "Home") move(0);
    else if (key === "End") move(options.length - 1);
    else if (key === "Enter" || key === " ") pick(options[active]?.value ?? "");
    else if (key === "Tab") return hide();
    else if (key.length === 1) {
      const from = options.findIndex((o, i) => i > active && o.label.toLowerCase().startsWith(key.toLowerCase()));
      const found = from >= 0 ? from : options.findIndex((o) => o.label.toLowerCase().startsWith(key.toLowerCase()));
      if (found >= 0) move(found);
      return;
    } else return;
    event.preventDefault();
  }

  return (
    <>
      <button
        {...ids}
        ref={trigger}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? optionId(active) : undefined}
        disabled={disabled}
        onClick={() => (open ? hide() : openList())}
        onKeyDown={onKeyDown}
        className={cn(
          "flex min-h-12 w-full items-center justify-between gap-3 rounded-sm border-[1.5px] border-line-strong bg-surface px-4 py-3 text-left text-base text-ink",
          "transition-colors hover:border-ink-muted aria-expanded:border-action aria-invalid:border-danger disabled:pointer-events-none disabled:opacity-60",
          className,
        )}
      >
        <span className={cn("truncate", selectedIndex < 0 && "text-ink-muted")}>{selectedIndex >= 0 ? options[selectedIndex].label : placeholder}</span>
        <Chevron open={open} />
      </button>
      <ul
        ref={panel}
        id={listId}
        role="listbox"
        popover="auto"
        onToggle={(event) => sync(event.newState === "open")}
        className="fixed inset-auto m-0 flex-col gap-0.5 overflow-y-auto overscroll-contain rounded-md border border-line bg-surface p-1.5 text-ink shadow-float open:flex open:animate-[rise_0.16s_ease_both]"
      >
        {options.map((option, index) => (
          <OptionItem key={option.value} id={optionId(index)} option={option} selected={index === selectedIndex} active={index === active} onPick={pick} onHover={() => setActive(index)} />
        ))}
      </ul>
    </>
  );
}
