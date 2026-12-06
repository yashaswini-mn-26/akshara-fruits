"use client";

import { ImagePlus } from "lucide-react";
import { useRef, useState } from "react";

/** Resize + convert to WebP in the browser so uploads stay small and fast. */
async function compress(file: File): Promise<File> {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 900 / Math.max(bmp.width, bmp.height));
    const w = Math.round(bmp.width * scale);
    const h = Math.round(bmp.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, w, h);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", 0.82));
    return blob ? new File([blob], "fruit.webp", { type: "image/webp" }) : file;
  } catch {
    return file;
  }
}

export default function ImageField({
  current,
  enabled,
  labels,
}: {
  current: string | null;
  enabled: boolean;
  labels: { photo: string; choose: string; remove: string; hint: string; off: string };
}) {
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const shown = preview ?? current;

  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return setPreview(null);
    const small = await compress(file);
    const dt = new DataTransfer();
    dt.items.add(small);
    if (input.current) input.current.files = dt.files; // the form now submits the compressed file
    setPreview(URL.createObjectURL(small));
  }

  return (
    <div className="col-span-2 sm:col-span-6">
      <label className="mb-1 block text-xs font-semibold text-ink/60">{labels.photo}</label>
      <div className="flex flex-wrap items-center gap-4">
        <div className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-2xl bg-leaf-soft text-ink/30">
          {shown ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={shown} alt="" className="size-full object-cover" />
          ) : (
            <ImagePlus className="size-7" />
          )}
        </div>
        <div className="space-y-2">
          <input
            ref={input}
            type="file"
            name="image"
            accept="image/jpeg,image/png,image/webp"
            disabled={!enabled}
            onChange={onChange}
            className="block max-w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-leaf file:px-4 file:py-2 file:text-sm file:font-bold file:text-white disabled:opacity-50"
          />
          <p className="text-xs text-ink/50">{enabled ? labels.hint : labels.off}</p>
          {current && !preview && (
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="removeImage" className="size-4 accent-[var(--color-leaf)]" />
              {labels.remove}
            </label>
          )}
        </div>
      </div>
    </div>
  );
}
