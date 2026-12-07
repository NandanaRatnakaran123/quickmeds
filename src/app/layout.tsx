import type { Metadata } from "next";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Toaster } from "@/components/toast";
import { isDemo } from "@/lib/demo/mode";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "QuickMeds", template: "%s | QuickMeds" },
  description: "Online pharmacy and medical store",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {isDemo && (
          <p className="bg-amber-100 px-4 py-2 text-center text-sm text-amber-900">
            Preview version with sample data. Orders, accounts and uploads are not saved. Please do not enter personal details.
          </p>
        )}
        <Header />
        <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
        <Footer />
        <Toaster />
      </body>
    </html>
  );
}
