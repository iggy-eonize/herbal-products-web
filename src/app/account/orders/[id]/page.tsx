import type { Metadata } from "next";
import AccountOrderDetailClient from "./AccountOrderDetailClient";

export const metadata: Metadata = {
  title: "Order Details",
};

export default function AccountOrderDetailPage() {
  return <AccountOrderDetailClient />;
}
