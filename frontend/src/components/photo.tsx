"use client";

import Image from "next/image";
import { useState } from "react";
import { photoState } from "@/lib/photo-state";
import { FlowerTulipIcon } from "./icons";
import styles from "./photo.module.css";

/**
 * A photo area that keeps its size (DD-12: no jumps) on the photo ground,
 * the same warm gradient the product photos are cut out onto
 * (photo-direction). While a photo loads, a light wave runs over the ground
 * (DD-26); it stops once the photo is in, and never runs with "reduce
 * motion". Without a photo the area stands still with a tulip and "Foto
 * kommer" (variant B, Felix 9 Dec), so it never looks as if it is loading.
 * When the photo changes (another size), the wave runs until the new one is
 * in; a photo that fails stops the wave as well. Photos below the first screen load lazily (next/image default).
 */
export function Photo({
  photo,
  ratio,
  sizes,
  priority = false,
  pending = false,
  caption,
}: {
  photo: { url: string; alt: string; position?: string } | null;
  /** Width / height, e.g. 4 / 5. */
  ratio: number;
  sizes: string;
  priority?: boolean;
  /** For a page skeleton: the photo is on its way, so the wave runs. */
  pending?: boolean;
  /** A short line inside the photo, e.g. which size it shows. */
  caption?: string;
}) {
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null);
  const url = photo?.url ?? null;
  return (
    <div
      className={styles.frame}
      style={{ aspectRatio: ratio }}
      data-state={photoState(url, loadedUrl, pending)}
    >
      {photo ? (
        <Image
          key={photo.url}
          src={photo.url}
          alt={photo.alt}
          fill
          sizes={sizes}
          priority={priority}
          className={styles.image}
          style={
            photo.position ? { objectPosition: photo.position } : undefined
          }
          onLoad={() => setLoadedUrl(photo.url)}
          onError={() => setLoadedUrl(photo.url)}
        />
      ) : pending ? null : (
        <span className={styles.coming}>
          <FlowerTulipIcon className={styles.icon} />
          Foto kommer
        </span>
      )}
      {photo && caption && <span className={styles.caption}>{caption}</span>}
    </div>
  );
}
