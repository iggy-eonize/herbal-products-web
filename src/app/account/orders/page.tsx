import type { Metadata } from "next";
import AccountOrdersClient from "./AccountOrdersClient";

export const metadata: Metadata = {
  title: "My Orders",
  description: "Your Orominda Herbal Wellness order history",
};

export default function AccountOrdersPage() {
  return <AccountOrdersClient />;
}
