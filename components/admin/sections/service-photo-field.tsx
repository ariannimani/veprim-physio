"use client";

import { useId, useState } from "react";
import { LazyImage } from "@/components/ui/photo";
import type { ServiceTone } from "@/lib/api";
import { PhotoError, resizePhoto } from "@/lib/booking/resize-photo";
import { cn } from "@/lib/cn";
import { useAdmin } from "../context";

/** What saving will do to the photo: leave it, replace it with a new one, or take it away. */
export type PhotoChange = { kind: "keep" } | { kind: "new"; blob: Blob; preview: string } | { kind: "remove" };

type ServicePhotoFieldProps = {
  /** The photo saved now, if any. */
  current: string | null;
  change: PhotoChange;
  onChange: (change: PhotoChange) => void;
  tone: ServiceTone;
  alt: string;
};

const actionClass =
  "relative flex min-h-11 cursor-pointer items-center rounded-pill border-[1.5px] border-line-strong bg-surface px-4 text-sm font-bold text-ink transition-colors hover:border-ink-muted has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent";

/**
 * The service's photo: a preview as the card will show it, and buttons to
 * choose a new one (from the files or, on a phone, the camera) or remove it.
 * A chosen photo is shrunk here, in the browser, and uploaded only on save.
 */
export function ServicePhotoField({ current, change, onChange, tone, alt }: ServicePhotoFieldProps) {
  const { t } = useAdmin();
  const inputId = useId();
  const [preparing, setPreparing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const shown = change.kind === "new" ? change.preview : change.kind === "remove" ? null : current;

  async function pick(file: File | undefined) {
    if (!file) return;
    setError(null);
    setPreparing(true);
    try {
      const blob = await resizePhoto(file);
      if (change.kind === "new") URL.revokeObjectURL(change.preview);
      onChange({ kind: "new", blob, preview: URL.createObjectURL(blob) });
    } catch (e) {
      setError(e instanceof PhotoError && e.reason === "too_large" ? t.ePhotoSize : t.ePhotoRead);
    } finally {
      setPreparing(false);
    }
  }

  function remove() {
    if (change.kind === "new") URL.revokeObjectURL(change.preview);
    // A photo chosen but never saved simply goes back to the saved one being gone or kept.
    onChange(current ? { kind: "remove" } : { kind: "keep" });
    setError(null);
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-[15px] font-bold">{t.photo}</span>
      <div className={cn("relative flex aspect-[16/10] w-full max-w-90 items-end overflow-hidden rounded-md p-3", tone === "sand" ? "bg-sand" : "bg-teal-200")}>
        {shown ? <LazyImage src={shown} alt={alt} priority /> : <span className="relative rounded-pill bg-white/75 px-3 py-1.5 text-xs text-sand-ink">{t.noPhoto}</span>}
        {preparing ? (
          <span role="status" className="absolute inset-0 flex items-center justify-center bg-surface/70 text-sm font-semibold">
            {t.photoPreparing}
          </span>
        ) : null}
      </div>
      <div className="flex flex-wrap gap-2">
        {/* The label is the button, so the native file picker opens; on phones it also offers the camera.
            It is `relative`, so the hidden input sits inside it: otherwise focusing the input scrolls the dialog's frame. */}
        <label htmlFor={inputId} className={actionClass}>
          {shown ? t.changePhoto : t.choosePhoto}
          <input
            id={inputId}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
            className="sr-only"
            disabled={preparing}
            onChange={(e) => {
              void pick(e.target.files?.[0]);
              // Lets the same file be chosen again after a removal.
              e.target.value = "";
            }}
          />
        </label>
        {shown ? (
          <button type="button" onClick={remove} disabled={preparing} className={cn(actionClass, "text-danger")}>
            {t.removePhoto}
          </button>
        ) : null}
      </div>
      {error ? (
        <p role="alert" className="text-sm font-semibold text-danger">
          {error}
        </p>
      ) : (
        <p className="type-small text-ink-muted">{t.photoHint}</p>
      )}
    </div>
  );
}
