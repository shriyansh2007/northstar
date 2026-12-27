"use client";
import { useRouter } from "next/navigation";
export default function BuyNow({ productId, disabled = false }: { productId: string; disabled?: boolean }) {
  const router = useRouter();
  return <button className="button button-outline" disabled={disabled} onClick={() => router.push(`/checkout?productId=${productId}&quantity=1`)}>Buy now</button>;
}
