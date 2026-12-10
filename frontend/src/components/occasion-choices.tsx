"use client";

// The occasion page's photo and choices, sharing the selected size
// (photo-direction D4): choosing Stor shows the Stor photo, and a size
// without its own photo keeps Mellem's. It renders the two grid cells side
// by side, so the page's layout (DD-64: photo sticky beside the choices from
// 1024 px) is unchanged. The page stays a server component and passes the
// heading in as children.
import { useState, type ReactNode } from "react";
import { OrderForm } from "@/components/order-form";
import { Photo } from "@/components/photo";
import type { DeliveryRules, LineSize, OccasionDetail } from "@/lib/catalog";
import { kroner } from "@/lib/format";
import { photoFor, photoTierFor } from "@/lib/photo-for";
import { SIZE_NAME } from "@/lib/sizes";
import type { Shop } from "@/lib/shop";

export function OccasionChoices({
  occasion,
  rules,
  shop,
  standIn,
  photoClassName,
  choicesClassName,
  children,
}: {
  occasion: OccasionDetail;
  rules: DeliveryRules | null;
  shop: Shop;
  /** Shown when the bouquet has no photo of its own (preview builds). */
  standIn: { url: string; alt: string } | null;
  photoClassName: string;
  choicesClassName: string;
  children: ReactNode;
}) {
  const [tier, setTier] = useState<LineSize>("mellem");
  // The caption in the photo says which size and price the picture shows,
  // so "Eget beløb" or a size without its own photo is not misread.
  const shown = photoTierFor(occasion.photos, tier);
  const shownPrice = occasion.tiers.find((t) => t.tier === shown)?.priceOere;
  const caption =
    shownPrice !== undefined
      ? `Billedet viser ${SIZE_NAME[shown]} · ${kroner(shownPrice)}`
      : undefined;
  return (
    <>
      <div className={photoClassName}>
        <Photo
          photo={photoFor(occasion.photos, tier) ?? standIn}
          ratio={4 / 5}
          sizes="(min-width: 1024px) 648px, 100vw"
          priority
          caption={caption}
        />
      </div>
      <div className={choicesClassName}>
        {children}
        <OrderForm
          occasion={occasion}
          rules={rules}
          shop={shop}
          tier={tier}
          onTierChange={setTier}
        />
      </div>
    </>
  );
}
