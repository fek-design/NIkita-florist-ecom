import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderConfirmation } from "@/components/order-confirmation";
import { getShop } from "@/lib/shop-server";

export const metadata: Metadata = {
  title: "Tak for din bestilling · Nikita Nielsen",
  robots: { index: false },
};

/** Confirmation (hi-fi S8). The token in the address is the only key. */
export default function OrderPage({ params }: PageProps<"/ordre/[token]">) {
  return (
    <Suspense fallback={null}>
      {params.then(async ({ token }) => (
        <OrderConfirmation token={token} shop={await getShop()} />
      ))}
    </Suspense>
  );
}
