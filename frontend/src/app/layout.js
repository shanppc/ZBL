import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "ZBL — Zeeshan Bank Limited",
  description:
    "Digital banking portal for Zeeshan Bank Limited (ZBL), a simulated PKR banking platform for Raahva Pay testing.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full`}
    >
      <body className="min-h-full flex flex-col bg-[#F8FAFC] text-[#334155] antialiased">
        {children}
      </body>
    </html>
  );
}
