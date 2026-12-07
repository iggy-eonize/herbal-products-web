import { Suspense } from "react";
import LoginClient from "./LoginClient";

export const metadata = {
  title: "Sign in",
  description: "Sign in to your Orominda Herbal Wellness account",
};

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex-1 flex items-center justify-center py-24">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <LoginClient />
    </Suspense>
  );
}
