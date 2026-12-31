import type { Metadata } from "next";
import { Roboto } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { cn } from "@/lib/utils";
import "./globals.css";

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "Puskesmas Kertasemaya",
  description: "Puskesmas Kertasemaya",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={cn("font-sans", roboto.variable)}>
      <body className={roboto.className}>
        <Toaster theme="light" richColors />
        {children}
      </body>
    </html>
  );
}
